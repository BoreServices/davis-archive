import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  // Same-origin proxy target used by the dev/preview servers. The Rust API
  // (expel-api) does not send CORS headers, so /expel-api is proxied to it
  // instead of calling it cross-origin from the browser.
  const proxyTarget = env.EXPEL_API_PROXY_TARGET || 'http://127.0.0.1:8000'
  const proxy = {
    '/expel-api': {
      target: proxyTarget,
      changeOrigin: true,
      rewrite: (path) => path.replace(/^\/expel-api/, ''),
    },
  }

  return {
    plugins: [react()],
    server: { proxy },
    preview: { proxy },
  }
})
