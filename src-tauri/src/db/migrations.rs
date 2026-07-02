use rusqlite::Connection;

use crate::errors::AppResult;

// Simple embedded migrations (ordered).
const MIGRATIONS: &[(&str, &str)] = &[
  ("0001_init", include_str!("./sql/0001_init.sql")),
];

pub fn run(conn: &Connection) -> AppResult<()> {
  conn.execute_batch(
    r#"
    CREATE TABLE IF NOT EXISTS _migrations(
      id INTEGER PRIMARY KEY,
      name TEXT NOT NULL UNIQUE,
      applied_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
    );
  "#,
  )?;

  let mut stmt = conn.prepare("SELECT name FROM _migrations ORDER BY name")?;
  let applied: std::collections::HashSet<String> = stmt
    .query_map([], |row| row.get::<_, String>(0))?
    .collect::<Result<_, _>>()?;

  for (name, sql) in MIGRATIONS {
    if applied.contains(*name) {
      continue;
    }
    conn.execute_batch(sql)?;
    conn.execute("INSERT INTO _migrations(name) VALUES (?)", [name])?;
  }

  Ok(())
}

