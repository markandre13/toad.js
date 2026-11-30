const listeners = new Map<HTMLElement, () => void>()

/**
 * Closes a popup when the user clicks outside of the owner and the popup, or when the browser
 * loses the focus. The owner is the component which opens the popup, so clicks inside a shadow
 * root are recognized through the composed path.
 *
 * @param owner the component which opened the popup
 * @param popup the popup element
 * @param close closes the popup, it is called on an outside click or when the window loses the focus
 */
export function openPopup(owner: HTMLElement, popup: HTMLElement, close: () => void) {
    closePopup(popup)

    const onPointerDown = (ev: PointerEvent) => {
        const path = ev.composedPath()
        if (!path.includes(owner) && !path.includes(popup)) {
            close()
        }
    }
    const onWindowBlur = () => close()

    window.addEventListener("pointerdown", onPointerDown, true)
    window.addEventListener("blur", onWindowBlur)
    listeners.set(popup, () => {
        window.removeEventListener("pointerdown", onPointerDown, true)
        window.removeEventListener("blur", onWindowBlur)
    })
}

/**
 * stops watching the popup, call it when the popup is closed
 */
export function closePopup(popup: HTMLElement) {
    listeners.get(popup)?.()
    listeners.delete(popup)
}
