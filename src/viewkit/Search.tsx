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

import { ModelView, type ModelViewProps } from "./ModelView"
import { TextModel } from "../appkit/TextModel"
import txSearchCss from "../style/tx-search.css?inline"
import sprite from "./Search.svg?raw"
import { txHost } from "../style/tx-host"

const txSearch = new CSSStyleSheet()
txSearch.replaceSync(txSearchCss)

/**
 * @category View
 */
export class Search extends ModelView<TextModel> {
    input: HTMLInputElement
    button: HTMLButtonElement

    constructor(init?: ModelViewProps<TextModel>) {
        super(init)
        const spriteTemplate = document.createElement("template")
        spriteTemplate.innerHTML = sprite
        this.input = <input type="search" placeholder="Search" autocomplete="off" /> as HTMLInputElement
        this.input.oninput = () => this.updateModel()
        this.button = <button><svg width="10" height="10"><use href="#cross" /></svg></button> as HTMLButtonElement
        this.button.onclick = () => {
            if (this.model?.enabled) {
                this.model.value = ""
            }
            this.input.focus()
        }
        this.attachShadow({ mode: 'open' })
        this.shadowRoot!.adoptedStyleSheets = [txHost, txSearch]
        this.shadowRoot!.replaceChildren(
            spriteTemplate.content,
            <svg><use href="#magnifier" /></svg> as SVGElement,
            this.input,
            this.button
        )
    }

    override updateModel() {
        if (this.model) {
            this.model.value = this.input.value
        }
    }

    override updateView() {
        if (!this.model) {
            this.input.disabled = true
            this.button.hidden = true
            return
        }
        this.model.applyStyle(this.input)
        this.button.disabled = !this.model.enabled

        const text = this.model.isUnknown() || this.model.isLoading() ? "" : this.model.value
        if (this.input.value !== text) {
            this.input.value = text
        }
        this.button.hidden = text === ""
    }
}

Search.define("tx-search", Search)
