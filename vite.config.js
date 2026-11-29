import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

/**
 * Vite build configuration.
 *
 * Why it exists:
 * Centralizes the Vite plugins for the project. Tailwind v4 is wired
 * through its dedicated Vite plugin rather than a PostCSS config file,
 * which is the current recommended setup.
 */
export default defineConfig({
  plugins: [react(), tailwindcss()],
  build: {
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            {
              name: 'firebase-auth',
              test: /node_modules[\\/]@?firebase[\\/]auth/,
              priority: 20,
            },
            {
              name: 'firebase-firestore',
              test: /node_modules[\\/]@?firebase[\\/]firestore/,
              priority: 20,
            },
            {
              name: 'firebase-core',
              test: /node_modules[\\/]@?firebase/,
              priority: 10,
            },
          ],
        },
      },
    },
  },
})
