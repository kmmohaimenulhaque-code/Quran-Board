import fs from 'node:fs';
import path from 'node:path';

const genAndroid = path.resolve('src-tauri/gen/android/app/src/main');
const manifestPath = path.join(genAndroid, 'AndroidManifest.xml');

if (!fs.existsSync(manifestPath)) {
  console.log('Android manifest not found; skipping patch.');
  process.exit(0);
}

// 1. Add permissions + FileProvider + QuranBoardSyncService to AndroidManifest.xml
let manifest = fs.readFileSync(manifestPath, 'utf8');
for (const perm of [
  'android.permission.REQUEST_INSTALL_PACKAGES',
  'android.permission.POST_NOTIFICATIONS',
  'android.permission.FOREGROUND_SERVICE',
  'android.permission.FOREGROUND_SERVICE_DATA_SYNC'
]) {
  if (!manifest.includes(perm)) {
    manifest = manifest.replace(
      '<application',
      `<uses-permission android:name="${perm}" />\n    <application`
    );
  }
}

if (!manifest.includes('QuranBoardSyncService')) {
  manifest = manifest.replace(
    '</application>',
    `        <service
            android:name=".QuranBoardSyncService"
            android:exported="false"
            android:foregroundServiceType="dataSync" />
    </application>`
  );
}

if (!manifest.includes('androidx.core.content.FileProvider')) {
  const providerXml = `
        <provider
            android:name="androidx.core.content.FileProvider"
            android:authorities="\${applicationId}.fileprovider"
            android:exported="false"
            android:grantUriPermissions="true">
            <meta-data
                android:name="android.support.FILE_PROVIDER_PATHS"
                android:resource="@xml/file_paths" />
        </provider>
    </application>`;
  manifest = manifest.replace('</application>', providerXml);
}
fs.writeFileSync(manifestPath, manifest, 'utf8');

// 2. Write res/xml/file_paths.xml
const xmlDir = path.join(genAndroid, 'res', 'xml');
fs.mkdirSync(xmlDir, { recursive: true });
fs.writeFileSync(
  path.join(xmlDir, 'file_paths.xml'),
  `<?xml version="1.0" encoding="utf-8"?>
<paths>
    <cache-path name="apk_cache" path="." />
    <files-path name="apk_files" path="." />
    <external-files-path name="ext_downloads" path="Download" />
</paths>
`,
  'utf8'
);

// 3. Locate MainActivity.kt and package name
const javaRoot = path.join(genAndroid, 'java');
function findMainActivity(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      const found = findMainActivity(full);
      if (found) return found;
    } else if (entry.name === 'MainActivity.kt') {
      return full;
    }
  }
  return null;
}

