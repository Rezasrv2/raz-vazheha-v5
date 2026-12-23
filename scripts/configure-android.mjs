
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

function replacePoolakeyGradle(oldText, newText, description) {
  if (poolakeyGradle.includes(oldText)) {
    poolakeyGradle = poolakeyGradle.replace(oldText, newText);
    return;
  }
  if (newText && poolakeyGradle.includes(newText)) return;
  throw new Error('Could not apply CafeBazaar AGP 9 patch: ' + description);
}

replacePoolakeyGradle(
  '    ext.kotlin_version = project.hasProperty("kotlin_version") ? rootProject.ext.kotlin_version : \'2.2.20\'\n',
  '',
  'remove standalone Kotlin version'
);
replacePoolakeyGradle(
  '        classpath "org.jetbrains.kotlin:kotlin-gradle-plugin:$kotlin_version"\n',
  '',
  'remove standalone Kotlin Gradle plugin'
);
replacePoolakeyGradle(
  "apply plugin: 'kotlin-android'\n",
  '',
  'remove duplicate kotlin-android plugin'
);
replacePoolakeyGradle(
  '    implementation "org.jetbrains.kotlin:kotlin-stdlib:$kotlin_version"\n',
  '',
  'remove standalone Kotlin stdlib'
);
replacePoolakeyGradle(
  '    kotlinOptions {\n        jvmTarget = JavaVersion.VERSION_21\n    }\n',
  '',
  'use AGP 9 built-in Kotlin target compatibility'
);
replacePoolakeyGradle(
  "classpath 'com.android.tools.build:gradle:8.13.0'",
  "classpath 'com.android.tools.build:gradle:9.4.1'",
  'align Android Gradle Plugin 9.4.1'
);
replacePoolakeyGradle(
  "androidxAppCompatVersion') ? rootProject.ext.androidxAppCompatVersion : '1.7.1'",
  "androidxAppCompatVersion') ? rootProject.ext.androidxAppCompatVersion : '1.8.0'",
  'update AppCompat fallback'
);
replacePoolakeyGradle(
  "compileSdk = project.hasProperty('compileSdkVersion') ? rootProject.ext.compileSdkVersion : 36",
  "compileSdk = rootProject.hasProperty('compileSdkVersion') ? rootProject.ext.compileSdkVersion : 37",
  'use Capacitor 9 compile SDK lookup'
);
replacePoolakeyGradle(
  "minSdkVersion project.hasProperty('minSdkVersion') ? rootProject.ext.minSdkVersion : 24",
  "minSdkVersion = rootProject.hasProperty('minSdkVersion') ? rootProject.ext.minSdkVersion : 26",
  'use Capacitor 9 minimum Android SDK'
);
replacePoolakeyGradle(
  "        targetSdkVersion project.hasProperty('targetSdkVersion') ? rootProject.ext.targetSdkVersion : 36\n",
  '',
  'remove library target SDK override'
);
replacePoolakeyGradle(
  "androidx.core:core-ktx:1.12.0",
  "androidx.core:core:1.19.1",
  'replace legacy core-ktx dependency'
);
replacePoolakeyGradle(
  "getDefaultProguardFile('proguard-android.txt')",
  "getDefaultProguardFile('proguard-android-optimize.txt')",
  'use AGP 9 ProGuard filename'
);

poolakeyGradle = poolakeyGradle.replace(/project\\.hasProperty\\(/g, 'rootProject.hasProperty(');
fs.writeFileSync(poolakeyGradlePath, poolakeyGradle, 'utf8');

if (
  poolakeyGradle.includes("apply plugin: 'kotlin-android'") ||
  poolakeyGradle.includes('kotlin-gradle-plugin') ||
  poolakeyGradle.includes('kotlin-stdlib') ||
  poolakeyGradle.includes('proguard-android.txt')
) {
  throw new Error('CafeBazaar Poolakey still contains legacy AGP 9-incompatible configuration.');
}

console.log('CafeBazaar Poolakey patched for AGP 9 built-in Kotlin.');

console.log('Android fullscreen configured.');
console.log('New Raz Vazheha launcher icons installed.');
console.log('MainActivity:', mainActivity);
