import { ImageIcon } from "lucide-react"
import { defineEditorFeature } from "../lib/feature.js"
import { ImageNode, ImageOverlay } from "../lib/image.js"

/** Images by button, paste and drop. Needs the editor's `uploadFile`, and `fileUrl` to show them. */
export const image = defineEditorFeature({
  name: "image",
  saves: { nodes: ["image"] },
  extensions: () => [ImageNode],
  commands: {
    insertImage: {
      label: "Image",
      icon: ImageIcon,
      slash: "picture photo upload",
      run: (editor) => editor.emit("pickImage"),
      isEnabled: (editor) => editor.storage.image.uploadFile !== undefined,
    },
  },
  Overlay: ImageOverlay,
})
