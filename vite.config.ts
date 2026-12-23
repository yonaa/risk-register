import { fileURLToPath, URL } from 'node:url'
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { viteSingleFile } from 'vite-plugin-singlefile'

// `--mode single` inlines everything into dist-single/index.html.
export default defineConfig(({ mode }) => ({
  base: './',   // relative paths so the build works on GitHub Pages under /risk-management/
  resolve: { alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) } },
  plugins: mode === 'single' ? [vue(), viteSingleFile()] : [vue()],
  build: mode === 'single' ? { outDir: 'dist-single' } : { outDir: 'dist/demo' },
}))
