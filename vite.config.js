import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

const apiProxy = {
  // 将 /api 请求转发给本地 Django 后端，彻底避免跨域问题
  '/api': {
    target: 'http://127.0.0.1:8000',
    changeOrigin: true
  }
}

export default defineConfig({
  plugins: [vue()],
  server: {
    // 允许内网穿透（Cloudflare Tunnel / cpolar / localhost.run 等）生成的公网域名访问
    allowedHosts: true,
    proxy: apiProxy
  },
  preview: {
    // 内网穿透展示优先用 npm run preview（打包后的单文件体积极小、无 HMR 卡死，端口与 dev 保持一致）
    host: '0.0.0.0',
    port: 5173,
    allowedHosts: true,
    proxy: apiProxy
  }
})
