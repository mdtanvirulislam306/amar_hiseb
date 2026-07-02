mod commands;
mod db;
mod errors;

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
  tauri::Builder::default()
    .setup(|app| {
      let db = crate::db::init(&app.handle())?;
      app.manage(db);

      if cfg!(debug_assertions) {
        app.handle().plugin(
          tauri_plugin_log::Builder::default()
            .level(log::LevelFilter::Info)
            .build(),
        )?;
      }
      Ok(())
    })
    .invoke_handler(tauri::generate_handler![
      crate::commands::app_ping,
      crate::commands::transactions_query,
      crate::commands::transactions_create,
      crate::commands::transactions_delete
    ])
    .run(tauri::generate_context!())
    .expect("error while running tauri application");
}
