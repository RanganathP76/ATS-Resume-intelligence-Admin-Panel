import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  devtools: {
    // Remove this `apply` property to enable devtools for build as well
    apply: 'serve',
  },
  plugins: [react()],
  server: {
    port: 5174,
    // While developing, /api goes to the backend, so the browser sees one address and CORS never comes up.
    proxy: { '/api': { target: 'http://localhost:5001', changeOrigin: true } },
  },
})
