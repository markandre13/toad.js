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

import { MenuNode, type MenuNodeType } from "./detail/menu/MenuNode"
import { MenuButtonContainer } from "./detail/menu/MenuHelper"
import { type HTMLElementProps } from "toad.jsx"
import { TextModel } from "../appkit/TextModel"
import { HtmlModel } from "../appkit/HtmlModel"
import { actionRegistry } from "../appkit/Action"
import { MenuButton } from "./detail/menu/MenuButton"
import menuStyleCss from "./detail/menu/menuStyle.css?inline"
import { txHost } from "../style/tx-host"

const menuStyle = new CSSStyleSheet()
menuStyle.replaceSync(menuStyleCss)

const menus = new Set<Menu>()

function onShortcut(event: KeyboardEvent): void {
    for (const menu of menus) {
        if (menu.triggerShortcut(event)) return
    }
}

export interface MenuEntry {
    /**
     * id to identify the entry with
     */
    name?: string,
    /**
     * label shown to the user
     * 
     * TODO: when an Action related to the MenuEntry, the action's label can be used also
     */
    label?: string,
    /**
     * keyboard shortcut
     */
    shortcut?: string,
    /**
     * obsolete???
     */
    type?: MenuNodeType,
    /**
     * used instead of label??? why not store it in label then???
     */
    model?: TextModel | HtmlModel,
    /**
     * children
     */
    sub?: MenuConfig[],
}

interface MenuSpacer {
    spacer: boolean
}

interface MenuSeparator {
    separator: boolean
}

export type MenuConfig = MenuEntry | MenuSpacer | MenuSeparator

export type MenuLayout = MenuConfig[]

export interface MenuProps extends HTMLElementProps {
    layout?: MenuLayout
}

/**
 * A horizontal bar, usually placed on the top of the application window, holding
 * drop-down menus for actions and settings.
 * 
 * @category View
 */
export class Menu extends MenuButtonContainer {
    root: MenuNode
    view?: HTMLElement
    layout?: MenuConfig[]

    constructor(props?: MenuProps) {
        super(props)
        this.layout = props?.layout
        this.vertical = false
        this.root = new MenuNode({})
    }

    override connectedCallback() {
        super.connectedCallback()
        this.tabIndex = 0
        window.addEventListener("blur", this.onWindowBlur)
        if (this.layout) {
            this.config2nodes(this.layout, this.root)
        }
        this.createShadowDOM()
        menus.add(this)
        document.addEventListener("keydown", onShortcut, { capture: true })
    }

    override disconnectedCallback() {
        super.disconnectedCallback()
        window.removeEventListener("blur", this.onWindowBlur)
        menus.delete(this)
        // a popup that is still open when the menu is removed never deactivates, so release the keyboard here
        if (MenuButton.keyActive && !MenuButton.keyActive.isConnected) {
            MenuButton.dropKeyboard()
        }
        if (menus.size === 0) {
            document.removeEventListener("keydown", onShortcut, { capture: true })
        }
    }

    /**
     * trigger the action of the entry whose shortcut matches the keyboard event
     *
     * @returns true when an action was triggered
     */
    triggerShortcut(event: KeyboardEvent): boolean {
        return this.triggerShortcutOf(this.root, event)
    }

    protected triggerShortcutOf(parent: MenuNode, event: KeyboardEvent): boolean {
        for (let node = parent.down; node; node = node.next) {
            if (node.shortcut && MenuButton.wrangler.matches(node.shortcut, event) && actionRegistry.trigger(node.actionId)) {
                event.preventDefault()
                return true
            }
            if (this.triggerShortcutOf(node, event)) return true
        }
        return false
    }

    protected onWindowBlur = (): void => {
        this.active?.deactivate()
    }

    protected config2nodes(config: MenuConfig[], parent: MenuNode): void {
        let node = parent.down
        for (let child of config) {
            const newnode = new MenuNode(child)
            newnode.parent = parent
            if (!node) {
                parent.down = newnode
            } else {
                node.next = newnode
            }
            node = newnode
            if ("sub" in child && child.sub)
                this.config2nodes(child.sub, node)
        }
    }

    findNode(str: string, parent?: MenuNode): MenuNode | undefined {
        let strpos = str.indexOf("|")
        let left = strpos == -1 ? str : str.substr(0, strpos)
        let right = strpos == -1 ? "" : str.substr(strpos + 1)

        if (!parent)
            parent = this.root

        for (let n = parent.down; n; n = n.next) {
            if (n.title == left) {
                if (!n.down) {
                    return n
                }
                return this.findNode(right, n)
            }
        }

        return undefined
    }

    createShadowDOM() {
        this.view = document.createElement("div")
        this.view.classList.add("menu-bar")

        let node = this.root.down
        while (node) {
            if (node.isAvailable()) {
                node.createWindowAt(this, this.view)
            } else {
                node.deleteWindow()
            }
            node = node.next
        }

        this.attachShadow({ mode: 'open' })
        this.shadowRoot!.adoptedStyleSheets = [txHost, menuStyle]
        this.shadowRoot!.appendChild(this.view)
    }
}

Menu.define("tx-menu", Menu)