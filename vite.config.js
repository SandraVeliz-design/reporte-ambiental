import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// base './' permite publicar la carpeta dist en cualquier dirección, incluso GitHub Pages.
export default defineConfig({
  base: './',
  plugins: [react()],
  build: { chunkSizeWarningLimit: 1600 },
})
