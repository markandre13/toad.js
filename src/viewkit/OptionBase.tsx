import { ModelView, type ModelViewProps } from "./ModelView"
import { OptionModelBase } from "../appkit/OptionModelBase"
import { div, li } from "../util/lsx"
import * as popups from "./popup"
import { specialStyle } from "../style/tx-special"
import txComboboxCss from "../style/tx-combobox.css?inline"
import txMenuCss from "../style/tx-menu.css?inline"
import { txHost } from "../style/tx-host"
import { placePopupVertical } from "./detail/menu/PopupMenu"

const txCombobox = new CSSStyleSheet()
txCombobox.replaceSync(txComboboxCss + specialStyle)

const txMenu = new CSSStyleSheet()
txMenu.replaceSync(txMenuCss)

function isChildOf(child: Node, parent: Node) {
    if (child.parentNode === parent) {
        return true
    }
    if (child.parentNode === null) {
        return false
    }
    return isChildOf(child.parentNode, parent)
}

// function isSameOrChildOf(child: Node, parent: Node) {
//     if (child === parent) {
//         return true
//     }
//     return isChildOf(child, parent)
// }

/**
 * @category View
 *
 * Base class for Select and ComboBox
 */
export abstract class OptionBase<V> extends ModelView<OptionModelBase<V>> {
    protected button: HTMLButtonElement
    protected displayElement!: HTMLInputElement | HTMLSpanElement
    protected popup?: HTMLDivElement
    protected hover?: HTMLLIElement

    constructor(init: ModelViewProps<OptionModelBase<V>> = {}) {
        super(init)
        this.pointerup = this.pointerup.bind(this)
        this.pointermove = this.pointermove.bind(this)
        this.pointerdown = this.pointerdown.bind(this)
        this.wheel = this.wheel.bind(this)
        this.keydown = this.keydown.bind(this)

        const b = (
            <button>
                <svg width="10" height="10">
                    <path d="M3 9.95a.875.875 0 01-.615-1.498L5.88 5 2.385 1.547A.875.875 0 013.615.302L7.74 4.377a.876.876 0 010 1.246L3.615 9.698A.872.872 0 013 9.95z" />
                </svg>
            </button>
        ) as HTMLButtonElement

        // BUTTON
        this.button = b
        b.tabIndex = -1
        b.style.outline = "none"

        // that we use the button to capture pointer events has no special
        // meaning other that we use any child for the capture
        b.onpointerdown = this.pointerdown
        b.onpointermove = this.pointermove
        b.onpointerup = this.pointerup

        // SHADOW
        this.attachShadow({ mode: "open" })
        this.shadowRoot!.adoptedStyleSheets = [
            txHost,
            txCombobox,
            txMenu, // menu & popover
        ]
    }

    finalize() {
        // this.onblur = (ev: FocusEvent) => { // ?? but pointerdown moved the focus to the input...?
        //     if (this.hover === undefined) { // tests...
        //         this.close()
        //     }
        // }
        this.displayElement.onwheel = this.button.onwheel = this.wheel
        this.shadowRoot!.replaceChildren(this.displayElement, this.button)
    }

    //
    // KEYS
    //
    keydown(ev: KeyboardEvent) {
        // TODO: open popup and navigate it with keys
        // if (this.displayElement.readOnly) {
        //     ev.preventDefault()
        // }
        if (ev.key !== "Tab") {
            ev.preventDefault()
        }
        if (this.model) {
            switch (ev.key) {
                case "ArrowUp":
                case "ArrowDown":
                    if (this.popup === undefined) {
                        this.openPopup()
                    } else if (ev.key === "ArrowUp") {
                        this.model.prev()
                    } else {
                        this.model.next()
                    }
                    break
                case "Enter":
                    this.togglePopup()
                    break
                case "Escape":
                    if (this.popup !== undefined) {
                        // TODO: in case of combobox, restore previous value
                        this.closePopup()
                    }
                    break
            }
        }
    }

    //
    // WHEEL
    //
    wheel(ev: WheelEvent) {
        ev.preventDefault()
        if (this.model === undefined || !this.model.enabled) {
            return
        }
        this.displayElement.focus()
        // TODO:
        // wacom tablets may fire multiple wheel events to increase scroll speed
        // we do not want this because here we want to flip from one item to the next
        // hence we might wanna look at the timestamp
        if (ev.deltaY > 0) {
            this.model.next()
        }
        if (ev.deltaY < 0) {
            this.model.prev()
        }
    }

