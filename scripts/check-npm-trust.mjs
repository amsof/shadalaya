// Runs in the publish job. Asks npm whether it trusts this workflow for every
// public package, so a missing trusted publisher fails with a clear message
// instead of the ENEEDAUTH that `npm publish` reports. Publishes nothing.
import { readFileSync, readdirSync } from "node:fs"

const { ACTIONS_ID_TOKEN_REQUEST_URL: url, ACTIONS_ID_TOKEN_REQUEST_TOKEN: bearer } = process.env
if (!url || !bearer) {
  console.error("No GitHub OIDC token. Run this in a job with `id-token: write`.")
  process.exit(1)
}

const packages = new URL("../packages/", import.meta.url)
const names = readdirSync(packages)
  .map((dir) => JSON.parse(readFileSync(new URL(`${dir}/package.json`, packages), "utf8")))
  .filter((pkg) => !pkg.private)
  .map((pkg) => pkg.name)

async function idToken() {
  const res = await fetch(`${url}&audience=npm:registry.npmjs.org`, {
    headers: { Authorization: `Bearer ${bearer}` },
  })
  if (!res.ok) throw new Error(`GitHub OIDC request failed: HTTP ${res.status}`)
  return (await res.json()).value
}

let failed = false
for (const name of names) {
  const res = await fetch(
    `https://registry.npmjs.org/-/npm/v1/oidc/token/exchange/package/${encodeURIComponent(name)}`,
    { method: "POST", headers: { Authorization: `Bearer ${await idToken()}` } },
  )
  console.log(`${res.ok ? "ok" : "FAIL"}: ${name} (HTTP ${res.status})`)
  failed ||= !res.ok
}

if (failed) {
  console.error("npm does not trust this workflow yet. Run scripts/trust-github-publisher.sh in a terminal.")
  process.exit(1)
}
