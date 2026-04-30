import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://isa-bac.pages.dev',
  trailingSlash: 'never',
  build: {
    format: 'directory',
  },
});
