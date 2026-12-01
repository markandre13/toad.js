/*
 *  The TOAD JavaScript/TypeScript GUI Library
 *  Copyright (C) 2018-2021 Mark-André Hopf <mhopf@mark13.org>
 *
 *  This program is free software: you can redistribute it and/or modify
 *  it under the terms of the GNU Affero General Public License as published by
 *  the Free Software Foundation, either version 3 of the License, or
 *  (at your option) any later version.
 *
 *  This program is distributed in the hope that it will be useful,
 *  but WITHOUT ANY WARRANTY; without even the implied warranty of
 *  MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.  See the
 *  GNU Affero General Public License for more details.
 *
 *  You should have received a copy of the GNU Affero General Public License
 *  along with this program.  If not, see <https://www.gnu.org/licenses/>.
 */

import { Action, actionRegistry } from "../appkit/Action"
import { HtmlModel } from "../appkit/HtmlModel"
import { TextModel } from "../appkit/TextModel"
import { ModelView } from "../viewkit/ModelView"
import { MenuState } from "./MenuState"
import { MenuNode } from "./MenuNode"
import { MenuButtonContainer } from "./MenuButtonContainer"
import { PopupMenu } from "./PopupMenu"
import { chevron } from "../viewkit/Icons"
import menuStyleCss from "./menuStyle.css?inline"
import { ShortCutWrangler } from "@toad/util/shortcut"

const menuStyle = new CSSStyleSheet()
menuStyle.replaceSync(menuStyleCss)

/**
 * @internal
 */
export class MenuButton extends ModelView<TextModel> {
    static inside?: MenuButton
    static buttonDown: boolean
    static documentMouseDown?: (event: PointerEvent) => void
    static keyActive?: MenuButton
    static keyListener = (event: KeyboardEvent) => MenuButton.keyActive?.keyDown(event)
    static wrangler = new ShortCutWrangler()

    node: MenuNode
    master?: MenuButtonContainer // FIXME: rename into container
    popup?: PopupMenu

    declare action?: Action
    labelElement!: HTMLElement

