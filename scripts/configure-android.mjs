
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



console.log('Android fullscreen configured.');
console.log('New Raz Vazheha launcher icons installed.');
console.log('MainActivity:', mainActivity);
