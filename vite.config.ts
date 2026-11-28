import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'

export default defineConfig(({ mode }) => {
  // '.' — папка проекта; process.cwd() не используем, чтобы не тянуть Node-типы в конфиг
  const env = loadEnv(mode, '.', '')
  // Для dev-режима: адрес бэкенда из .env, иначе локальный
  const backendUrl = env.VITE_BACKEND_URL || 'http://127.0.0.1:3002'

  return {
    plugins: [react()],
    server: {
      port: 5173,
      proxy: {
        '/api': {
          target: backendUrl,
          changeOrigin: true,
          secure: false,
        },
      },
    },
  }
})