    constructor(master: MenuButtonContainer, node: MenuNode) {
        super()
        this.master = master
        this.node = node
        let menuButton = this
        this.classList.add("menu-button")
        if (node.down) {
            if (master.vertical) this.classList.add("menu-side")
            else this.classList.add("menu-down")
        }
        this.updateView()

        this.onpointerdown = (event: PointerEvent) => {
            event.stopPropagation()

            //if (this.node) console.log("pointerdown ", this.node.title)
            let documentMouseUp = function (event: PointerEvent) {
                document.removeEventListener("pointerup", documentMouseUp, { capture: true })
                event.preventDefault()
                setTimeout(() => {
                    if (!MenuButton.buttonDown) return
                    MenuButton.buttonDown = false
                    let master = menuButton.master!
                    while (master.parentButton) master = master.parentButton.master!
                    master.active?.deactivate()
                    master.state = MenuState.WAIT
                }, 0)
            }
            document.addEventListener("pointerup", documentMouseUp, { capture: true })
            MenuButton.buttonDown = true

            if (!this.master) throw Error("yikes")
            switch (this.master.state) {
                case MenuState.WAIT:
                    this.master.state = MenuState.DOWN
                    this.activate()
                    break
                case MenuState.UP_N_HOLD:
                    if (this.master.active !== this) {
                        this.master.state = MenuState.DOWN
                        this.activate()
                    } else {
                        this.master.state = MenuState.DOWN_N_HOLD
                    }
                    break
                default:
                    throw Error("unexpected state " + this.master.state)
            }
            return false
        }

        this.onpointerup = (event: PointerEvent) => {
            event.stopPropagation()
            if (!MenuButton.buttonDown) return
            MenuButton.buttonDown = false

            //if (this.node) console.log("pointerup ", this.node.title)
            if (!this.master) throw Error("yikes")
            if (!this.node) throw Error("yikes")
            switch (this.master.state) {
                case MenuState.DOWN:
                    if (this.node.isEnabled() && !this.node.down) {
                        this.trigger()
                        this.master.state = MenuState.WAIT
                    } else {
                        this.master.state = MenuState.UP_N_HOLD

                        if (MenuButton.documentMouseDown) {
                            document.removeEventListener("pointerdown", MenuButton.documentMouseDown, { capture: false })
                        }
                        MenuButton.documentMouseDown = function (event: PointerEvent) {
                            if (MenuButton.documentMouseDown)
                                document.removeEventListener("pointerdown", MenuButton.documentMouseDown, {
                                    capture: false,
                                })
                            MenuButton.documentMouseDown = undefined
                            // event.target is retargeted to the menu host for events inside shadow roots,
                            // so check the composed path for a menu button instead
                            let insideMenu = event.composedPath().some((el) => el instanceof MenuButton)
                            if (!insideMenu) {
                                menuButton.collapse()
                            }
                        }
                        document.addEventListener("pointerdown", MenuButton.documentMouseDown, { capture: false })
                    }
                    break
                case MenuState.DOWN_N_HOLD:
                case MenuState.DOWN_N_OUTSIDE:
                    this.master.state = MenuState.WAIT
                    this.deactivate()
                    this.collapse()
                    // this.dropKeyboard()
                    if (this.master.closeOnClose) {
                        // this.master.destroyWindow()
                    }
                    break
                case MenuState.DOWN_N_INSIDE_AGAIN:
                    // this.dropKeyboard()
                    this.trigger()
                    break
                default:
                    throw Error("unexpected state " + this.master.state)
            }
            return false
        }

        // leave
        this.onpointerout = (event: PointerEvent) => {
            event.stopPropagation()
            //console.log("pointerout ", this.node.title)
            if (!this.master) throw Error("yikes")
            MenuButton.inside = undefined
            switch (this.master.state) {
                case MenuState.WAIT:
                case MenuState.DOWN_N_OUTSIDE:
                case MenuState.UP_N_HOLD:
                case MenuState.DOWN_N_HOLD:
                    break
                case MenuState.DOWN:
                case MenuState.DOWN_N_INSIDE_AGAIN:
                    this.master.state = MenuState.DOWN_N_OUTSIDE
                    this.updateView()
                    break
                default:
                    throw Error("unexpected state")
            }
            return false
        }

        this.onpointerover = (event: PointerEvent) => {
            event.stopPropagation()
            //console.log("pointerover ", this.node.title)
            if (!menuButton.master) throw Error("yikes")
            MenuButton.inside = menuButton
            switch (menuButton.master.state) {
                case MenuState.WAIT:
                case MenuState.UP_N_HOLD:
                case MenuState.DOWN_N_OUTSIDE:
                case MenuState.DOWN_N_HOLD:
                case MenuState.DOWN:
                case MenuState.DOWN_N_INSIDE_AGAIN:
                    if (!MenuButton.buttonDown) break
                    if (!this.master) throw Error("yikes")
                    if (this.master.active) this.master.active.deactivate()
                    this.master.state = MenuState.DOWN_N_INSIDE_AGAIN
                    this.activate()
                    break
                default:
                    throw Error("unexpected state " + menuButton.master.state)
            }
            return false
        }

        this.attachShadow({ mode: "open" })
        if (!this.shadowRoot) throw Error("yikes")
        this.shadowRoot!.adoptedStyleSheets = [menuStyle]
        this.labelElement = document.createElement("span")
        this.labelElement.classList.add("label")
        if (!this.node.modelId) {
            this.labelElement.textContent = node.label
        }
        this.shadowRoot.appendChild(this.labelElement)
        if (node.shortcut) {
            let shortcut = document.createElement("span")
            shortcut.classList.add("shortcut")
            shortcut.textContent = MenuButton.wrangler.asDisplayString(node.shortcut)
            this.shadowRoot.appendChild(shortcut)
        }
        if (node.down && master.vertical) {
            const arrow = chevron(-90)
            arrow.classList.add("chevron")
            this.shadowRoot.appendChild(arrow)
        }
    }

    override connectedCallback(): void {
        // if (this.controller) return

        if (this.node.down === undefined) {
            let actionId = this.node.title
            for (let node = this.node.parent; node; node = node.parent) {
                if (!node.title.length) break
                actionId = node.title + "|" + actionId
            }
            //console.log("*** register view action "+actionId, this.node)
            actionRegistry.registerView(actionId, this)
        }

        if (this.node.modelId !== undefined && typeof this.node.modelId !== "string") {
            this.setModel(this.node.modelId as TextModel)
        }
    }

    override disconnectedCallback(): void {
        // if (this.controller) this.controller.unregisterView(this)
        actionRegistry.unregisterView(this)
    }

    override setModel(model?: TextModel): void {
        if (!model) {
            if (this.action) this.action.signal.remove(this)
            this.model = undefined
            this.action = undefined
            this.updateView()
            return
        }

        if (model instanceof Action) {
            this.action = model
            this.action.signal.add(() => {
                this.updateView()
            }, this)
        } else if (model instanceof TextModel) {
            this.model = model
        } else {
            if (typeof model === "object") {
                throw Error(`unexpected model of type ${(model as Object).constructor.name}`)
            } else {
                throw Error(`unexpected model of type ${typeof model}`)
            }
        }
        this.updateView()
    }

