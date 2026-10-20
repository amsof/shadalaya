export const themeModes = ["light", "dark"] as const

export type ThemeMode = (typeof themeModes)[number]

export function isThemeMode(value: string): value is ThemeMode {
  return themeModes.some((mode) => mode === value)
}
