export type ShipmentStatus =
  | "In transit"
  | "At berth"
  | "Customs hold"
  | "Delivered"
  | "Delayed"

export type Shipment = {
  id: string
  container: string
  vessel: string
  origin: string
  destination: string
  carrier: string
  status: ShipmentStatus
  eta: string
  weight: number
  progress: number
}

export const carriers = [
  "Maersk Line",
  "Hapag-Lloyd",
  "CMA CGM",
  "Evergreen",
  "ONE",
  "MSC",
] as const

export const ports = [
  { code: "NLRTM", name: "Rotterdam" },
  { code: "DEHAM", name: "Hamburg" },
  { code: "BEANR", name: "Antwerp" },
  { code: "SGSIN", name: "Singapore" },
  { code: "CNSHA", name: "Shanghai" },
  { code: "USLAX", name: "Los Angeles" },
] as const

export const shipments: Shipment[] = [
  { id: "SHP-4021", container: "MSKU 702 114 6", vessel: "Maersk Halifax", origin: "Shanghai", destination: "Rotterdam", carrier: "Maersk Line", status: "In transit", eta: "2026-10-24", weight: 24.6, progress: 72 },
  { id: "SHP-4022", container: "HLXU 330 912 1", vessel: "Berlin Express", origin: "Singapore", destination: "Hamburg", carrier: "Hapag-Lloyd", status: "At berth", eta: "2026-10-20", weight: 18.2, progress: 100 },
  { id: "SHP-4023", container: "CMAU 551 008 3", vessel: "CMA CGM Tage", origin: "Los Angeles", destination: "Antwerp", carrier: "CMA CGM", status: "Customs hold", eta: "2026-10-21", weight: 27.9, progress: 96 },
  { id: "SHP-4024", container: "EGHU 918 223 0", vessel: "Ever Gentle", origin: "Shanghai", destination: "Los Angeles", carrier: "Evergreen", status: "Delayed", eta: "2026-10-29", weight: 21.3, progress: 41 },
  { id: "SHP-4025", container: "ONEU 204 771 9", vessel: "ONE Harmony", origin: "Singapore", destination: "Rotterdam", carrier: "ONE", status: "In transit", eta: "2026-10-26", weight: 19.8, progress: 58 },
  { id: "SHP-4026", container: "MSCU 640 115 2", vessel: "MSC Aurora", origin: "Antwerp", destination: "Singapore", carrier: "MSC", status: "Delivered", eta: "2026-10-12", weight: 25.1, progress: 100 },
  { id: "SHP-4027", container: "MSKU 118 402 7", vessel: "Maersk Halifax", origin: "Shanghai", destination: "Rotterdam", carrier: "Maersk Line", status: "In transit", eta: "2026-10-24", weight: 22.4, progress: 72 },
  { id: "SHP-4028", container: "HLXU 772 019 5", vessel: "Seoul Express", origin: "Hamburg", destination: "Shanghai", carrier: "Hapag-Lloyd", status: "In transit", eta: "2026-11-03", weight: 16.7, progress: 23 },
  { id: "SHP-4029", container: "CMAU 093 664 8", vessel: "CMA CGM Tage", origin: "Los Angeles", destination: "Antwerp", carrier: "CMA CGM", status: "At berth", eta: "2026-10-21", weight: 28.0, progress: 100 },
  { id: "SHP-4030", container: "EGHU 455 120 4", vessel: "Ever Given", origin: "Rotterdam", destination: "Singapore", carrier: "Evergreen", status: "Delivered", eta: "2026-10-09", weight: 20.5, progress: 100 },
  { id: "SHP-4031", container: "ONEU 887 300 1", vessel: "ONE Harmony", origin: "Singapore", destination: "Rotterdam", carrier: "ONE", status: "Customs hold", eta: "2026-10-26", weight: 23.9, progress: 58 },
  { id: "SHP-4032", container: "MSCU 211 908 6", vessel: "MSC Aurora", origin: "Antwerp", destination: "Los Angeles", carrier: "MSC", status: "Delayed", eta: "2026-11-01", weight: 26.2, progress: 35 },
  { id: "SHP-4033", container: "MSKU 560 731 0", vessel: "Maersk Kinloss", origin: "Hamburg", destination: "Shanghai", carrier: "Maersk Line", status: "In transit", eta: "2026-11-05", weight: 17.3, progress: 18 },
  { id: "SHP-4034", container: "HLXU 101 556 2", vessel: "Berlin Express", origin: "Singapore", destination: "Hamburg", carrier: "Hapag-Lloyd", status: "At berth", eta: "2026-10-20", weight: 19.0, progress: 100 },
]

export const throughput = [
  { month: "May", imports: 18200, exports: 14100 },
  { month: "Jun", imports: 19400, exports: 15300 },
  { month: "Jul", imports: 21100, exports: 15900 },
  { month: "Aug", imports: 20300, exports: 16800 },
  { month: "Sep", imports: 22800, exports: 17400 },
  { month: "Oct", imports: 24100, exports: 18900 },
]

