import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// HRMS frontend — talks only to the HRMS backend (hrms-backend, port 5100).
export default defineConfig({
  plugins: [react()],
  build: {
    // `npm run build` puts the UI inside hrms-backend so it is served at http://<server>:5100
    outDir: '../hrms-backend/public',
    emptyOutDir: true,
  },
  server: {
    port: 5174,
    strictPort: true,
    proxy: {
      '/api':     { target: 'http://localhost:5100', changeOrigin: true },
      '/uploads': { target: 'http://localhost:5100', changeOrigin: true },
    },
  },
})
