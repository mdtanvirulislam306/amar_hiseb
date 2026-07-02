use chrono::{Datelike, Duration, TimeZone, Utc};
use serde::{Deserialize, Serialize};
use tauri::State;

use crate::{db::Db, errors::CmdResult};

#[derive(Debug, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct TransactionQuery {
  pub date_preset: String,
  pub date_from: Option<String>,
  pub date_to: Option<String>,
  pub groups: Vec<FilterGroup>,
  pub sort: String,
  pub limit: i64,
  pub offset: i64,
}

#[derive(Debug, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct FilterGroup {
  pub id: String,
  pub op: String,
  pub rules: Vec<FilterRule>,
}

#[derive(Debug, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct FilterRule {
  pub id: String,
  pub field: String,
  pub op: String,
  pub value: serde_json::Value,
}

#[derive(Debug, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct TransactionCreateInput {
  pub kind: String,
  pub date_time: String,
  pub amount_minor: i64,
  pub currency_code: String,
  pub notes: Option<String>,
}

#[derive(Debug, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct TransactionRow {
  pub uuid: String,
  pub kind: String,
  pub date_time: String,
  pub amount_minor: i64,
  pub currency_code: String,
  pub notes: Option<String>,
}

#[tauri::command]
pub fn app_ping() -> CmdResult<&'static str> {
  Ok("ok")
}

#[tauri::command]
pub fn transactions_query(db: State<'_, Db>, query: TransactionQuery) -> CmdResult<Vec<TransactionRow>> {
  db.with_conn(|conn| {
    let (from_dt, to_dt) = resolve_date_range(&query)?;

    let mut where_sql: Vec<String> = vec![
      "deleted_at IS NULL".into(),
      "date_time >= :from_dt".into(),
      "date_time <= :to_dt".into(),
    ];

    let mut keyword: Option<String> = None;
    let mut amount_gt: Option<i64> = None;
    let mut amount_lt: Option<i64> = None;

    // Minimal v1: only AND semantics across all rules.
    for g in &query.groups {
      for r in &g.rules {
        if r.field == "keyword" {
          if let Some(s) = r.value.as_str() {
            if !s.trim().is_empty() {
              keyword = Some(s.trim().to_string());
            }
          }
        }
        if r.field == "amount" {
          if r.op == "gt" {
            amount_gt = r.value.as_str().and_then(|v| v.parse::<i64>().ok()).or(r.value.as_i64());
          }
          if r.op == "lt" {
            amount_lt = r.value.as_str().and_then(|v| v.parse::<i64>().ok()).or(r.value.as_i64());
          }
        }
      }
    }

    if keyword.is_some() {
      where_sql.push("(notes LIKE :kw OR reference_no LIKE :kw)".into());
    }
    if amount_gt.is_some() {
      where_sql.push("amount_minor > :amt_gt".into());
    }
    if amount_lt.is_some() {
      where_sql.push("amount_minor < :amt_lt".into());
    }

    let order_sql = match query.sort.as_str() {
      "oldest" => "date_time ASC",
      "highest" => "amount_minor DESC",
      "lowest" => "amount_minor ASC",
      _ => "date_time DESC",
    };

    let sql = format!(
      r#"
      SELECT uuid, kind, date_time, amount_minor, currency_code, notes
      FROM transactions
      WHERE {}
      ORDER BY {}
      LIMIT :limit OFFSET :offset
    "#,
      where_sql.join(" AND "),
      order_sql
    );

    let mut stmt = conn.prepare(&sql)?;
    let mut rows = stmt.query_named(&[
      (":from_dt", &from_dt),
      (":to_dt", &to_dt),
      (":kw", &keyword.as_ref().map(|k| format!("%{}%", k)).unwrap_or_default()),
      (":amt_gt", &amount_gt.unwrap_or(i64::MIN)),
      (":amt_lt", &amount_lt.unwrap_or(i64::MAX)),
      (":limit", &query.limit),
      (":offset", &query.offset),
    ])?;

    let mut out = Vec::new();
    while let Some(row) = rows.next()? {
      out.push(TransactionRow {
        uuid: row.get(0)?,
        kind: row.get(1)?,
        date_time: row.get(2)?,
        amount_minor: row.get(3)?,
        currency_code: row.get(4)?,
        notes: row.get(5)?,
      })
    }
    Ok(out)
  })
  .map_err(String::from)
}

