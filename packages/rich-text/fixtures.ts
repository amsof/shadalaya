import { readFileSync, readdirSync } from "node:fs"
import { join } from "node:path"
import type { RichText } from "./src/index.js"

const dir = join(import.meta.dirname, "fixtures/v1")

/** Every sample document, by file name. */
export const fixtures: [string, RichText][] = readdirSync(dir)
  .sort()
  .map((file) => [file, JSON.parse(readFileSync(join(dir, file), "utf8"))])
