
import fs from 'node:fs';
import path from 'node:path';

const config = JSON.parse(
  fs.readFileSync('capacitor.config.json', 'utf8')
);

const appId = config.appId;
const MYKET_BILLING_VERSION = '2.2';
const MYKET_PUBLIC_KEY =
  process.env.MYKET_PUBLIC_KEY ||
  'MIGfMA0GCSqGSIb3DQEBAQUAA4GNADCBiQKBgQCUGbZMbw4Tzkhl7RwwUGoOEFcP+1bqaYagUgzwyzg5hqgSosCvQOQJb66PoWQxDzLHuC3raO/EJcenTcrD/CnzjEdVv0wFCn1gVpC7+nhflQSknOwlPe/0nBwHDj8QCCvK+qPmNt/pVXIWqAgXTA8QmfFt/As1GphqaEs6fwdP9QIDAQAB';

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
        registerPlugin(MyketBillingPlugin.class);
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


// Persistently configure the official Myket SDK in the generated Android project.
const settingsGradle = path.join('android', 'settings.gradle');
if (!fs.existsSync(settingsGradle)) {
  throw new Error('Android settings.gradle not found after Capacitor sync.');
}
let settingsText = fs.readFileSync(settingsGradle, 'utf8');
// Capacitor's root build.gradle declares Google/Maven repositories at project level.
// Prefer those project repositories and add Myket to the same repository block.
settingsText = settingsText.replace(
  /RepositoriesMode\.(?:FAIL_ON_PROJECT_REPOS|PREFER_SETTINGS)/g,
  'RepositoriesMode.PREFER_PROJECT',
);
if (!settingsText.includes('https://maven.myket.ir')) {
  const dependencyPos = settingsText.indexOf('dependencyResolutionManagement');
  if (dependencyPos >= 0) {
    const repoPos = settingsText.indexOf('repositories {', dependencyPos);
    const centralPos = repoPos >= 0 ? settingsText.indexOf('mavenCentral()', repoPos) : -1;
    if (centralPos >= 0) {
      const at = centralPos + 'mavenCentral()'.length;
      settingsText = settingsText.slice(0, at) +
        "\n        maven { url 'https://maven.myket.ir' }" +
        settingsText.slice(at);
    } else {
      throw new Error('Myket dependency repository block was not found.');
    }
  } else {
    settingsText += `
dependencyResolutionManagement {
    repositoriesMode.set(RepositoriesMode.FAIL_ON_PROJECT_REPOS)
    repositories {
        google()
        mavenCentral()
        maven { url 'https://maven.myket.ir' }
    }
}
`;
  }
  fs.writeFileSync(settingsGradle, settingsText, 'utf8');
}

// Ensure the Android root project can resolve Myket from the same repositories
// block used by Capacitor's Google and Maven Central repositories.
fs.writeFileSync(settingsGradle, settingsText, 'utf8');

const rootBuildGradlePath = path.join('android', 'build.gradle');
if (!fs.existsSync(rootBuildGradlePath)) {
  throw new Error('Android root build.gradle not found after Capacitor sync.');
}
let rootBuildGradle = fs.readFileSync(rootBuildGradlePath, 'utf8');
if (!rootBuildGradle.includes('https://maven.myket.ir')) {
  const allProjectsAt = rootBuildGradle.indexOf('allprojects {');
  const repositoriesAt = allProjectsAt >= 0
    ? rootBuildGradle.indexOf('repositories {', allProjectsAt)
    : -1;

  if (repositoriesAt >= 0) {
    const insertAt = repositoriesAt + 'repositories {'.length;
    rootBuildGradle = rootBuildGradle.slice(0, insertAt) +
      "\n        maven { url 'https://maven.myket.ir' }" +
      rootBuildGradle.slice(insertAt);
  } else {
    rootBuildGradle += `

allprojects {
    repositories {
        google()
        mavenCentral()
        maven { url 'https://maven.myket.ir' }
    }
}
`;
  }
  fs.writeFileSync(rootBuildGradlePath, rootBuildGradle, 'utf8');
}

const appGradlePath = path.join('android', 'app', 'build.gradle');
if (!fs.existsSync(appGradlePath)) {
  throw new Error('Android app/build.gradle not found after Capacitor sync.');
}
let appGradle = fs.readFileSync(appGradlePath, 'utf8');

