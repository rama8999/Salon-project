import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Port 5173 is fixed because the Flask backend allows exactly this origin (CORS + session cookie).
export default defineConfig({
  plugins: [react()],
  server: { port: 5173, strictPort: true },
})
