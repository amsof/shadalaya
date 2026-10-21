import tailwindcss from "@tailwindcss/vite"
import react from "@vitejs/plugin-react"
import { defineConfig } from "vite"

function alias(relativePath: string) {
  return new URL(relativePath, import.meta.url).pathname
}

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      "#components": alias("./src/components"),
      "#lib": alias("./src/lib"),
    },
  },
})
