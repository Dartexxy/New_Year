import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'

// https://vite.dev/config/
export default defineConfig(({ mode }) => ({
  base: process.env.BASE_URL || '/',
  plugins: [react()],
  test: mode === 'test' ? { environment: 'jsdom', setupFiles: './src/testSetup.ts' } : undefined,
}))
