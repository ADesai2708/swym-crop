import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
// base is set to '/swym/' — update this to match your GitHub repository name.
export default defineConfig({
  plugins: [react()],
  base: '/swym/',
})
