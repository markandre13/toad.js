/*
 *  The TOAD JavaScript/TypeScript GUI Library
 *  Copyright (C) 2018-2025 Mark-André Hopf <mhopf@mark13.org>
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

import { TextModel } from "../appkit/TextModel"
import { NumericModel } from "../appkit/NumericModel"
import { UnitModel } from "../appkit/units/UnitModel"
import { Converter } from "../appkit/Converter"
import { ModelView, type ModelViewProps } from "./ModelView"
import { specialStyle } from "../style/tx-special"
import txTextCss from "../style/tx-text.css?inline"
import { txHost } from "../style/tx-host"

const txText = new CSSStyleSheet()
txText.replaceSync(txTextCss + specialStyle)

export type TextFieldModel = TextModel | NumericModel<any> | Converter<string>

/**
 * @category View
 */
export class TextField extends ModelView<TextFieldModel> {
    input: HTMLInputElement

    constructor(init?: ModelViewProps<TextFieldModel>) {
        super(init)
        this.wheel = this.wheel.bind(this)
        this.input = <input
            class="tx-text"
            onkeydown={(e: KeyboardEvent) => {
                if (e.key === "Enter" && !(this.model instanceof TextModel)) {
                    this.updateModel()
                }
            }}
            onblur={() => {
                if (!(this.model instanceof TextModel)) {
                    this.updateModel()
                }
            }}
            oninput={() => {
                if (this.model instanceof TextModel) {
                    this.updateModel()
                }
            }}
            onwheel={this.wheel}
            ondblclick={() => {
                this.model?.resetToDefault()
            }}
        /> as HTMLInputElement

        this.attachShadow({ mode: "open", delegatesFocus: true })
        this.shadowRoot!.adoptedStyleSheets = [txHost, txText]
        this.shadowRoot!.replaceChildren(this.input)
        this.updateView()
    }

    protected wheel(e: WheelEvent) {
        if (this.model === undefined) {
            return
        }
        if (e.deltaY > 0 && "decrement" in this.model) {
            e.preventDefault()
            this.focus()
            this.model.decrement()
        }
        if (e.deltaY < 0 && "increment" in this.model) {
            e.preventDefault()
            this.focus()
            this.model.increment()
        }
    }

    override focus() {
        // console.log(`Text.focus()`)
        this.input.focus()
    }
    override blur() {
        // console.log(`Text.blur()`)
        this.input.blur()
    }

    static get observedAttributes() {
        return ["value"]
    }

    override attributeChangedCallback(name: string, _oldValue?: string, newValue?: string) {
        switch (name) {
            case "value":
                if (this.model && newValue !== undefined) {
                    this.model.value = newValue
                }
                break
        }
    }

    override updateModel() {
        if (this.model) {
            if (this.isSpecial()) {
                // keep unknown/loading values when the empty field is left unchanged
                if (this.input.value !== "") {
                    this.model.value = this.input.value
                }
            } else if (this.model.error !== undefined || this.input.value !== this.displayValue()) {
                this.model.value = this.input.value
            }
        }
        this.setAttribute("value", this.input.value)
    }

    override updateView() {
        if (!this.model) {
            this.setAttribute("disabled", "disabled")
            this.input.setAttribute("disabled", "disabled")
            return
        }
        if (this.model.enabled) {
            this.removeAttribute("disabled")
        } else {
            this.setAttribute("disabled", "disabled")
        }
        this.model.applyStyle(this.input)
        this.input.placeholder = (this.model instanceof TextModel ? this.model.placeholder : undefined) ?? ""
        if (this.model instanceof TextModel && this.model.password) {
            this.input.type = "password"
            this.input.autocomplete = "current-password"
        } else {
            this.input.type = "text"
            this.input.removeAttribute("autocomplete")
        }

        // in case there is an error, keep the value so that the user can edit it
        if (this.model.error !== undefined) {
            return
        }

        const strValue = this.isSpecial() ? "" : this.displayValue()
        if (this.input.value !== strValue) {
            this.input.value = strValue
            this.setAttribute("value", strValue)
        }
    }

    protected displayValue(): string {
        if (this.model instanceof UnitModel) {
            return `${this.model.value} ${this.model.symbol}`
        }
        return `${this.model?.value}`
    }

    protected isSpecial() {
        return this.model !== undefined && (this.model.isUnknown() || this.model.isLoading())
    }

    get value() {
        return this.input.value
    }
    set value(value: string) {
        this.input.value = value
        this.updateModel() // FIXME: do we need this?
    }
}

TextField.define("tx-text", TextField)
