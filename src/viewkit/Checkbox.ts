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

import { BooleanView } from "./BooleanView"
import { BooleanModel } from "../appkit/BooleanModel"
import { type ModelViewProps } from "./ModelView"

import { input, svg, path } from "../util/lsx"
import { specialStyle } from "../style/tx-special"
import txCheckboxCss from "../style/tx-checkbox.css?inline"
import { txHost } from "../style/tx-host"

const txCheckbox = new CSSStyleSheet()
txCheckbox.replaceSync(txCheckboxCss + specialStyle)

/**
 * @category View
 */
export class Checkbox extends BooleanView {

    constructor(init?: ModelViewProps<BooleanModel>) {
        super(init)

        this.classList.add("tx-checkbox")

        this.input = input()
        this.input.type = "checkbox"
        this.updateModel = this.updateModel.bind(this)
        this.input.onchange = this.updateModel
        const checkmark = svg(
            path("M3.5 9.5a.999.999 0 01-.774-.368l-2.45-3a1 1 0 111.548-1.264l1.657 2.028 4.68-6.01A1 1 0 019.74 2.114l-5.45 7a1 1 0 01-.777.386z")
        )

        this.attachShadow({ mode: 'open', delegatesFocus: true })
        this.shadowRoot!.adoptedStyleSheets = [txHost, txCheckbox]
        this.shadowRoot!.replaceChildren(this.input, checkmark)
    }
}

Checkbox.define("tx-checkbox", Checkbox)
