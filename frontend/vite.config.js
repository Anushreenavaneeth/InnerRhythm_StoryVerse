import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/auth':     'http://localhost:8000',
      '/analyze':  'http://localhost:8000',
      '/memory':   'http://localhost:8000',
      '/calendar': 'http://localhost:8000',
      '/mcp':      'http://localhost:8000',
    }
  }
})
