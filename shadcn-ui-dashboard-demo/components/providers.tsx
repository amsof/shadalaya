"use client"

import * as React from "react"

import { DirectionProvider } from "@/components/ui/direction"
import { Toaster } from "@/components/ui/toast"
import { TooltipProvider } from "@/components/ui/tooltip"

type Direction = "ltr" | "rtl"

type AppPreferences = {
  direction: Direction
  setDirection: (direction: Direction) => void
  dark: boolean
  setDark: (dark: boolean) => void
}

const AppPreferencesContext = React.createContext<AppPreferences | null>(null)

export function useAppPreferences() {
  const context = React.useContext(AppPreferencesContext)
  if (!context) {
    throw new Error("useAppPreferences must be used within Providers")
  }
  return context
}

export function Providers({ children }: { children: React.ReactNode }) {
  const [direction, setDirectionState] = React.useState<Direction>("ltr")
  const [dark, setDarkState] = React.useState(false)

  const setDirection = React.useCallback((next: Direction) => {
    document.documentElement.dir = next
    setDirectionState(next)
  }, [])

  const setDark = React.useCallback((next: boolean) => {
    document.documentElement.classList.toggle("dark", next)
    setDarkState(next)
  }, [])

  const value = React.useMemo(
    () => ({ direction, setDirection, dark, setDark }),
    [direction, setDirection, dark, setDark]
  )

  return (
    <AppPreferencesContext.Provider value={value}>
      <DirectionProvider direction={direction}>
        <TooltipProvider>
          <Toaster>{children}</Toaster>
        </TooltipProvider>
      </DirectionProvider>
    </AppPreferencesContext.Provider>
  )
}
