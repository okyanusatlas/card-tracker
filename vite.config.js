import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// During `vite build` we deploy under https://okyanusatlas.github.io/card-tracker/
// so assets must be referenced with the /card-tracker/ prefix.
// In dev (`vite` / `vite preview`) keep the root base.
export default defineConfig(({ command }) => ({
  plugins: [react()],
  base: command === 'build' ? '/card-tracker/' : '/',
  server: {
    port: 3000,
    open: true,
  },
}))
