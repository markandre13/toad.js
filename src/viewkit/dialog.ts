import { Fragment, replaceChildren, scope } from "toad.jsx"

const modalDialogStack: { dialog: HTMLDialogElement; dispose: () => void }[] = []

function firstTabbable(root: Element | ShadowRoot): HTMLElement | undefined {
    for (const element of root.querySelectorAll<HTMLElement>("*")) {
        if (element.tabIndex >= 0 && !(element as HTMLInputElement).disabled) {
            return element
        }
        if (element.shadowRoot) {
            const found = firstTabbable(element.shadowRoot)
            if (found) {
                return found
            }
        }
    }
    return undefined
}

export function openModalDialog(createContent: () => Element | Fragment) {
    const dialog = document.createElement("dialog")
    dialog.tabIndex = -1 // for Safari, not Chrome
    dialog.addEventListener("close", (_event) => {
        document.body.removeChild(dialog)
    })
    const [content, dispose] = scope(createContent)
    replaceChildren(dialog, content)
    document.body.appendChild(dialog)
    modalDialogStack.push({ dialog, dispose })
    dialog.showModal()
    firstTabbable(dialog)?.focus()
}

export function closeModalDialog() {
    const entry = modalDialogStack.pop()
    entry?.dialog.close()
    entry?.dispose()
}