#[tauri::command]
pub fn transactions_create(db: State<'_, Db>, input: TransactionCreateInput) -> CmdResult<serde_json::Value> {
  db.with_conn(|conn| {
    let uuid = uuid::Uuid::new_v4().to_string();
    conn.execute(
      r#"
      INSERT INTO transactions(
        uuid, kind, date_time, amount_minor, currency_code,
        account_id, account_to_id, category_id, payment_method_id,
        reference_no, location, notes, status, is_recurring
      )
      VALUES (
        ?1, ?2, ?3, ?4, ?5,
        1, NULL, NULL, NULL,
        NULL, NULL, ?6, 'posted', 0
      )
    "#,
      rusqlite::params![
        uuid,
        input.kind,
        input.date_time,
        input.amount_minor,
        input.currency_code,
        input.notes
      ],
    )?;
    Ok(serde_json::json!({ "uuid": uuid }))
  })
  .map_err(String::from)
}

#[tauri::command]
pub fn transactions_delete(db: State<'_, Db>, uuid: String) -> CmdResult<()> {
  db.with_conn(|conn| {
    conn.execute(
      "UPDATE transactions SET deleted_at = (strftime('%Y-%m-%dT%H:%M:%fZ','now')) WHERE uuid = ?1",
      [uuid],
    )?;
    Ok(())
  })
  .map_err(String::from)
}

fn resolve_date_range(q: &TransactionQuery) -> Result<(String, String), crate::errors::AppError> {
  if q.date_preset == "custom" {
    let from = q.date_from.clone().unwrap_or_else(|| Utc::now().date_naive().to_string());
    let to = q.date_to.clone().unwrap_or_else(|| Utc::now().date_naive().to_string());
    return Ok((format!("{}T00:00:00.000Z", from), format!("{}T23:59:59.999Z", to)));
  }

  let now = Utc::now();
  let (start, end) = match q.date_preset.as_str() {
    "today" => (now.date_naive(), now.date_naive()),
    "yesterday" => {
      let d = (now - Duration::days(1)).date_naive();
      (d, d)
    }
    "thisWeek" => {
      let weekday = now.weekday().num_days_from_monday() as i64;
      let start = (now - Duration::days(weekday)).date_naive();
      (start, now.date_naive())
    }
    "lastWeek" => {
      let weekday = now.weekday().num_days_from_monday() as i64;
      let this_week_start = (now - Duration::days(weekday)).date_naive();
      let start = this_week_start - Duration::days(7);
      let end = this_week_start - Duration::days(1);
      (start, end)
    }
    "thisYear" => {
      let start = Utc.with_ymd_and_hms(now.year(), 1, 1, 0, 0, 0).unwrap().date_naive();
      (start, now.date_naive())
    }
    "lastMonth" => {
      let first_this = Utc.with_ymd_and_hms(now.year(), now.month(), 1, 0, 0, 0).unwrap().date_naive();
      let end = first_this - Duration::days(1);
      let start = Utc.with_ymd_and_hms(end.year(), end.month(), 1, 0, 0, 0).unwrap().date_naive();
      (start, end)
    }
    _ => {
      // thisMonth default
      let start = Utc.with_ymd_and_hms(now.year(), now.month(), 1, 0, 0, 0).unwrap().date_naive();
      (start, now.date_naive())
    }
  };

  Ok((
    format!("{}T00:00:00.000Z", start),
    format!("{}T23:59:59.999Z", end),
  ))
}

