
import fs from 'node:fs';
import path from 'node:path';

const config = JSON.parse(
  fs.readFileSync('capacitor.config.json', 'utf8')
);

const appId = config.appId;

if (!appId) {
  throw new Error('appId not found in capacitor.config.json');
}

const javaDir = path.join(
  'android',
  'app',
  'src',
  'main',
  'java',
  ...appId.split('.')
);

fs.mkdirSync(javaDir, { recursive: true });

const mainActivity = path.join(javaDir, 'MainActivity.java');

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

console.log('Android immersive fullscreen configured.');
console.log('MainActivity:', mainActivity);
