import { readFileSync } from 'node:fs'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Single source of truth for the app version is justbudget-addon/config.yaml.
// In the Docker build that file is not in the frontend stage, so the version
// is passed in through the APP_VERSION build arg instead.
function readAppVersion(): string {
  if (process.env.APP_VERSION) return process.env.APP_VERSION
  try {
    const yaml = readFileSync(new URL('../justbudget-addon/config.yaml', import.meta.url), 'utf-8')
    return /^version:\s*"?([^"\r\n]+)"?/m.exec(yaml)?.[1] ?? 'dev'
  } catch {
    return 'dev'
  }
}

export default defineConfig({
  plugins: [react()],
  base: './',
  define: {
    __APP_VERSION__: JSON.stringify(readAppVersion()),
  },
  server: {
    port: 5173,
    proxy: { '/api': 'http://localhost:3000' },
  },
})
