mod migrations;

use std::{path::PathBuf, sync::Mutex};

use rusqlite::{Connection, OpenFlags};
use tauri::Manager;

use crate::errors::{AppResult, AppError};

pub struct Db {
  conn: Mutex<Connection>,
}

impl Db {
  pub fn new(conn: Connection) -> Self {
    Self { conn: Mutex::new(conn) }
  }

  pub fn with_conn<T>(&self, f: impl FnOnce(&Connection) -> AppResult<T>) -> AppResult<T> {
    let guard = self.conn.lock().map_err(|_| AppError::Msg("db lock poisoned".into()))?;
    f(&guard)
  }
}

pub fn init(app: &tauri::AppHandle) -> AppResult<Db> {
  let mut db_path: PathBuf = app
    .path()
    .app_data_dir()
    .map_err(|e| AppError::Tauri(e.to_string()))?;
  std::fs::create_dir_all(&db_path)?;
  db_path.push("pfms.sqlite");

  let conn = Connection::open_with_flags(
    db_path,
    OpenFlags::SQLITE_OPEN_READ_WRITE | OpenFlags::SQLITE_OPEN_CREATE | OpenFlags::SQLITE_OPEN_FULL_MUTEX,
  )?;

  // Pragmas: WAL for concurrency, FK for integrity.
  conn.pragma_update(None, "journal_mode", "WAL")?;
  conn.pragma_update(None, "foreign_keys", "ON")?;
  conn.pragma_update(None, "synchronous", "NORMAL")?;
  conn.pragma_update(None, "temp_store", "MEMORY")?;

  migrations::run(&conn)?;

  Ok(Db::new(conn))
}

