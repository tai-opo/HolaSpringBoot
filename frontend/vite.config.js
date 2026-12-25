import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'
import mkcert from 'vite-plugin-mkcert'

export default defineConfig({
  plugins: [react(), tailwindcss(), mkcert({
    hosts: ['localhost', '127.0.0.1', '172.16.5.185'],
  })],
  server: {
    host: true,
    port: 5173,
    strictPort: true,
    https: true,
    proxy: {
      '/api': { target: 'https://127.0.0.1:8443',
        secure: false,
        changeOrigin: true },
    },
  },
})
