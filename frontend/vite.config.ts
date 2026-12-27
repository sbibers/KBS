import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import path from 'path'

// https://vite.dev/config/
export default defineConfig(({ isSsrBuild }) => ({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  server: {
    port: 5173,
  },
  build: {
    // Public files (images, videos) belong only to the client build.
    copyPublicDir: !isSsrBuild,
  },
  ssr: {
    // Bundle every dependency into dist/server so the SSR runtime image
    // needs no node_modules.
    noExternal: true,
  },
}))
