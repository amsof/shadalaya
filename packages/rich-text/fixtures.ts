import { readFileSync, readdirSync } from "node:fs"
import type { RichText } from "./src/index.js"

const dir = new URL("./fixtures/v1/", import.meta.url)

/** Every sample document, by file name. */
export const fixtures: [string, RichText][] = readdirSync(dir)
  .sort()
  .map((file) => [file, JSON.parse(readFileSync(new URL(file, dir), "utf8"))])
