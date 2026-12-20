import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import istanbul from 'vite-plugin-istanbul'

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),

    istanbul({
      include: 'src/**/*',

      exclude: [
        'node_modules/**',
        'src/**/*.test.js',
        'src/**/*.test.jsx',
        'src/test/**',
      ],

      extension: ['.js', '.jsx'],

      // Instrumentar solo cuando activemos VITE_COVERAGE.
      requireEnv: true,
    }),
  ],
})