export const dwellByTerminal = [
  { terminal: "North", hours: 31 },
  { terminal: "Delta", hours: 46 },
  { terminal: "Euromax", hours: 27 },
  { terminal: "Maasvlakte", hours: 38 },
]

export const vessels = [
  { name: "Maersk Halifax", image: "/images/vessel-container.png", detail: "Berth 4 · loading 1,240 TEU", eta: "Departs 18:40" },
  { name: "Svitzer Mars", image: "/images/vessel-tug.png", detail: "Tug assist · Channel B", eta: "On task" },
  { name: "Yard Block C", image: "/images/container-yard.png", detail: "Occupancy 82% · 3,910 TEU", eta: "Rehandle at 21:00" },
]

export const berths = [
  { id: "B1", name: "Berth 1 · North", occupancy: 92 },
  { id: "B2", name: "Berth 2 · North", occupancy: 64 },
  { id: "B4", name: "Berth 4 · Delta", occupancy: 81 },
  { id: "B7", name: "Berth 7 · Euromax", occupancy: 38 },
]

export type Conversation = {
  id: string
  name: string
  role: string
  initials: string
  preview: string
  time: string
  unread: number
}

export const conversations: Conversation[] = [
  { id: "c1", name: "Ilse van Dijk", role: "Berth planner", initials: "IV", preview: "Halifax will need Berth 4 until 18:40", time: "09:42", unread: 2 },
  { id: "c2", name: "Customs desk", role: "Team · 4 members", initials: "CD", preview: "ONEU 887 300 1 flagged for inspection", time: "09:15", unread: 1 },
  { id: "c3", name: "Rafael Ortega", role: "CMA CGM agent", initials: "RO", preview: "Manifest attached for the Tage", time: "Yesterday", unread: 0 },
  { id: "c4", name: "Night shift", role: "Team · 11 members", initials: "NS", preview: "Crane 7 back in service", time: "Mon", unread: 0 },
]

export type ChatMessage = {
  id: string
  author: "me" | "them" | "system"
  name?: string
  text: string
  time: string
  attachment?: { name: string; meta: string }
}

export const initialMessages: ChatMessage[] = [
  { id: "m0", author: "system", text: "Yesterday", time: "" },
  { id: "m1", author: "them", name: "Ilse van Dijk", text: "Morning! Pilot boarding for the Halifax moved up to 06:10.", time: "06:02" },
  { id: "m2", author: "me", text: "Thanks. Do we still have the gang for Berth 4 at 07:00?", time: "06:05" },
  { id: "m3", author: "them", name: "Ilse van Dijk", text: "Yes, two gangs confirmed. Sharing the stowage plan now.", time: "06:07", attachment: { name: "halifax-stowage-v3.pdf", meta: "PDF · 2.4 MB" } },
  { id: "m4", author: "system", text: "Today", time: "" },
  { id: "m5", author: "them", name: "Ilse van Dijk", text: "Halifax will need Berth 4 until 18:40. Can we push the Tage to Berth 7?", time: "09:42" },
]

export const bookings = [
  { day: 20, vessel: "Berlin Express", berth: "Berth 2", window: "06:00 – 14:00", status: "Confirmed" },
  { day: 20, vessel: "Maersk Halifax", berth: "Berth 4", window: "07:00 – 18:40", status: "Working" },
  { day: 21, vessel: "CMA CGM Tage", berth: "Berth 7", window: "08:00 – 20:00", status: "Tentative" },
  { day: 24, vessel: "ONE Harmony", berth: "Berth 1", window: "04:00 – 16:00", status: "Confirmed" },
  { day: 26, vessel: "Seoul Express", berth: "Berth 2", window: "12:00 – 23:00", status: "Tentative" },
]

export type ComponentUsage = { name: string; route: string; page: string; usage: string }

