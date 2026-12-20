import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import crypto from 'node:crypto';
import fs from 'fs';
import path from 'path';
import {defineConfig} from 'vite';
import {VitePWA} from 'vite-plugin-pwa';

const OWNER_PBKDF2_ITERATIONS = 100_000;

interface EmbeddedOwnerCredential {
  version: 1;
  saltHex: string;
  hashHex: string;
  iterations: number;
}

function resolveEmbeddedOwnerCredential(): EmbeddedOwnerCredential | null {
  const saltEnv = process.env.OWNER_PASSWORD_SALT?.trim();
  const hashEnv = process.env.OWNER_PASSWORD_HASH?.trim();
  const iterEnv = Number.parseInt(process.env.OWNER_PASSWORD_ITERATIONS ?? '', 10);
  const iterations =
    Number.isFinite(iterEnv) && iterEnv >= 10_000 ? iterEnv : OWNER_PBKDF2_ITERATIONS;

  // Prefer pre-hashed salt+hash so plaintext never enters build environment
  if (
    saltEnv &&
    hashEnv &&
    saltEnv.length % 2 === 0 &&
    /^[0-9a-fA-F]+$/.test(saltEnv) &&
    hashEnv.length === 64 &&
    /^[0-9a-fA-F]+$/.test(hashEnv)
  ) {
    return {
      version: 1,
      saltHex: saltEnv.toLowerCase(),
      hashHex: hashEnv.toLowerCase(),
      iterations,
    };
  }

  // Optional build-time hashing: derive salted PBKDF2-SHA256 hash in Node; plaintext is never emitted
  const plainOwnerPw = process.env.OWNER_PASSWORD;
  if (typeof plainOwnerPw === 'string' && plainOwnerPw.length >= 8) {
    const salt = crypto.randomBytes(16);
    const derived = crypto.pbkdf2Sync(plainOwnerPw, salt, OWNER_PBKDF2_ITERATIONS, 32, 'sha256');
    return {
      version: 1,
      saltHex: salt.toString('hex'),
      hashHex: derived.toString('hex'),
      iterations: OWNER_PBKDF2_ITERATIONS,
    };
  }

  return null;
}

export default defineConfig(() => {
  const embeddedOwnerCred = resolveEmbeddedOwnerCredential();
  return {
    define: {
      __EMBEDDED_OWNER_CRED__: JSON.stringify(embeddedOwnerCred),
    },
    plugins: [
      react(),
      tailwindcss(),
      VitePWA({
        registerType: 'autoUpdate',
        includeAssets: [
          'icon.svg',
          'pwa-192x192.png',
          'pwa-512x512.png',
          'pwa-maskable-512x512.png',
          'apple-touch-icon.png',
        ],
        manifest: {
          id: '/',
          name: 'راز واژه‌ها — بازی کلمه‌سازی فارسی',
          short_name: 'راز واژه‌ها',
          description: 'بازی فکری و کلمه‌سازی فارسی با ۸۰۰ مرحله مستقل در ۱۶ منطقه ایران و اجرای کاملاً آفلاین.',
          theme_color: '#0b4f5c',
          background_color: '#062933',
          display: 'standalone',
          orientation: 'portrait',
          dir: 'rtl',
          lang: 'fa',
          start_url: '/',
          scope: '/',
          icons: [
            {
              src: '/pwa-192x192.png',
              sizes: '192x192',
              type: 'image/png',
              purpose: 'any',
            },
            {
              src: '/pwa-512x512.png',
              sizes: '512x512',
              type: 'image/png',
              purpose: 'any',
            },
            {
              src: '/pwa-maskable-512x512.png',
              sizes: '512x512',
              type: 'image/png',
              purpose: 'maskable',
            },
          ],
        },
        workbox: {
          globPatterns: ['**/*.{js,css,html,ico,png,svg,jpg,woff,woff2}'],
          globIgnores: ['**/downloads/**'],
          maximumFileSizeToCacheInBytes: 6 * 1024 * 1024,
        },
        devOptions: {
          enabled: false,
        },
      }),
      // Copies src/assets into dist/ so root-relative URLs like
      // "/src/assets/images/..." (e.g. generate_image output) still resolve
      // in production builds. Do not remove.
      {
        name: 'copy-unbundled-src-assets',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) {
            return;
          }
          const distDir = path.resolve(__dirname, 'dist');
          const srcAssets = path.resolve(__dirname, 'src/assets');
          const distAssets = path.resolve(distDir, 'src/assets');
          if (fs.existsSync(distDir) && fs.existsSync(srcAssets)) {
            fs.cpSync(srcAssets, distAssets, {recursive: true, force: true});
          }
        },
      },
    ],
    // Pre-bundle pre-installed React hook libraries at boot so lazy discovery
    // with HMR disabled cannot split React across mismatched .vite/deps hashes.
    optimizeDeps: {
      include: ['react', 'react-dom', 'react-dom/client', 'lucide-react'],
    },
    resolve: {
      dedupe: ['react', 'react-dom'],
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
