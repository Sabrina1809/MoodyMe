import { svelte } from '@sveltejs/vite-plugin-svelte';
import { defineConfig } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';

// https://vite.dev/config/
export default defineConfig(({ command, isPreview }) => ({
  // GitHub Pages veröffentlicht unter https://sabrina1809.github.io/MoodyMe/
  // Build und "npm run preview" nutzen diesen Unterpfad, "npm run dev" läuft weiter unter "/".
  base: command === 'build' || isPreview ? '/MoodyMe/' : '/',
  plugins: [
    svelte(),
    // Macht die App installierbar ("Zum Home-Bildschirm") und offline nutzbar.
    VitePWA({
      registerType: 'autoUpdate',
      pwaAssets: { config: true },
      manifest: {
        name: 'Moody Me',
        short_name: 'Moody Me',
        description: 'Dein täglicher Glücksmoment: Mach deine Blume oder dein Monster glücklich.',
        lang: 'de',
        display: 'standalone',
        orientation: 'portrait',
        background_color: '#ffcc00',
        theme_color: '#ffcc00',
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,png,ico,woff2}'],
      },
    }),
  ],
  test: {
    include: ['src/**/*.test.js'],
  },
}));