export const componentIndex: ComponentUsage[] = [
  { name: "Accordion", route: "/schedule", page: "Schedule", usage: "Daily berth agenda" },
  { name: "Alert", route: "/", page: "Overview", usage: "Weather advisory with action" },
  { name: "Alert Dialog", route: "/shipments", page: "Shipments", usage: "Confirm shipment cancellation" },
  { name: "Aspect Ratio", route: "/", page: "Overview", usage: "Vessel carousel frames" },
  { name: "Attachment", route: "/messages", page: "Messages", usage: "Shared stowage plans" },
  { name: "Avatar", route: "/messages", page: "Messages", usage: "People, groups and badges" },
  { name: "Badge", route: "/shipments", page: "Shipments", usage: "Shipment status" },
  { name: "Breadcrumb", route: "/", page: "Shell", usage: "Header location trail" },
  { name: "Bubble", route: "/messages", page: "Messages", usage: "Chat message surfaces" },
  { name: "Button", route: "/", page: "Everywhere", usage: "Actions in every variant" },
  { name: "Button Group", route: "/shipments", page: "Shipments", usage: "Export / import toolbar" },
  { name: "Calendar", route: "/schedule", page: "Schedule", usage: "Berth booking calendar" },
  { name: "Card", route: "/", page: "Overview", usage: "KPI and chart panels" },
  { name: "Carousel", route: "/", page: "Overview", usage: "Live vessel cams" },
  { name: "Chart", route: "/", page: "Overview", usage: "Throughput and dwell charts" },
  { name: "Checkbox", route: "/shipments", page: "Shipments", usage: "Row selection" },
  { name: "Code Block", route: "/settings", page: "Settings", usage: "Webhook payload preview" },
  { name: "Collapsible", route: "/", page: "Shell", usage: "Ports group in sidebar" },
  { name: "Combobox", route: "/shipments", page: "Shipments", usage: "Multi-carrier filter" },
  { name: "Command", route: "/", page: "Shell", usage: "Command palette (Cmd+K)" },
  { name: "Context Menu", route: "/shipments", page: "Shipments", usage: "Right-click a table row" },
  { name: "Dialog", route: "/shipments", page: "Shipments", usage: "New shipment form" },
  { name: "Direction", route: "/", page: "Shell", usage: "LTR / RTL switch in user menu" },
  { name: "Drawer", route: "/schedule", page: "Schedule", usage: "Book a berth window" },
  { name: "Dropdown Menu", route: "/", page: "Shell", usage: "User menu and row actions" },
  { name: "Empty", route: "/shipments", page: "Shipments", usage: "No results state" },
  { name: "Field", route: "/settings", page: "Settings", usage: "Every form layout" },
  { name: "Hover Card", route: "/", page: "Overview", usage: "Vessel master profile" },
  { name: "Input", route: "/settings", page: "Settings", usage: "Profile fields" },
  { name: "Input Group", route: "/shipments", page: "Shipments", usage: "Search and chat composer" },
  { name: "Input OTP", route: "/settings", page: "Settings", usage: "Two-factor setup" },
  { name: "Item", route: "/", page: "Overview", usage: "Activity feed rows" },
  { name: "Kbd", route: "/", page: "Shell", usage: "Keyboard shortcuts" },
  { name: "Label", route: "/schedule", page: "Schedule", usage: "Standalone switch label" },
  { name: "Marker", route: "/messages", page: "Messages", usage: "Date dividers" },
  { name: "Menubar", route: "/shipments", page: "Shipments", usage: "File / View / Help menus" },
  { name: "Message", route: "/messages", page: "Messages", usage: "Chat rows" },
  { name: "Message Scroller", route: "/messages", page: "Messages", usage: "Auto-scrolling thread" },
  { name: "Native Select", route: "/shipments", page: "Shipments", usage: "Rows per page" },
  { name: "Navigation Menu", route: "/", page: "Shell", usage: "Resources menu in header" },
  { name: "Pagination", route: "/shipments", page: "Shipments", usage: "Table pages" },
  { name: "Popover", route: "/", page: "Shell", usage: "Notifications and date picker" },
  { name: "Progress", route: "/", page: "Overview", usage: "Berth occupancy" },
  { name: "Questionnaire", route: "/settings", page: "Settings", usage: "Onboarding survey" },
  { name: "Radio Group", route: "/settings", page: "Settings", usage: "Digest frequency" },
  { name: "Resizable", route: "/messages", page: "Messages", usage: "Inbox / thread split" },
  { name: "Scroll Area", route: "/", page: "Overview", usage: "Activity feed" },
  { name: "Select", route: "/", page: "Overview", usage: "Terminal picker" },
  { name: "Separator", route: "/", page: "Everywhere", usage: "Section dividers" },
  { name: "Sheet", route: "/shipments", page: "Shipments", usage: "Shipment details panel" },
  { name: "Sidebar", route: "/", page: "Shell", usage: "Primary navigation" },
  { name: "Skeleton", route: "/", page: "Overview", usage: "Loading camera feed" },
  { name: "Slider", route: "/schedule", page: "Schedule", usage: "Berth window length" },
  { name: "Spinner", route: "/settings", page: "Settings", usage: "Saving state on buttons" },
  { name: "Switch", route: "/settings", page: "Settings", usage: "Notification toggles" },
  { name: "Table", route: "/shipments", page: "Shipments", usage: "Shipment register" },
  { name: "Tabs", route: "/settings", page: "Settings", usage: "Settings sections" },
  { name: "Textarea", route: "/schedule", page: "Schedule", usage: "Booking notes" },
  { name: "Toast", route: "/settings", page: "Everywhere", usage: "Action feedback" },
  { name: "Toggle", route: "/", page: "Shell", usage: "Dark mode switch" },
  { name: "Toggle Group", route: "/", page: "Overview", usage: "Chart metric switch" },
  { name: "Tooltip", route: "/", page: "Shell", usage: "Collapsed sidebar labels" },
  { name: "Trace", route: "/", page: "Overview", usage: "Customs agent run log" },
]
