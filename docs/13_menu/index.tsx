import { action } from "@toad/appkit/Action"
import { code } from "./index.source"
import { Menu } from "@toad/viewkit/Menu"
import { closeModalDialog, openModalDialog } from "@toad/viewkit/dialog"
import { Button } from "@toad/viewkit/Button"
import type { JSX } from "toad.jsx"

//
// APPLICATION LAYER
//

let NewDocument: () => JSX.Element, NewPage: () => JSX.Element, Manual: () => JSX.Element

action("file|new|document", () => { openModalDialog(NewDocument) })
action("file|new|page", () => { openModalDialog(NewPage) })
action("help|manual", () => { openModalDialog(Manual) })

//
// VIEW LAYER
//

NewDocument = function () {
    return <>
        <h3>Create New Document</h3>
        <Button action={closeModalDialog}>Cancel</Button>
    </>
}

NewPage = function () {
    return <>
        <h3>Create New Page</h3>
        <Button action={closeModalDialog}>Cancel</Button>
    </>
}

Manual = function Manual() {
    return <>
        <h3>Manual</h3>
        <p>you are looking at it</p>
        <Button action={closeModalDialog}>Cancel</Button>
    </>
}

export default () => (
    <>
        <h3>Menu</h3>
        <Menu
            layout={[{
                name: "file", label: "File",
                sub: [{
                    name: "new", label: "New",
                    sub: [
                        { name: "document", label: "Document" },
                        { name: "page", label: "Page" },
                    ],
                },
                { name: "open", label: "Open", shortcut: "cmd+o" },
                { name: "save", label: "Save", shortcut: "cmd+s" },
                { separator: true },
                { name: "quit", label: "Quit", shortcut: "cmd+q" },
                ],
            }, {
                name: "edit", label: "Edit",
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
                name: "help", label: "Help",
                sub: [{ name: "manual", label: "Manual" },],
            }]}
        />
        {code}
    </>
)
