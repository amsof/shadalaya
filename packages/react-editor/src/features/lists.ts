import { BulletList, ListItem, ListKeymap, OrderedList, TaskItem, TaskList } from "@tiptap/extension-list"
import { ListChecksIcon, ListIcon, ListOrderedIcon } from "lucide-react"
import { defineEditorFeature } from "../lib/feature.js"

/** Bulleted lists, numbered lists and checklists. Together, because they turn into each other. */
export const lists = defineEditorFeature({
  name: "lists",
  saves: { nodes: ["bulletList", "orderedList", "listItem", "taskList", "taskItem"] },
  extensions: () => [
    BulletList,
    OrderedList,
    ListItem,
    TaskList,
    TaskItem.configure({ nested: true }),
    ListKeymap,
  ],
  commands: {
    toggleBulletList: {
      label: "Bulleted list",
      icon: ListIcon,
      shortcut: "Mod-Shift-8",
      slash: "unordered ul",
      run: (editor) => editor.chain().focus().toggleBulletList().run(),
      isActive: (editor) => editor.isActive("bulletList"),
      isEnabled: (editor) => editor.can().toggleBulletList(),
    },
    toggleOrderedList: {
      label: "Numbered list",
      icon: ListOrderedIcon,
      shortcut: "Mod-Shift-7",
      slash: "ordered ol",
      run: (editor) => editor.chain().focus().toggleOrderedList().run(),
      isActive: (editor) => editor.isActive("orderedList"),
      isEnabled: (editor) => editor.can().toggleOrderedList(),
    },
    toggleTaskList: {
      label: "Checklist",
      icon: ListChecksIcon,
      shortcut: "Mod-Shift-9",
      slash: "task todo",
      run: (editor) => editor.chain().focus().toggleTaskList().run(),
      isActive: (editor) => editor.isActive("taskList"),
      isEnabled: (editor) => editor.can().toggleTaskList(),
    },
  },
})