    override updateView(): void {
        if (this.model && this.model.value) {
            // FIXME: use updateView only for Model stuff
            //      console.log("update view with model")
            if (this.model instanceof HtmlModel) this.labelElement.innerHTML = this.model.value
            else this.labelElement.innerText = this.model.value
        }

        if (!this.master) throw Error("yikes")

        let active = false
        if (this.master.active == this) {
            switch (this.master.state) {
                case MenuState.DOWN:
                case MenuState.UP_N_HOLD:
                case MenuState.DOWN_N_HOLD:
                case MenuState.DOWN_N_INSIDE_AGAIN:
                    active = true
                    break
                case MenuState.DOWN_N_OUTSIDE:
                    if (!this.node) throw Error("yikes")
                    active = this.node.down !== undefined && this.node.isEnabled()
                    break
            }
        }

        this.classList.toggle("active", active)

        this.classList.toggle("disabled", !this.isEnabled())
    }

    isEnabled(): boolean {
        if (this.node.down !== undefined) return true
        return this.action !== undefined && this.action.enabled
    }

    trigger(): void {
        this.collapse()
        if (!this.action) return
        this.action.trigger()
    }

    collapse(): void {
        if (!this.master) throw Error("yikes")
        if (this.master.parentButton) this.master.parentButton.collapse()
        else this.deactivate()
    }

    openPopup(): void {
        if (!this.node) return
        if (!this.node.down) return

        if (!this.shadowRoot) throw Error("yikes")

        if (!this.popup) {
            this.popup = new PopupMenu(this.node, this)
            this.shadowRoot.appendChild(this.popup)
        } else {
            this.popup.show()
        }
    }

    closePopup(): void {
        if (!this.popup) return
        if (this.popup.active) this.popup.active.deactivate()
        this.popup.hide()
    }

    static grabKeyboard(): void {
        document.addEventListener("keydown", MenuButton.keyListener, { capture: true })
    }

    static dropKeyboard(): void {
        document.removeEventListener("keydown", MenuButton.keyListener, { capture: true })
        MenuButton.keyActive = undefined
    }

    /**
     * keyboard navigation, the arrow keys are swapped for popups, which are vertical
     */
    keyDown(event: KeyboardEvent): void {
        if (!this.master) throw Error("yikes")
        const vertical = this.master.vertical
        const next = vertical ? "ArrowDown" : "ArrowRight"
        const previous = vertical ? "ArrowUp" : "ArrowLeft"
        const child = vertical ? "ArrowRight" : "ArrowDown"
        const parent = vertical ? "ArrowLeft" : "ArrowUp"
        switch (event.key) {
            case "Escape":
                this.deactivate()
                this.collapse()
                break
            case "Enter":
            case " ":
                if (this.node.down) this.openChild()
                else this.trigger()
                break
            case next:
                this.findSibling(1)?.keyboardActivate()
                break
            case previous: {
                const sibling = this.findSibling(-1)
                if (sibling) sibling.keyboardActivate()
                else this.keyboardParent()
                break
            }
            case child:
                this.openChild()
                break
            case parent:
                this.keyboardParent()
                break
            default:
                return
        }
        event.preventDefault()
    }

    private findSibling(direction: 1 | -1): MenuButton | undefined {
        if (direction === 1) {
            for (let n = this.node.next; n; n = n.next) {
                const button = n.view
                if (button instanceof MenuButton && button.isEnabled()) return button
            }
            return undefined
        }
        let found: MenuButton | undefined
        for (let n = this.node.parent?.down; n && n !== this.node; n = n.next) {
            const button = n.view
            if (button instanceof MenuButton && button.isEnabled()) found = button
        }
        return found
    }

    private openChild(): void {
        const first = this.node.down
        if (!first) return
        this.keyboardActivate()
        for (let n: MenuNode | undefined = first; n; n = n.next) {
            const button = n.view
            if (button instanceof MenuButton && button.isEnabled()) {
                button.keyboardActivate()
                return
            }
        }
    }

    private keyboardParent(): void {
        const parent = this.master?.parentButton
        if (!parent) return
        parent.closePopup()
        parent.keyboardSelect()
    }

    private keyboardActivate(): void {
        if (!this.master) throw Error("yikes")
        this.master.state = MenuState.UP_N_HOLD
        this.activate()
    }

    private keyboardSelect(): void {
        if (!this.master) throw Error("yikes")
        MenuButton.grabKeyboard()
        MenuButton.keyActive = this
        this.master.active = this
        this.master.state = MenuState.UP_N_HOLD
        this.updateView()
    }

    activate(): void {
        if (!this.master) throw Error("yikes")
        if (!this.node) throw Error("yikes")

        // if active return
        let oldActive = this.master.active
        this.master.active = this
        if (oldActive && oldActive !== this) {
            oldActive.closePopup()
            oldActive.updateView()
        }
        this.updateView()
        this.openPopup()

        MenuButton.grabKeyboard()
        MenuButton.keyActive = this
    }

    deactivate(): void {
        if (!this.master) throw Error("yikes")
        if (this.master.active !== this) return

        MenuButton.dropKeyboard()
        this.master.active.closePopup()
        this.master.active = undefined
        this.master.state = MenuState.WAIT
        this.updateView()
    }
}

MenuButton.define("tx-menubutton", MenuButton)
