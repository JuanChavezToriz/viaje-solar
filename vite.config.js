import { defineConfig } from 'vite';
import { fileURLToPath } from 'node:url';
import { readFileSync } from 'node:fs';

const homepage = fileURLToPath(new URL('./index.html', import.meta.url));
const orbitaTemplate = new URL('./orbita/src/page.html', import.meta.url);
const licenseFolder = new URL('./orbita/licencias/', import.meta.url);

// Use Three's published source entry. Some managed Windows installations
// quarantine its generated ESM bundle while leaving the source modules intact.
export default defineConfig({
  base: process.env.VITE_BASE_PATH || '/',
  plugins: [{
    name: 'orbita-homepage',
    transformIndexHtml: {
      order: 'pre',
      handler(html, { filename }) {
        if (filename !== homepage) return html;
        const notices = ['Three.txt', 'Manrope.txt', 'Cormorant.txt']
          .map(name => readFileSync(new URL(name, licenseFolder), 'utf8'));
        return readFileSync(orbitaTemplate, 'utf8')
          .replace('<style>/* CSS */</style>', '<link rel="stylesheet" href="/orbita/src/style.css">')
          .replace('<script>/* JS */</script>', '<script type="module" src="/orbita/src/web.js"></script>')
          .replace('<!-- LICENSES -->', () => '<!--\n' + notices.join('\n') + '\n-->');
      }
    }
  }],
  build: {
    rollupOptions: {
      input: {
        home: homepage,
        atlas: fileURLToPath(new URL('./atlas/index.html', import.meta.url)),
        orbital: fileURLToPath(new URL('./automovil/index.html', import.meta.url))
      }
    }
  },
  optimizeDeps: { noDiscovery: true, include: [] },
  resolve: {
    alias: [{
      find: /^three$/,
      replacement: fileURLToPath(new URL('./node_modules/three/src/Three.js', import.meta.url))
    }]
  }
});
