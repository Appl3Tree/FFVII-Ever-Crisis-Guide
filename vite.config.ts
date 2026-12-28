import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import { getValidFirebaseAuthOrigin } from './src/lib/firebaseAuthDomain';
import { acceptsGuideSlug } from './src/lib/guideIdentity';

export default defineConfig(({ command, mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  const firebaseAuthOrigin = getValidFirebaseAuthOrigin(env.VITE_FIREBASE_AUTH_DOMAIN);
  const firebaseConfigured = Boolean(
    acceptsGuideSlug(env.VITE_GUIDE_SLUG) &&
      env.VITE_FIREBASE_API_KEY?.trim() &&
      firebaseAuthOrigin &&
      env.VITE_FIREBASE_PROJECT_ID?.trim() &&
      env.VITE_FIREBASE_APP_ID?.trim(),
  );
  const isDev = command === 'serve';

  const scriptSrc = [
    "'self'",
    ...(firebaseConfigured ? ['https://apis.google.com/js/api.js'] : []),
  ].join(' ');
  const styleSrc = isDev ? "'self' 'unsafe-inline'" : "'self'";
  const connectSrc = [
    "'self'",
    ...(isDev ? ['ws://localhost:*', 'ws://127.0.0.1:*'] : []),
    ...(firebaseConfigured
      ? [
          'https://identitytoolkit.googleapis.com',
          'https://securetoken.googleapis.com',
          'https://firestore.googleapis.com',
          'https://www.googleapis.com',
          firebaseAuthOrigin!,
        ]
      : []),
  ].join(' ');
  const frameSrc = firebaseConfigured
    ? `${firebaseAuthOrigin!} https://accounts.google.com`
    : "'none'";

  const csp = [
    "default-src 'self'",
    `script-src ${scriptSrc}`,
    `style-src ${styleSrc}`,
    "font-src 'self'",
    "img-src 'self'",
    `connect-src ${connectSrc}`,
    `frame-src ${frameSrc}`,
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
  ].join('; ');

  return {
    base: '/FFVII-Ever-Crisis-Guide/',
    plugins: [
      react(),
      {
        name: 'inject-csp',
        transformIndexHtml(html) {
          return html.replace('__CSP__', () => csp);
        },
      },
    ],
    build: {
      assetsInlineLimit: 0,
      rollupOptions: {
        output: {
          manualChunks(id) {
            const normalized = id.replace(/\\/g, '/');
            if (/node_modules\/@?firebase\//.test(normalized)) {
              return 'firebase';
            }
            if (/node_modules\/(?:react|react-dom|scheduler)\//.test(normalized)) {
              return 'vendor';
            }
            return undefined;
          },
        },
      },
    },
  };
});
