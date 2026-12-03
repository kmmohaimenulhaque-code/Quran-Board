import fs from 'node:fs';
import path from 'node:path';

const genAndroid = path.resolve('src-tauri/gen/android/app/src/main');
const manifestPath = path.join(genAndroid, 'AndroidManifest.xml');

if (!fs.existsSync(manifestPath)) {
  console.log('Android manifest not found; skipping patch.');
  process.exit(0);
}

// 1. Add REQUEST_INSTALL_PACKAGES + FileProvider to AndroidManifest.xml
let manifest = fs.readFileSync(manifestPath, 'utf8');
if (!manifest.includes('REQUEST_INSTALL_PACKAGES')) {
  manifest = manifest.replace(
    '<application',
    '<uses-permission android:name="android.permission.REQUEST_INSTALL_PACKAGES" />\n    <application'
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
</paths>
`,
  'utf8'
);

// 3. Inject QuranBoardAndroid.installApk(path) JS interface into MainActivity.kt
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
  let kt = fs.readFileSync(mainActPath, 'utf8');
  if (!kt.includes('QuranBoardAndroid')) {
    const bridgeMethod = `
  override fun onWebViewCreate(webView: android.webkit.WebView) {
    super.onWebViewCreate(webView)
    webView.addJavascriptInterface(object {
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
            val intent = android.content.Intent(android.content.Intent.ACTION_VIEW).apply {
              setDataAndType(uri, "application/vnd.android.package-archive")
              addFlags(android.content.Intent.FLAG_GRANT_READ_URI_PERMISSION)
              addFlags(android.content.Intent.FLAG_ACTIVITY_NEW_TASK)
            }
            startActivity(intent)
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
console.log('Patched Android manifest, FileProvider paths, and MainActivity APK installer bridge.');
