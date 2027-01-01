export const currentVersion = 1

type Saved = Record<string, unknown>

/**
 * Converts a field saved by version `n` to version `n + 1`. Empty until there is
 * a version 2. Only a change that older clients would misread needs one: new
 * nodes, marks and attributes do not.
 */
const upgrades: Readonly<Record<number, (saved: Saved) => Saved>> = {}

/** Brings an older field to the current version. Returns a newer one unchanged. */
export function upgradeRichText(saved: Saved): Saved {
  let current = saved
  while (typeof current.v === "number") {
    const upgrade = upgrades[current.v]
    if (!upgrade) break
    current = upgrade(current)
  }
  return current
}
