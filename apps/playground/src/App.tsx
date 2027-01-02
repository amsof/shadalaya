import { BrowserRouter, Route, Routes } from "react-router-dom"
import { AppShell } from "#components/app-shell"
import { Providers } from "#components/providers"
import { ComponentsPage } from "./routes/components"
import { EditorsPage } from "./routes/editors"
import { MessagesPage } from "./routes/messages"
import { OverviewPage } from "./routes/overview"
import { SchedulePage } from "./routes/schedule"
import { SettingsPage } from "./routes/settings"
import { ShipmentsPage } from "./routes/shipments"

export function App() {
  return (
    <BrowserRouter>
      <Providers>
        <AppShell>
          <Routes>
            <Route path="/" element={<OverviewPage />} />
            <Route path="/shipments" element={<ShipmentsPage />} />
            <Route path="/messages" element={<MessagesPage />} />
            <Route path="/schedule" element={<SchedulePage />} />
            <Route path="/settings" element={<SettingsPage />} />
            <Route path="/editors" element={<EditorsPage />} />
            <Route path="/components" element={<ComponentsPage />} />
          </Routes>
        </AppShell>
      </Providers>
    </BrowserRouter>
  )
}
