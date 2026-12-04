import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    proxy: Object.fromEntries(
      ["register", "login", "profile", "logout", "dashboard", "courses", "assignments", "exams", "notes", "resources"].map(route => [
        `/${route}`,
        "http://localhost:3000"
      ])
    )
  },
})
