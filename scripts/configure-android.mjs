
import fs from 'node:fs';
import path from 'node:path';

const config = JSON.parse(
  fs.readFileSync('capacitor.config.json', 'utf8')
);

const appId = config.appId;
if (!appId) {
  throw new Error('appId not found in capacitor.config.json');
}

// آدرس تصویر اصلی آیکون
const iconSource = path.join(
  'public',
  'raz-vazheha-android-icon.png'
);

if (!fs.existsSync(iconSource)) {
  throw new Error(
    `Android icon not found: ${iconSource}`
  );
}

// ساخت پوشه‌های موردنیاز اندروید
const resourceDir = path.join(
  'android',
  'app',
  'src',
  'main',
  'res'
);

// اندازه‌های مختلف آیکون اندروید
const densities = [
  'mipmap-mdpi',
  'mipmap-hdpi',
  'mipmap-xhdpi',
  'mipmap-xxhdpi',
  'mipmap-xxxhdpi'
];

// جایگزینی آیکون اصلی و آیکون گرد
for (const density of densities) {
  const densityDir = path.join(resourceDir, density);

  fs.mkdirSync(densityDir, { recursive: true });

  fs.copyFileSync(
    iconSource,
    path.join(densityDir, 'ic_launcher.png')
  );

  fs.copyFileSync(
    iconSource,
    path.join(densityDir, 'ic_launcher_round.png')
  );
}

// حذف تنظیمات Adaptive قدیمی تا آیکون قدیمی نمایش داده نشود
const adaptiveDir = path.join(
  resourceDir,
  'mipmap-anydpi-v26'
);

for (const file of [
  'ic_launcher.xml',
  'ic_launcher_round.xml'
]) {
  const filePath = path.join(adaptiveDir, file);

  if (fs.existsSync(filePath)) {
    fs.unlinkSync(filePath);
  }
}

// تنظیم تمام‌صفحه اندروید
const javaDir = path.join(
  'android',
  'app',
  'src',
  'main',
  'java',
  ...appId.split('.')
);

fs.mkdirSync(javaDir, { recursive: true });

const mainActivity = path.join(
  javaDir,
  'MainActivity.java'
);

const javaCode = `package ${appId};

import android.os.Bundle;
import com.getcapacitor.BridgeActivity;
import androidx.core.view.WindowCompat;
import androidx.core.view.WindowInsetsCompat;
import androidx.core.view.WindowInsetsControllerCompat;

public class MainActivity extends BridgeActivity {

    @Override
    public void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        hideSystemBars();
    }

    @Override
    public void onWindowFocusChanged(boolean hasFocus) {
        super.onWindowFocusChanged(hasFocus);
        if (hasFocus) {
            hideSystemBars();
        }
    }

    private void hideSystemBars() {
        WindowCompat.setDecorFitsSystemWindows(getWindow(), false);

        WindowInsetsControllerCompat controller =
            WindowCompat.getInsetsController(
                getWindow(),
                getWindow().getDecorView()
            );

        if (controller != null) {
            controller.hide(WindowInsetsCompat.Type.systemBars());
            controller.setSystemBarsBehavior(
                WindowInsetsControllerCompat
                    .BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE
            );
        }
    }
}
`;

fs.writeFileSync(mainActivity, javaCode, 'utf8');




/**
 * capacitor-poolakey 8.0.0 ships an AGP 8 / standalone Kotlin build file.
 * The app is on Capacitor 9 / AGP 9, which has built-in Kotlin support.
 * Patch the installed plugin after cap sync so every clean CI build uses AGP 9 syntax.
 */
const poolakeyGradlePath = path.join(
  'node_modules',
  'capacitor-poolakey',
  'android',
  'build.gradle'
);

if (!fs.existsSync(poolakeyGradlePath)) {
  throw new Error('CafeBazaar Poolakey plugin Gradle file not found: ' + poolakeyGradlePath);
}

let poolakeyGradle = fs.readFileSync(poolakeyGradlePath, 'utf8');

