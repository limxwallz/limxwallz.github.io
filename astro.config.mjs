import { defineConfig } from 'astro/config';

export default defineConfig({
  // Cuando haya dominio propio, agregar acá: site: 'https://...'
  devToolbar: { enabled: false },
  build: { inlineStylesheets: 'always' },
});
