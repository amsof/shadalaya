import { useState } from "react"
import { Button, Separator, type ThemeMode } from "@shadalaya/react"

const variants = [
  "primary",
  "neutral",
  "positive",
  "caution",
  "critical",
  "outline",
  "ghost",
] as const

export function App() {
  const [mode, setMode] = useState<ThemeMode>("light")

  return (
    <div className={mode === "dark" ? "dark" : undefined}>
      <main className="min-h-screen bg-background text-foreground">
        <div className="mx-auto flex max-w-3xl flex-col gap-8 px-6 py-10">
          <header className="flex items-start justify-between gap-4">
            <div>
              <p className="text-sm font-semibold tracking-wide text-main uppercase">
                Shadalaya
              </p>
              <h1 className="mt-1 text-2xl font-semibold">Theme check</h1>
              <p className="mt-2 max-w-prose text-sm text-muted-foreground">
                Tokens are the Atalaya light and dark palettes. The button is a
                shadcn-style component, not an Atalaya port.
              </p>
            </div>
            <Button
              variant="outline"
              onClick={() => setMode(mode === "light" ? "dark" : "light")}
            >
              {mode === "light" ? "Dark" : "Light"}
            </Button>
          </header>

          <section className="rounded-lg border border-border bg-card p-5">
            <h2 className="mb-4 text-sm font-semibold text-muted-foreground">
              Buttons
            </h2>
            <div className="flex flex-wrap gap-2">
              {variants.map((variant) => (
                <Button key={variant} variant={variant}>
                  {variant}
                </Button>
              ))}
              <Button disabled>disabled</Button>
            </div>
          </section>

          <section className="rounded-lg border border-border bg-card p-5">
            <h2 className="mb-4 text-sm font-semibold text-muted-foreground">
              Separator
            </h2>
            <p className="text-sm">Above</p>
            <Separator className="my-3" />
            <p className="text-sm">Below</p>
          </section>

          <section className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {(
              [
                ["main", "bg-main"],
                ["positive", "bg-positive"],
                ["caution", "bg-caution"],
                ["critical", "bg-critical"],
                ["info", "bg-info"],
                ["neutral", "bg-neutral"],
                ["surface", "bg-surface"],
                ["border", "bg-border"],
              ] as const
            ).map(([name, swatch]) => (
              <div
                key={name}
                className="overflow-hidden rounded-md border border-border"
              >
                <div className={`h-12 ${swatch}`} />
                <p className="px-2 py-1.5 text-xs text-muted-foreground">
                  {name}
                </p>
              </div>
            ))}
          </section>
        </div>
      </main>
    </div>
  )
}
