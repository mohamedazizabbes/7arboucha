import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    // Tunisian speech to text runs locally (asr/server.py); audio never leaves the machine.
    proxy: { '/asr': { target: 'http://127.0.0.1:8001', rewrite: (p) => p.replace(/^\/asr/, '') } },
  },
})
