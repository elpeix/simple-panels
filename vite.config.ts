import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react-swc'
import { resolve } from 'path'
import dts from 'vite-plugin-dts'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    dts({
      include: ['lib'],
      rollupTypes: true,
      tsconfigPath: resolve(__dirname, 'tsconfig.app.json')
    })
  ],
  build: {
    minify: true,
    lib: {
      entry: resolve(__dirname, 'lib/index.ts'),
      name: 'SimplePanels',
      formats: ['es', 'cjs'],
      fileName: (format) => (format === 'es' ? 'index.js' : 'index.cjs')
    },
    rollupOptions: {
      external: ['react', 'react-dom'],
      output: {
        globals: {
          react: 'React',
          'react-dom': 'ReactDOM'
        }
      }
    },
    sourcemap: true,
    emptyOutDir: true,
    copyPublicDir: false
  },
  esbuild: {
    drop: ['console', 'debugger']
  }
})
