import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src')
    }
  },
  build: {
    outDir: 'dist-widget',
    emptyOutDir: true,
    cssCodeSplit: false,
    sourcemap: true,
    lib: {
      entry: path.resolve(__dirname, 'src/widget/beatstore-menu-widget.tsx'),
      name: 'BeatstoreMenuWidget',
      formats: ['iife'],
      fileName: () => 'beatstore-menu-widget.js'
    },
    rollupOptions: {
      output: {
        inlineDynamicImports: true,
        assetFileNames: assetInfo => {
          const name = assetInfo.name ?? ''
          if (name.endsWith('.css')) return 'beatstore-menu-widget.css'
          return name
        }
      }
    }
  }
})