    //
    // POINTER EVENTS
    //
    protected pointerdown(ev: PointerEvent) {
        ev.preventDefault()
        if (this.model === undefined || !this.model.enabled) {
            return
        }
        if (this.popup) {
            this.closePopup()
            return
        }
        this.displayElement.focus()
        this.openPopup()
        this.button.setPointerCapture(ev.pointerId)
    }
    protected pointermove(ev: PointerEvent) {
        if (this.popup === undefined) {
            return
        }
        let newHover = this.findMenuItem(ev)
        if (this.hover !== newHover) {
            if (this.hover) {
                this.hover.classList.remove("tx-hover")
            }
            this.hover = newHover
            if (this.hover) {
                this.hover.classList.add("tx-hover")
            }
        }
    }

    // when the pointer is captured, we need to find out on our own where we are...
    protected findMenuItem(ev: PointerEvent) {
        let e: Element | null | undefined = this.shadowRoot!.elementFromPoint(ev.clientX, ev.clientY)
        while (e) {
            if (e.nodeName === "LI" &&
                e.parentElement?.classList.contains("tx-menu") &&
                e.parentElement?.parentElement?.classList.contains("tx-popover")) {
                break
            }
            e = e?.parentElement
        }
        return (e ? e : undefined) as HTMLLIElement | undefined
    }

    protected pointerup(ev: PointerEvent) {
        if (this.hover) {
            const idx = parseInt(this.hover.dataset["idx"]!)
            this.closePopup()
            this.select(idx)
            return
        }
        const e = this.shadowRoot!.elementFromPoint(ev.clientX, ev.clientY)
        if (this.displayElement.contains(e) || this.button.contains(e)) {
            return
        }
        this.closePopup()
    }

    //
    // POPUP
    //

    /**
     * open popup when closed, close popup when open
     */
    togglePopup() {
        if (this.popup) {
            this.closePopup()
        } else {
            this.openPopup()
        }
    }

    /**
     * open the popup menu
     */
    openPopup() {
        // console.log("OPEN")
        this.popup = div()
        if (this.model) {
            this.popup.replaceChildren(
                <ul class="tx-menu" aria-roledescription="listbox">
                    {this.model.map((_value, key, idx) => {
                        const item = li(this.model!.asHtml(key))
                        item.tabIndex = 0
                        item.ariaRoleDescription = "option"
                        item.dataset["idx"] = `${idx}`
                        item.onpointerdown = (ev: PointerEvent) => {
                            // console.log(`OptionBase.popup pointer down ${idx}`)
                            // redirect other events to to our event handle child
                            this.button.setPointerCapture(ev.pointerId)
                            this.hover = item
                            ev.preventDefault()
                        }
                        item.onkeydown = this.keydown
                        item.onblur = (ev: FocusEvent) => {
                            if (
                                // new focus is outside this application
                                ev.relatedTarget == null
                                // or new focus is outside of this popup
                                || !isChildOf(ev.relatedTarget as HTMLElement, this.popup!)
                            ) {
                                this.closePopup()
                            }
                        }

                        return item
                    })}
                </ul> as HTMLElement
            )
        }
        this.popup.classList.add("tx-popover")
        this.popup.style.position = "fixed" // this does not scroll well
        this.popup.style.zIndex = "99"
        // u.ariaRoleDescription = "listbox"
        // u.classList.add("tx-menu")
        this.shadowRoot!.appendChild(this.popup)

        placePopupVertical(this, this.popup)
        popups.openPopup(this, this.popup, () => this.closePopup())

        this.focusToItem()
    }

    protected closePopup() {
        this.hover = undefined
        if (this.popup !== undefined) {
            // clear first: removing the popup may blur the input, which calls closePopup() again
            const popup = this.popup
            this.popup = undefined
            popups.closePopup(popup)
            this.shadowRoot!.removeChild(popup)
            this.displayElement.focus()
        }
    }

    focusToItem() {
        if (this.popup && this.model) {
            const index = this.model.index
            if (index !== undefined) {
                (this.popup.children[0].children[this.model.index!] as HTMLElement).focus()
            }
        }
    }

    //
    // LIST ITEMS
    //
    select(index: number) {
        if (this.model) {
            // console.trace("select ${index}")
            this.model.index = index
        }
    }

    override updateView(): void {
        if (!this.model || !this.model.enabled) {
            this.displayElement.classList.add("tx-disabled")
            this.displayElement.setAttribute("disabled", "")
            this.button.setAttribute("disabled", "")
        } else {
            this.displayElement.classList.remove("tx-disabled")
            this.displayElement.removeAttribute("disabled")
            this.button.removeAttribute("disabled")
        }

        if (this.model?.error !== undefined) {
            this.displayElement.classList.add("tx-error")
        } else {
            this.displayElement.classList.remove("tx-error")
        }

        this.model?.applySpecialStyle(this.displayElement)
    }
}
