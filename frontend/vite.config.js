import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  // Same-origin /api in dev so the httpOnly SameSite=Strict session cookie just works
  server: { proxy: { '/api': 'http://localhost:5000' } },
})
