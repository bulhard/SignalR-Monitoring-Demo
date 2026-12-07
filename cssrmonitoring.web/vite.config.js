import { defineConfig, loadEnv } from 'vite'
import plugin from '@vitejs/plugin-react'

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, '.', 'VITE_')

  return {
    plugins: [plugin()],
    server: {
      port: 62692,
      proxy: {
        '/api': {
          target: env.VITE_API_PROXY_TARGET || 'https://localhost:7050',
          changeOrigin: true,
          secure: false,
        },
      },
    },
  }
})
