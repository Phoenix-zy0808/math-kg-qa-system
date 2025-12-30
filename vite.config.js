import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

export default defineConfig({
  plugins: [vue()],
  server: {
    port: 5173,
    proxy: {
      // 前端请求 /api 会转发到后端
      '/api': {
        target: 'http://19cfc9b6.r26.cpolar.top',
        changeOrigin: true
      }
    }
  }
})