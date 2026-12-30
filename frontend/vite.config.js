import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  const backend = env.VITE_DEV_PROXY_TARGET || env.VITE_BACKEND_URL
  if (mode === 'development' && !backend) {
    throw new Error('Set VITE_BACKEND_URL or VITE_DEV_PROXY_TARGET to your backend origin.')
  }

  const server = backend
    ? {
        proxy: {
          '/api': {
            target: backend,
            changeOrigin: true,
          },
      }
    }
    : undefined

  return {
    plugins: [react()],
    ...(server ? { server } : {}),
  }
})
