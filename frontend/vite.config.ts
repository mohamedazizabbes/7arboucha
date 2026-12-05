import { copyFileSync } from 'node:fs'
import { networkInterfaces } from 'node:os'
import type { Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'

function lanHost() {
  const interfaces = Object.entries(networkInterfaces())
  const addresses = (items: (typeof interfaces)[number][1]) =>
    (items ?? [])
    .filter((item) => !item.internal && item.family === 'IPv4')
    .map((item) => item.address)
  const wifi = interfaces.find(([name]) => /wi-?fi|wlan|wireless/i.test(name))
  const physical = interfaces
    .filter(([name]) => !/virtual|vmware|loopback|vethernet|bluetooth/i.test(name))
    .flatMap(([, items]) => addresses(items))
  const all = interfaces.flatMap(([, items]) => addresses(items))
  return (
    (wifi && addresses(wifi[1])[0]) ??
    physical[0] ??
    all.find((address) => address.startsWith('192.168.')) ??
    all.find((address) => address.startsWith('10.')) ??
    all.find((address) => {
      const octets = address.split('.').map(Number)
      return octets[0] === 172 && octets[1] >= 16 && octets[1] <= 31
    }) ??
    all[0] ??
    ''
  )
}

/** Ships the pitch deck and its PDF with the app: harboucha.vercel.app/pitch.html and /harboucha-pitch.pdf. */
function pitch(): Plugin {
  return {
    name: 'harboucha-pitch',
    apply: 'build',
    writeBundle(opts) {
      for (const f of ['pitch.html', 'harboucha-pitch.pdf']) copyFileSync(new URL(`../docs/${f}`, import.meta.url), `${opts.dir}/${f}`)
    },
  }
}

export default defineConfig(({ command }) => ({
  define: {
    'import.meta.env.VITE_LAN_HOST': JSON.stringify(command === 'serve' ? lanHost() : ''),
  },
  plugins: [react(), tailwindcss(), pitch()],
  server: {
    // Tunisian speech to text runs locally (asr/server.py); audio never leaves the machine.
    // The paper-record OCR runs locally too (ocr/server.py).
    proxy: {
      '/asr': { target: 'http://127.0.0.1:8001', rewrite: (p) => p.replace(/^\/asr/, '') },
      '/ocr': { target: 'http://127.0.0.1:8002', rewrite: (p) => p.replace(/^\/ocr/, ''), timeout: 300000, proxyTimeout: 300000 },
    },
  },
}))
