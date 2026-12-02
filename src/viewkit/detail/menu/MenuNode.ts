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

import { MenuButton } from "./MenuButton"
import { MenuButtonContainer } from "./MenuHelper"
import { TextModel } from "@toad/appkit/TextModel"
import { HtmlModel } from "@toad/appkit/HtmlModel"
import type { MenuConfig, MenuEntry } from "../../Menu"

export type MenuNodeType = "entry" | "spacer" | "separator"

/**
 * @internal 
 */
export class MenuNode {
    /**
     * the entry of the menu configuration this node was created from
     */
    config: MenuConfig

    parent?: MenuNode
    down?: MenuNode
    next?: MenuNode

    view?: HTMLElement

    constructor(config: MenuConfig) {
        this.config = config
    }

    get title(): string {
        return this.entry?.name ?? ""
    }

    /**
     * id of the action, the titles of the entry and its parents joined by '|'
     */
    get actionId(): string {
        let actionId = this.title
        for (let node = this.parent; node; node = node.parent) {
            if (!node.title.length) break
            actionId = node.title + "|" + actionId
        }
        return actionId
    }

    get label(): string {
        return this.entry?.label ?? ""
    }

    get shortcut(): string | undefined {
        return this.entry?.shortcut
    }

    get type(): MenuNodeType {
        if ("separator" in this.config) return "separator"
        if ("spacer" in this.config) return "spacer"
        return this.config.type ?? "entry"
    }

    get modelId(): TextModel | HtmlModel | undefined {
        return this.entry?.model
    }

    private get entry(): MenuEntry | undefined {
        if ("separator" in this.config || "spacer" in this.config) return undefined
        return this.config
    }

    isEnabled(): boolean {
        return true
    }

    isAvailable(): boolean {
        return true
    }

    createWindowAt(parent: MenuButtonContainer, parentView: HTMLElement): void {
        switch (this.type) {
            case "spacer": {
                let span = document.createElement("span") as HTMLSpanElement
                span.style.flexGrow = "1"
                parentView.appendChild(span)
                break
            }
            case "separator": {
                let span = document.createElement("span") as HTMLSpanElement
                span.style.height = "1px"
                span.style.margin = "0px 2px 0px 2px"
                span.style.backgroundColor = "#666"
                parentView.appendChild(span)
                break
            }
            default:
                this.view = new MenuButton(parent, this)
                parentView.appendChild(this.view)
        }
    }

    deleteWindow(): void {
    }
}