const mainActPath = findMainActivity(javaRoot);
if (mainActPath) {
  const pkgMatch = fs.readFileSync(mainActPath, 'utf8').match(/^package\s+([^\s]+)/m);
  const pkgName = pkgMatch ? pkgMatch[1] : 'com.quran.instrument';

  // Write QuranBoardSyncService.kt (keeps audio caching alive in background with localized notification)
  const syncServicePath = path.join(path.dirname(mainActPath), 'QuranBoardSyncService.kt');
  fs.writeFileSync(
    syncServicePath,
    `package ${pkgName}

import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.Service
import android.content.Context
import android.content.Intent
import android.content.pm.ServiceInfo
import android.graphics.BitmapFactory
import android.os.Build
import android.os.IBinder
import androidx.core.app.NotificationCompat

class QuranBoardSyncService : Service() {
  companion object {
    const val CHANNEL_ID = "quran_board_updates"
    const val NOTIF_ID = 4401
    const val ACTION_UPDATE = "UPDATE_SYNC"
    const val ACTION_STOP = "STOP_SYNC"
  }

  override fun onBind(intent: Intent?): IBinder? = null

  private fun ensureChannel() {
    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
      val mgr = getSystemService(Context.NOTIFICATION_SERVICE) as NotificationManager
      if (mgr.getNotificationChannel(CHANNEL_ID) == null) {
        mgr.createNotificationChannel(
          NotificationChannel(CHANNEL_ID, "Quran-Board Updates & Downloads", NotificationManager.IMPORTANCE_LOW)
        )
      }
    }
  }

  override fun onStartCommand(intent: Intent?, flags: Int, startId: Int): Int {
    if (intent?.action == ACTION_STOP) {
      if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.N) {
        stopForeground(STOP_FOREGROUND_REMOVE)
      } else {
        @Suppress("DEPRECATION")
        stopForeground(true)
      }
      stopSelf()
      return START_NOT_STICKY
    }

    ensureChannel()
    val title = intent?.getStringExtra("title") ?: "Quran-Board"
    val body = intent?.getStringExtra("body") ?: ""
    val pct = intent?.getIntExtra("pct", 0) ?: 0
    val largeIcon = try {
      BitmapFactory.decodeResource(resources, applicationInfo.icon)
    } catch (_: Exception) { null }

    val builder = NotificationCompat.Builder(this, CHANNEL_ID)
      .setSmallIcon(applicationInfo.icon)
      .setContentTitle(title)
      .setContentText(body)
      .setOnlyAlertOnce(true)
      .setOngoing(true)
      .setProgress(100, pct.coerceIn(0, 100), pct <= 0)
    if (largeIcon != null) builder.setLargeIcon(largeIcon)

    if (Build.VERSION.SDK_INT >= 29) {
      startForeground(NOTIF_ID, builder.build(), ServiceInfo.FOREGROUND_SERVICE_TYPE_DATA_SYNC)
    } else {
      startForeground(NOTIF_ID, builder.build())
    }
    return START_STICKY
  }
}
`,
    'utf8'
  );

  // Inject DownloadManager + SyncService + Notification bridge into MainActivity.kt
  let kt = fs.readFileSync(mainActPath, 'utf8');
  if (!kt.includes('startBackgroundApkUpdate')) {
    const bridgeMethod = `
  private var activeDownloadId: Long = -1L
  private var downloadReceiverRegistered = false

  private fun ensureNotificationChannel() {
    if (android.os.Build.VERSION.SDK_INT >= android.os.Build.VERSION_CODES.O) {
      val mgr = getSystemService(android.content.Context.NOTIFICATION_SERVICE) as android.app.NotificationManager
      if (mgr.getNotificationChannel("quran_board_updates") == null) {
        val ch = android.app.NotificationChannel(
          "quran_board_updates",
          "Quran-Board Updates & Downloads",
          android.app.NotificationManager.IMPORTANCE_DEFAULT
        )
        mgr.createNotificationChannel(ch)
      }
    }
  }

  private fun askNotificationPermissionIfNeeded() {
    if (android.os.Build.VERSION.SDK_INT >= 33) {
      val perm = "android.permission.POST_NOTIFICATIONS"
      if (androidx.core.content.ContextCompat.checkSelfPermission(this, perm) != android.content.pm.PackageManager.PERMISSION_GRANTED) {
        androidx.core.app.ActivityCompat.requestPermissions(this, arrayOf(perm), 2048)
      }
    }
  }

  private fun launchApkUri(uri: android.net.Uri) {
    try {
      val intent = android.content.Intent(android.content.Intent.ACTION_VIEW).apply {
        setDataAndType(uri, "application/vnd.android.package-archive")
        addFlags(android.content.Intent.FLAG_GRANT_READ_URI_PERMISSION)
        addFlags(android.content.Intent.FLAG_ACTIVITY_NEW_TASK)
      }
      startActivity(intent)
    } catch (_: Exception) {}
  }

  private fun registerDownloadCompleteReceiver() {
    if (downloadReceiverRegistered) return
    downloadReceiverRegistered = true
    val receiver = object : android.content.BroadcastReceiver() {
      override fun onReceive(context: android.content.Context?, intent: android.content.Intent?) {
        val id = intent?.getLongExtra(android.app.DownloadManager.EXTRA_DOWNLOAD_ID, -1L) ?: -1L
        if (id != -1L && id == activeDownloadId) {
          val dm = getSystemService(android.content.Context.DOWNLOAD_SERVICE) as android.app.DownloadManager
          val uri = dm.getUriForDownloadedFile(id)
          if (uri != null) {
            launchApkUri(uri)
          }
        }
      }
    }
    val filter = android.content.IntentFilter(android.app.DownloadManager.ACTION_DOWNLOAD_COMPLETE)
    if (android.os.Build.VERSION.SDK_INT >= 33) {
      registerReceiver(receiver, filter, android.content.Context.RECEIVER_EXPORTED)
    } else {
      registerReceiver(receiver, filter)
    }
  }

  override fun onWebViewCreate(webView: android.webkit.WebView) {
    super.onWebViewCreate(webView)
    ensureNotificationChannel()
    askNotificationPermissionIfNeeded()
    registerDownloadCompleteReceiver()
    webView.addJavascriptInterface(object {
      @android.webkit.JavascriptInterface
      fun startBackgroundApkUpdate(url: String, title: String, desc: String): String {
        return try {
          val dm = getSystemService(android.content.Context.DOWNLOAD_SERVICE) as android.app.DownloadManager
          val req = android.app.DownloadManager.Request(android.net.Uri.parse(url))
            .setTitle(title)
            .setDescription(desc)
            .setNotificationVisibility(android.app.DownloadManager.Request.VISIBILITY_VISIBLE_NOTIFY_COMPLETED)
            .setAllowedOverMetered(true)
            .setAllowedOverRoaming(true)
            .setDestinationInExternalFilesDir(this@MainActivity, android.os.Environment.DIRECTORY_DOWNLOADS, "Quran-Board-update.apk")
          activeDownloadId = dm.enqueue(req)
          activeDownloadId.toString()
        } catch (_: Exception) {
          "-1"
        }
      }

      @android.webkit.JavascriptInterface
      fun pollApkDownloadProgress(): String {
        if (activeDownloadId == -1L) return "{}"
        return try {
          val dm = getSystemService(android.content.Context.DOWNLOAD_SERVICE) as android.app.DownloadManager
          val q = android.app.DownloadManager.Query().setFilterById(activeDownloadId)
          dm.query(q).use { c ->
            if (c != null && c.moveToFirst()) {
              val statusCode = c.getInt(c.getColumnIndexOrThrow(android.app.DownloadManager.COLUMN_STATUS))
              val dl = c.getLong(c.getColumnIndexOrThrow(android.app.DownloadManager.COLUMN_BYTES_DOWNLOADED_SO_FAR))
              val tot = c.getLong(c.getColumnIndexOrThrow(android.app.DownloadManager.COLUMN_TOTAL_SIZE_BYTES))
              val pct = if (tot > 0L) ((dl * 100L) / tot).toInt().coerceIn(0, 100) else 0
              val statusStr = when (statusCode) {
                android.app.DownloadManager.STATUS_SUCCESSFUL -> "successful"
                android.app.DownloadManager.STATUS_FAILED -> "failed"
                android.app.DownloadManager.STATUS_RUNNING -> "running"
                else -> "pending"
              }
              org.json.JSONObject().put("status", statusStr).put("pct", pct).put("downloadedBytes", dl).put("totalBytes", tot).toString()
            } else "{}"
          }
        } catch (_: Exception) {
          "{}"
        }
      }

      @android.webkit.JavascriptInterface
      fun installApk(apkPath: String) {
        runOnUiThread {
          try {
            val file = java.io.File(apkPath)
            val uri = androidx.core.content.FileProvider.getUriForFile(
              this@MainActivity,
              "\${packageName}.fileprovider",
              file
            )
            launchApkUri(uri)
          } catch (_: Exception) {}
        }
      }

      @android.webkit.JavascriptInterface
      fun startOrUpdateSyncService(title: String, body: String, pct: Int) {
        try {
          val intent = android.content.Intent(this@MainActivity, QuranBoardSyncService::class.java).apply {
            action = QuranBoardSyncService.ACTION_UPDATE
            putExtra("title", title)
            putExtra("body", body)
            putExtra("pct", pct)
          }
          if (android.os.Build.VERSION.SDK_INT >= android.os.Build.VERSION_CODES.O) {
            startForegroundService(intent)
          } else {
            startService(intent)
          }
        } catch (_: Exception) {}
      }

      @android.webkit.JavascriptInterface
      fun stopSyncService() {
        try {
          val intent = android.content.Intent(this@MainActivity, QuranBoardSyncService::class.java).apply {
            action = QuranBoardSyncService.ACTION_STOP
          }
          startService(intent)
        } catch (_: Exception) {}
      }

      @android.webkit.JavascriptInterface
      fun requestNotificationPermission() {
        runOnUiThread {
          ensureNotificationChannel()
          askNotificationPermissionIfNeeded()
        }
      }

      @android.webkit.JavascriptInterface
      fun postNotification(title: String, body: String) {
        runOnUiThread {
          try {
            ensureNotificationChannel()
            val largeIcon = try {
              android.graphics.BitmapFactory.decodeResource(resources, applicationInfo.icon)
            } catch (_: Exception) { null }
            val builder = androidx.core.app.NotificationCompat.Builder(this@MainActivity, "quran_board_updates")
              .setSmallIcon(applicationInfo.icon)
              .setContentTitle(title)
              .setContentText(body)
              .setAutoCancel(true)
              .setPriority(androidx.core.app.NotificationCompat.PRIORITY_DEFAULT)
            if (largeIcon != null) builder.setLargeIcon(largeIcon)
            val mgr = getSystemService(android.content.Context.NOTIFICATION_SERVICE) as android.app.NotificationManager
            mgr.notify((System.currentTimeMillis() % 100000).toInt(), builder.build())
          } catch (_: Exception) {}
        }
      }
    }, "QuranBoardAndroid")
  }
`;
    const lastBrace = kt.lastIndexOf('}');
    if (lastBrace !== -1) {
      kt = kt.slice(0, lastBrace) + bridgeMethod + '\n}\n';
      fs.writeFileSync(mainActPath, kt, 'utf8');
    }
  }
}
console.log('Patched Android DownloadManager + QuranBoardSyncService + Notifications.');
