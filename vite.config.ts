import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  // 构建输出到 dist，与 OpenClaw 期望的 dist/control-ui 对应
  build: {
    outDir: 'dist',
    emptyOutDir: true,
  },
  server: {
    port: 5173,
    // 开发时代理到本地 OpenClaw Gateway
    proxy: {
      '/api': 'http://127.0.0.1:18789',
    }
  }
})
