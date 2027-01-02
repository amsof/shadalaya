import { Kbd } from "@shadalaya/react/kbd"
import { defineEditorFeature } from "../lib/feature.js"
import { fold } from "../lib/fold.js"
import { formatShortcut } from "../lib/shortcut.js"

/** Lists every command that has `slash`, from any feature, when `/` is typed. */
export const slashMenu = defineEditorFeature({
  name: "slashMenu",
  extensions: () => [],
  suggestion: (commands) => ({
    name: "slashMenu",
    trigger: "/",
    label: "Insert",
    debounce: 0,
    search: (query, _signal, editor) =>
      Object.entries(commands)
        .filter(
          ([, { label, slash, isEnabled }]) =>
            slash !== undefined &&
            fold(`${label} ${slash}`).includes(fold(query.trim())) &&
            (isEnabled?.(editor) ?? true),
        )
        .map(([key, { label, icon: Icon, shortcut, run }]) => ({
          key,
          content: (
            <>
              {Icon && <Icon className="size-4 text-muted-foreground" />}
              <span className="flex-1 truncate">{label}</span>
              {shortcut && <Kbd aria-hidden>{formatShortcut(shortcut)}</Kbd>}
            </>
          ),
          select: (editor, range) => {
            editor.chain().focus().deleteRange(range).run()
            run(editor)
          },
        })),
  }),
})
