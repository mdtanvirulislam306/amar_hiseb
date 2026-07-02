use thiserror::Error;

#[derive(Debug, Error)]
pub enum AppError {
  #[error("database error: {0}")]
  Db(#[from] rusqlite::Error),

  #[error("io error: {0}")]
  Io(#[from] std::io::Error),

  #[error("tauri error: {0}")]
  Tauri(String),

  #[error("{0}")]
  Msg(String),
}

pub type AppResult<T> = Result<T, AppError>;

pub type CmdResult<T> = Result<T, String>;

impl From<AppError> for String {
  fn from(value: AppError) -> Self {
    value.to_string()
  }
}

