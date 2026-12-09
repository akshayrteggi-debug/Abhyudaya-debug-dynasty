import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

function injectViteEntryPlugin() {
  return {
    name: 'inject-vite-entry',
    transformIndexHtml: {
      order: 'pre',
      handler(html) {
        return html.replace(
          '<!-- VITE_ENTRY -->',
          '<script type="module" src="/src/main.jsx"></script>'
        );
      },
    },
  };
}

export default defineConfig({
  plugins: [react(), injectViteEntryPlugin()],
  server: {
    port: 5173,
    open: true,
  },
});
