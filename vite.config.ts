import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    host: true,
    // 使用代理转发 Dify API 请求，解决浏览器无法直连 api.dify.ai 的问题
    proxy: {
      '/dify-api': {
        target: 'https://api.dify.ai/v1',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/dify-api/, ''),
      },
    },
  },
})
