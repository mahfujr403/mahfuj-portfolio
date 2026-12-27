import { defineConfig } from 'vite'
import path from 'path'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { visualizer } from 'rollup-plugin-visualizer'
import compression from 'vite-plugin-compression'
import pageHtml from './scripts/page-html.mjs'

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    // Pre-compress assets with brotli so Vercel can serve them directly.
    compression({ algorithm: 'brotliCompress', ext: '.br' }),
    // One HTML file per page, for link previews and search engines.
    pageHtml(),
    // ANALYZE=1 npm run build writes stats.html, which shows what makes the bundle big.
    process.env.ANALYZE && visualizer({ filename: 'stats.html', gzipSize: true, brotliSize: true }),
  ],
  resolve: {
    alias: {
      // Alias @ to the src directory
      '@': path.resolve(__dirname, './src'),
    },
  },

  build: {
    target: 'es2020',
    cssCodeSplit: true,
    rollupOptions: {
      output: {
        manualChunks: {
          vendor: ['react', 'react-dom', 'react-router'],
        },
      },
    },
  },

  server: {
    proxy: {
      '/api': {
        target: 'https://mahfuj-portfolio.onrender.com',
        changeOrigin: true,
      },
    },
  },

  // File types to support raw imports. Never add .css, .tsx, or .ts files to this.
  assetsInclude: ['**/*.svg', '**/*.csv'],
})
