import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// This configuration file tells Vite how to handle your React components
export default defineConfig({
  plugins: [react()],
})