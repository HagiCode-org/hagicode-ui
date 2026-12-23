import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vite'

const lib = (path: string) => fileURLToPath(new URL(`../${path}`, import.meta.url))

// The demo imports `@hagicode/ui/*` the way an app does, resolved to this repository's built package.
export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: [
      { find: /^@hagicode\/ui\/(.+\.css)$/, replacement: lib('$1') },
      { find: /^@hagicode\/ui\/(.+)$/, replacement: lib('dist/$1.js') },
    ],
  },
})
