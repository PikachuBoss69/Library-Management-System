import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), 'VITE_')
  const backend = env.VITE_API_URL || 'http://localhost:3000'

  return {
    plugins: [react(), tailwindcss()],
    // Vercel proxies /api to Render on the site origin, including session cookies.
    define: process.env.VERCEL ? { 'import.meta.env.VITE_API_URL': JSON.stringify('') } : {},
    server: {
      proxy: {
        '/api': {
          target: new URL(backend, 'http://localhost:3000').origin,
          changeOrigin: true,
        },
      },
    },
  }
})
