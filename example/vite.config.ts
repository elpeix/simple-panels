import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react-swc'

export default defineConfig({
  plugins: [react()]
  // Verify that the example app can resolve the library correctly if needed
})
