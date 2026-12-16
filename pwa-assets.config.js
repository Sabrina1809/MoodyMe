// Erzeugt beim Build alle App-Icons (Homescreen, Favicon, Apple) aus public/icon.svg.
import { defineConfig, minimal2023Preset } from '@vite-pwa/assets-generator/config';

export default defineConfig({
  headLinkOptions: { preset: '2023' },
  preset: {
    ...minimal2023Preset,
    maskable: { ...minimal2023Preset.maskable, padding: 0.1, resizeOptions: { background: '#ffcc00' } },
    apple: { ...minimal2023Preset.apple, padding: 0.1, resizeOptions: { background: '#ffcc00' } },
  },
  images: ['public/icon.svg'],
});
