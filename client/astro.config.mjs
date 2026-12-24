import { defineConfig } from 'astro/config'

export default defineConfig({
  site: 'https://djjw26.github.io',
  base: '/portfolio',
  trailingSlash: 'always',
  output: 'static',
  // Astro 7 strips spaces around inline elements by default. Keep them.
  compressHTML: true,
})
