import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import path from 'path'

export default defineConfig({
  plugins: [vue()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  server: {
    hmr: {
      overlay: true, // shows errors in the browser
    },
    watch: {
      usePolling: true, // fixes file change detection in some setups
    },
    proxy: {
      // Proxy all /api requests to your Laravel backend
      '/api': {
        target: 'http://127.0.0.1:8000', // Change if your Laravel server runs on a different host/port
        changeOrigin: true,
        secure: false,
      },
    },
  },
})
