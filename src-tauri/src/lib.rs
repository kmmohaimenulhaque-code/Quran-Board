
#[cfg(target_os = "android")]
#[derive(Clone, serde::Serialize)]
struct AndroidUpdateProgressPayload {
    pct: u32,
    downloaded_bytes: u64,
    total_bytes: u64,
}

#[cfg(target_os = "android")]
#[tauri::command]
async fn download_android_apk(app: tauri::AppHandle, url: String) -> Result<String, String> {
    use futures_util::StreamExt;
    use tauri::{Emitter, Manager};
    use tokio::io::AsyncWriteExt;

    let cache_dir = app
        .path()
        .app_cache_dir()
        .map_err(|e| format!("Cache dir error: {e}"))?;
    std::fs::create_dir_all(&cache_dir).map_err(|e| format!("Dir error: {e}"))?;
    let apk_path = cache_dir.join("Quran-Board-update.apk");

    let client = reqwest::Client::builder()
        .user_agent("Quran-Board-Android-Updater")
        .build()
        .map_err(|e| format!("HTTP client error: {e}"))?;

    let resp = client
        .get(&url)
        .send()
        .await
        .map_err(|e| format!("Download request failed: {e}"))?;
    if !resp.status().is_success() {
        return Err(format!("HTTP {}", resp.status()));
    }

    let total_bytes = resp.content_length().unwrap_or(0);
    let mut file = tokio::fs::File::create(&apk_path)
        .await
        .map_err(|e| format!("File create failed: {e}"))?;
    let mut stream = resp.bytes_stream();
    let mut downloaded_bytes: u64 = 0;
    let mut last_pct: u32 = 999;

    while let Some(chunk_res) = stream.next().await {
        let chunk = chunk_res.map_err(|e| format!("Stream read failed: {e}"))?;
        file.write_all(&chunk)
            .await
            .map_err(|e| format!("File write failed: {e}"))?;
        downloaded_bytes += chunk.len() as u64;
        let pct = if total_bytes > 0 {
            ((downloaded_bytes.saturating_mul(100)) / total_bytes).min(99) as u32
        } else {
            50
        };
        if pct != last_pct {
            last_pct = pct;
            let _ = app.emit(
                "android-update-progress",
                AndroidUpdateProgressPayload {
                    pct,
                    downloaded_bytes,
                    total_bytes,
                },
            );
        }
    }

    file.flush()
        .await
        .map_err(|e| format!("File flush failed: {e}"))?;

    let _ = app.emit(
        "android-update-progress",
        AndroidUpdateProgressPayload {
            pct: 100,
            downloaded_bytes,
            total_bytes: if total_bytes > 0 { total_bytes } else { downloaded_bytes },
        },
    );

    Ok(apk_path.to_string_lossy().to_string())
}

#[cfg(desktop)]
use tauri::Manager;

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    #[cfg(target_os = "windows")]
    if let Some(local_app_data) = std::env::var_os("LOCALAPPDATA") {
        let data_dir = std::path::PathBuf::from(local_app_data).join("com.quran.instrument");
        let flag = data_dir.join("sw-purged-v264.flag");
        if !flag.exists() {
            let eb_default = data_dir.join("EBWebView").join("Default");
            let _ = std::fs::remove_dir_all(eb_default.join("Service Worker"));
            let _ = std::fs::remove_dir_all(eb_default.join("Cache"));
            let _ = std::fs::remove_dir_all(eb_default.join("Code Cache"));
            let _ = std::fs::create_dir_all(&data_dir);
            let _ = std::fs::write(&flag, b"1");
        }
    }

    #[cfg(target_os = "linux")]
    if std::env::var_os("WEBKIT_DISABLE_DMABUF_RENDERER").is_none() {
        std::env::set_var("WEBKIT_DISABLE_DMABUF_RENDERER", "1");
    }

    let builder = tauri::Builder::default()
        .plugin(tauri_plugin_fs::init())
        .setup(|app| {
            #[cfg(desktop)]
            {
                if let Some(win) = app.get_webview_window("main") {
                    if let Ok(icon) = tauri::image::Image::from_bytes(include_bytes!("../icons/128x128.png")) {
                        let _ = win.set_icon(icon);
                    }
                }
            }
            let _ = app;
            Ok(())
        });

    #[cfg(desktop)]
    let builder = builder
        .plugin(tauri_plugin_updater::Builder::new().build())
        .plugin(tauri_plugin_process::init())
        .plugin(tauri_plugin_notification::init());

    #[cfg(mobile)]
    let builder = builder.plugin(tauri_plugin_haptics::init());

    #[cfg(target_os = "android")]
    let builder = builder.invoke_handler(tauri::generate_handler![download_android_apk]);

    builder
        .run(tauri::generate_context!())
        .expect("error while running Tactile Quran Recitation Instrument");
}
