import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  // 這裡的 '/shrine-wheel/' 必須跟您之後在 GitHub 建立的「儲存庫名稱」一模一樣
  // 如果您 GitHub 專案取別的名字，這裡也要記得改
  base: '/shrine-wheel/',
})