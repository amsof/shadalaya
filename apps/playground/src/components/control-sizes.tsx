import { SearchIcon } from "lucide-react"

import {
  Button,
  Combobox,
  ComboboxChip,
  ComboboxChips,
  ComboboxChipsInput,
  ComboboxInput,
  Input,
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
  NativeSelect,
  NativeSelectOption,
  Select,
  SelectTrigger,
  SelectValue,
  Tabs,
  TabsList,
  TabsTrigger,
  Toggle,
  ToggleGroup,
  ToggleGroupItem,
} from "@shadalaya/react"

const sizes = [
  { size: "default", label: "default, 32px" },
  { size: "touch", label: "touch, 44px" },
] as const

function Row({ size }: { size: "default" | "touch" }) {
  return (
    <div data-row={size} className="flex items-start gap-2">
      <Button size={size}>Button</Button>
      <Button size={size} variant="outline">
        Outline
      </Button>
      <Input size={size} aria-label="Input" placeholder="Input" className="w-28 shrink-0" />
      <InputGroup size={size} className="w-32 shrink-0">
        <InputGroupAddon>
          <SearchIcon />
        </InputGroupAddon>
        <InputGroupInput aria-label="Input group" placeholder="Group" />
      </InputGroup>
      <Combobox items={["Welder", "Rigger"]}>
        <ComboboxInput size={size} aria-label="Combobox" placeholder="Combobox" className="w-36 shrink-0" />
      </Combobox>
      <Combobox multiple items={["Welder", "Rigger"]} defaultValue={["Welder"]}>
        <ComboboxChips size={size} className="w-48 shrink-0">
          <ComboboxChip>Welder</ComboboxChip>
          <ComboboxChipsInput aria-label="Combobox chips" />
        </ComboboxChips>
      </Combobox>
      <Select defaultValue="Select">
        <SelectTrigger size={size} aria-label="Select">
          <SelectValue />
        </SelectTrigger>
      </Select>
      <NativeSelect size={size} aria-label="Native select">
        <NativeSelectOption>Native</NativeSelectOption>
      </NativeSelect>
      <Toggle size={size} variant="outline">
        Toggle
      </Toggle>
      <ToggleGroup size={size} variant="outline" spacing={0} defaultValue={["day"]} aria-label="Range">
        <ToggleGroupItem value="day">Day</ToggleGroupItem>
        <ToggleGroupItem value="week">Week</ToggleGroupItem>
      </ToggleGroup>
      <Tabs defaultValue="open">
        <TabsList size={size}>
          <TabsTrigger value="open">Open</TabsTrigger>
          <TabsTrigger value="filled">Filled</TabsTrigger>
        </TabsList>
      </Tabs>
    </div>
  )
}

/** Every form control in one row at each shared size, in light and dark. */
export function ControlSizes() {
  return (
    <div className="flex flex-col gap-4">
      {["", "dark"].map((theme) => (
        <div
          key={theme}
          className={`${theme} flex flex-col gap-3 overflow-x-auto rounded-xl border bg-background p-4 text-foreground`}
        >
          {sizes.map(({ size, label }) => (
            <div key={size} className="flex flex-col gap-1">
              <span className="text-xs text-muted-foreground">
                {theme || "page theme"} · {label}
              </span>
              <Row size={size} />
            </div>
          ))}
        </div>
      ))}
    </div>
  )
}