// AGP 9 already provides built-in Kotlin. Remove the older standalone Kotlin Gradle plugin.
poolakeyGradle = poolakeyGradle
  .replace(/^\s*ext\.kotlin_version\s*=.*\r?\n/m, '')
  .replace(/^\s*classpath "org\.jetbrains\.kotlin:kotlin-gradle-plugin:.*\r?\n/m, '')
  .replace(/^\s*apply plugin: 'kotlin-android'\s*\r?\n/m, '')
  .replace(/^\s*implementation "org\.jetbrains\.kotlin:kotlin-stdlib:.*\r?\n/m, '')
  .replace(/^\s*kotlinOptions\s*\{\s*\r?\n\s*jvmTarget\s*=\s*JavaVersion\.VERSION_21\s*\r?\n\s*\}\s*\r?\n/m, '')
  .replace(/project\.hasProperty\(/g, 'rootProject.hasProperty(')
  .replace("classpath 'com.android.tools.build:gradle:8.13.0'", "classpath 'com.android.tools.build:gradle:9.4.1'")
  .replace("'1.7.1'", "'1.8.0'")
  .replace(
    "compileSdk = rootProject.hasProperty('compileSdkVersion') ? rootProject.ext.compileSdkVersion : 36",
    "compileSdk = rootProject.hasProperty('compileSdkVersion') ? rootProject.ext.compileSdkVersion : 37"
  )
  .replace(
    "minSdkVersion rootProject.hasProperty('minSdkVersion') ? rootProject.ext.minSdkVersion : 24",
    "minSdkVersion = rootProject.hasProperty('minSdkVersion') ? rootProject.ext.minSdkVersion : 26"
  )
  .replace(/^\s*targetSdkVersion rootProject\.hasProperty\('targetSdkVersion'\).*?\r?\n/m, '')
  .replace("androidx.core:core-ktx:1.12.0", "androidx.core:core:1.19.1")
  .replace("getDefaultProguardFile('proguard-android.txt')", "getDefaultProguardFile('proguard-android-optimize.txt')");

const legacyPoolakeySettings = [
  /apply plugin: 'kotlin-android'/,
  /kotlin-gradle-plugin/,
  /kotlin-stdlib/,
  /kotlinOptions\s*\{/,
  /proguard-android\.txt/,
  /core-ktx:1\.12\.0/,
];
if (legacyPoolakeySettings.some((pattern) => pattern.test(poolakeyGradle))) {
  throw new Error('CafeBazaar Poolakey still contains legacy AGP 9-incompatible configuration.');
}

if (!poolakeyGradle.includes("classpath 'com.android.tools.build:gradle:9.4.1'") ||
    !poolakeyGradle.includes("androidx.core:core:1.19.1")) {
  throw new Error('CafeBazaar Poolakey AGP 9 migration did not complete.');
}

fs.writeFileSync(poolakeyGradlePath, poolakeyGradle, 'utf8');
console.log('CafeBazaar Poolakey patched for AGP 9 built-in Kotlin.');

/**
 * Poolakey is hosted on JitPack. Gradle resolves a project dependency using
 * the consuming app's repositories, so JitPack must be present in the root
 * Android project's allprojects repository list as well as the plugin module.
 */
const rootAndroidGradlePath = path.join('android', 'build.gradle');
if (!fs.existsSync(rootAndroidGradlePath)) {
  throw new Error('Android root build.gradle not found: ' + rootAndroidGradlePath);
}

let rootAndroidGradle = fs.readFileSync(rootAndroidGradlePath, 'utf8');
if (!rootAndroidGradle.includes("url = 'https://jitpack.io'")) {
  const allProjectsRepositories = /allprojects\s*\{\s*repositories\s*\{/;
  if (!allProjectsRepositories.test(rootAndroidGradle)) {
    throw new Error('Could not locate allprojects.repositories in android/build.gradle');
  }
  rootAndroidGradle = rootAndroidGradle.replace(
    allProjectsRepositories,
    (block) => block + "\n        maven { url = 'https://jitpack.io' }"
  );
  fs.writeFileSync(rootAndroidGradlePath, rootAndroidGradle, 'utf8');
}


if (!rootAndroidGradle.includes("url = 'https://maven.scijava.org/content/repositories/public/'")) {
  const allProjectsRepositories = /allprojects\s*\{\s*repositories\s*\{/;
  if (!allProjectsRepositories.test(rootAndroidGradle)) {
    throw new Error('Could not locate allprojects.repositories for SciJava Public');
  }
  rootAndroidGradle = rootAndroidGradle.replace(
    allProjectsRepositories,
    (block) => block + "\n        maven { url = 'https://maven.scijava.org/content/repositories/public/' }"
  );
  fs.writeFileSync(rootAndroidGradlePath, rootAndroidGradle, 'utf8');
}


/**
 * Maven Central can temporarily rate-limit CI runners. Put the Google Cloud
 * Storage mirror before Maven Central in both root and Poolakey repositories.
 * Keep Maven Central as a fallback for artifacts not yet present on the mirror.
 */
const googleMavenMirror = "maven { url = 'https://maven-central.storage-download.googleapis.com/maven2/' }";

function addGoogleMavenMirror(filePath, source, description) {
  if (!source.includes('mavenCentral()')) {
    throw new Error('Could not locate Maven Central repository in ' + description);
  }
  if (!source.includes('https://maven-central.storage-download.googleapis.com/maven2/')) {
    source = source.replaceAll('mavenCentral()', googleMavenMirror + '\n        mavenCentral()');
    fs.writeFileSync(filePath, source, 'utf8');
  }
  return source;
}

rootAndroidGradle = addGoogleMavenMirror(
  rootAndroidGradlePath,
  rootAndroidGradle,
  'android/build.gradle'
);
poolakeyGradle = addGoogleMavenMirror(
  poolakeyGradlePath,
  fs.readFileSync(poolakeyGradlePath, 'utf8'),
  'capacitor-poolakey/android/build.gradle'
);

console.log('Google Cloud Maven Central mirror enabled for Android dependencies.');

console.log('JitPack repository enabled for CafeBazaar Poolakey.');



console.log('Android fullscreen configured.');
console.log('New Raz Vazheha launcher icons installed.');
console.log('MainActivity:', mainActivity);
