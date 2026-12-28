/* ============================================================================
   MeloPuf — Post-add Android configuration for Play Store readiness
   Locks portrait orientation and injects versionCode / versionName cleanly
   ============================================================================ */
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const pkg = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8'));

// 1. Lock portrait orientation in AndroidManifest.xml
const manifestPath = path.join(ROOT, 'android', 'app', 'src', 'main', 'AndroidManifest.xml');
if (fs.existsSync(manifestPath)) {
  let manifest = fs.readFileSync(manifestPath, 'utf8');
  if (!manifest.includes('android:screenOrientation')) {
    manifest = manifest.replace(
      /(<activity[^>]*android:name="[^"]*MainActivity")/,
      '$1\n            android:screenOrientation="portrait"'
    );
    fs.writeFileSync(manifestPath, manifest, 'utf8');
    console.log('AndroidManifest.xml: locked portrait orientation.');
  }
}

// 2. Sync versionCode & versionName in android/app/build.gradle
const gradlePath = path.join(ROOT, 'android', 'app', 'build.gradle');
if (fs.existsSync(gradlePath)) {
  let gradle = fs.readFileSync(gradlePath, 'utf8');
  const runNum = parseInt(process.env.GITHUB_RUN_NUMBER || '1', 10);
  const versionCode = Number.isFinite(runNum) && runNum > 0 ? runNum : 1;
  const versionName = process.env.RELEASE_VERSION || pkg.version || '1.0.0';

  gradle = gradle
    .replace(/versionCode\s+\d+/, `versionCode ${versionCode}`)
    .replace(/versionName\s+"[^"]+"/, `versionName "${versionName}"`);

  fs.writeFileSync(gradlePath, gradle, 'utf8');
  console.log(`build.gradle: versionCode=${versionCode}, versionName=${versionName}`);
}