if (!appGradle.includes('marketApplicationId')) {
  const marker = 'defaultConfig {';
  const at = appGradle.indexOf(marker);
  if (at < 0) throw new Error('defaultConfig block not found in app/build.gradle');
  const publicKeyLiteral = MYKET_PUBLIC_KEY.replace(/\\/g, '\\\\').replace(/"/g, '\\"');
  const addition = `
        manifestPlaceholders = [
            marketApplicationId: 'ir.mservices.market',
            marketBindAddress: 'ir.mservices.market.InAppBillingService.BIND',
            marketPermission: 'ir.mservices.market.BILLING'
        ]
        buildConfigField 'String', 'IAB_PUBLIC_KEY', '"${publicKeyLiteral}"'
`;
  const insertAt = at + marker.length;
  appGradle = appGradle.slice(0, insertAt) + addition + appGradle.slice(insertAt);
}

if (!appGradle.includes("ir.myket:billing:")) {
  const marker = 'dependencies {';
  const at = appGradle.indexOf(marker);
  if (at < 0) throw new Error('dependencies block not found in app/build.gradle');
  const insertAt = at + marker.length;
  appGradle = appGradle.slice(0, insertAt) +
    `\n    implementation 'ir.myket:billing:${MYKET_BILLING_VERSION}'\n` +
    appGradle.slice(insertAt);
}

if (!appGradle.includes('buildConfig true')) {
  if (appGradle.includes('buildFeatures {')) {
    appGradle = appGradle.replace('buildFeatures {', 'buildFeatures {\n        buildConfig true');
  } else {
    const marker = 'android {';
    const at = appGradle.indexOf(marker);
    if (at < 0) throw new Error('android block not found in app/build.gradle');
    const insertAt = at + marker.length;
    appGradle = appGradle.slice(0, insertAt) +
      '\n    buildFeatures { buildConfig true }\n' +
      appGradle.slice(insertAt);
  }
}
fs.writeFileSync(appGradlePath, appGradle, 'utf8');

const manifestPath = path.join('android', 'app', 'src', 'main', 'AndroidManifest.xml');
if (!fs.existsSync(manifestPath)) {
  throw new Error('AndroidManifest.xml not found after Capacitor sync.');
}
let manifestText = fs.readFileSync(manifestPath, 'utf8');
if (!manifestText.includes('${marketPermission}')) {
  manifestText = manifestText.replace(
    /<manifest([^>]*)>/,
    '$&\n    <uses-permission android:name="${marketPermission}" />\n    <queries><package android:name="${marketApplicationId}" /></queries>',
  );
}
fs.writeFileSync(manifestPath, manifestText, 'utf8');

const proguardPath = path.join('android', 'app', 'proguard-rules.pro');
const proguardRules = `
# Keep Myket billing classes when Android shrinking is enabled.
-keep class ir.myket.billingclient.** { *; }
-keep interface ir.myket.billingclient.** { *; }
-keep class com.android.vending.billing.** { *; }
`;
if (fs.existsSync(proguardPath)) {
  let rules = fs.readFileSync(proguardPath, 'utf8');
  if (!rules.includes('ir.myket.billingclient')) {
    rules += '\n' + proguardRules;
    fs.writeFileSync(proguardPath, rules, 'utf8');
  }
} else {
  fs.writeFileSync(proguardPath, proguardRules.trimStart(), 'utf8');
}

const pluginTemplatePath = path.join('scripts', 'android', 'MyketBillingPlugin.java.template');
if (!fs.existsSync(pluginTemplatePath)) {
  throw new Error('Myket native plugin template is missing.');
}
const pluginJava = fs.readFileSync(pluginTemplatePath, 'utf8').replaceAll('__APP_ID__', appId);
fs.writeFileSync(path.join(javaDir, 'MyketBillingPlugin.java'), pluginJava, 'utf8');

console.log('Android fullscreen configured.');
console.log('Myket billing SDK configured:', MYKET_BILLING_VERSION);
console.log('Myket native billing plugin installed.');
console.log('New Raz Vazheha launcher icons installed.');
console.log('MainActivity:', mainActivity);
