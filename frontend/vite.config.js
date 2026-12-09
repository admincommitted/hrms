import path from 'node:path'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// HRMS frontend — talks only to the HRMS backend (hrms/backend, port 5100).
// HRMS_API=http://127.0.0.1:5198 points the dev proxy at another backend (e.g. a demo one) without editing this file.
const API = process.env.HRMS_API || 'http://localhost:5100'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: { '@': path.resolve(import.meta.dirname, 'src') },
  },
  build: {
    // `npm run build` puts the UI inside hrms/backend so it is served at http://<server>:5100
    outDir: '../backend/public',
    emptyOutDir: true,
  },
  server: {
    port: 5174,
    strictPort: true,
    proxy: {
      '/api':     { target: API, changeOrigin: true },
      '/uploads': { target: API, changeOrigin: true },
    },
  },
})
