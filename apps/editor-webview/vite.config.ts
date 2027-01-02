import tailwindcss from "@tailwindcss/vite"
import react from "@vitejs/plugin-react"
import { defineConfig, type Plugin } from "vite"

/** The page loads nothing but images, so a saved document cannot make it call anywhere else. */
const policy =
  "default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src https: http: data: blob: file: content:"

/** Puts the script and the styles into the page, so that an app ships and opens one file. */
function singleFile(): Plugin {
  return {
    name: "single-file",
    enforce: "post",
    generateBundle(_, bundle) {
      const page = bundle["index.html"]
      if (page?.type !== "asset") throw new Error("There is no page to put the script into.")
      let html = String(page.source)
      html = html.replace("<head>", () => `<head>\n    <meta http-equiv="Content-Security-Policy" content="${policy}" />`)
      for (const [name, file] of Object.entries(bundle)) {
        if (file === page) continue
        const tag = new RegExp(`<(script|link)[^>]*(src|href)="[^"]*${name}"[^>]*>(</script>)?`)
        if (!tag.test(html)) throw new Error(`The page does not use ${name}, so it cannot be put into it.`)
        html = html.replace(tag, () =>
          file.type === "chunk"
            ? `<script type="module">${file.code.replaceAll("</script", "<\\/script")}</script>`
            : `<style>${file.source}</style>`,
        )
        delete bundle[name]
      }
      page.source = html
      page.fileName = "editor.html"
    },
  }
}

export default defineConfig({
  plugins: [react(), tailwindcss(), singleFile()],
  build: { assetsInlineLimit: Number.MAX_SAFE_INTEGER, modulePreload: false },
})
