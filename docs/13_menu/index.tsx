import { action } from "@toad/appkit/Action"
import { code } from "./index.source"
import { Menu } from "@toad/viewkit/Menu"

action("edit|undo", () => {
    console.log("undo")
})

export default () => (
    <>
        <h3>Menu</h3>
        <Menu
            layout={[
                {
                    name: "file",
                    label: "File",
                    sub: [
                        {
                            name: "new",
                            label: "New",
                            sub: [
                                { name: "board", label: "Board" },
                                { name: "card", label: "Card" },
                                { name: "document", label: "Document" },
                            ],
                        },
                        { name: "open", label: "Open", shortcut: "cmd+o" },
                        { name: "save", label: "Save", shortcut: "cmd+s" },
                        { name: "saveas", label: "Save As...", shortcut: "shift+cmd+s" },
                        { separator: true },
                        { name: "quit", label: "Quit", shortcut: "cmd+q" },
                    ],
                },
                {
                    name: "edit",
                    label: "Edit",
                    sub: [
                        { name: "undo", label: "Undo", shortcut: "cmd+z" },
                        { name: "redo", label: "Redo", shortcut: "cmd+shift+z" },
                        { separator: true },
                        { name: "cut", label: "Cut", shortcut: "cmd+x" },
                        { name: "copy", label: "Copy", shortcut: "cmd+c" },
                        { name: "paste", label: "Paste", shortcut: "cmd+v" },
                        { name: "delete", label: "Delete", shortcut: "del" },
                    ],
                },
                { spacer: true },
                {
                    name: "help",
                    label: "Help",
                    sub: [
                        { name: "manual", label: "Manual" },
                    ],
                },
            ]}
        />
        {code}
    </>
)
