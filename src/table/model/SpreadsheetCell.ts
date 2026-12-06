/*
 *  The TOAD JavaScript/TypeScript GUI Library
 *  Copyright (C) 2018-2022 Mark-André Hopf <mhopf@mark13.org>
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

import BigNumber from 'bignumber.js'
import { ExpressionNode } from '../../util/expressions/ExpressionNode'
import { assignmentExpressionOrNumber } from '../../util/expressions/expression'
import { SpreadsheetModel } from './SpreadsheetModel'

/**
 * @category Application Model
 */
export class SpreadsheetCell {
    _inputValue?: string
    _node?: ExpressionNode
    _calculatedValue?: BigNumber
    _error?: string
    constructor(value?: string) {
        // console.log(`SpreadsheetCell(${value})`)
        if (value === undefined || value.trim().length === 0) {
            return
        }
        this.value = value
    }
    eval(model: SpreadsheetModel) {
        if (this._node !== undefined) {
            try {
                this._calculatedValue = this._node.eval(undefined, model)
            } catch (e) {
                this._calculatedValue = undefined
                this._error = e instanceof Error ? e.message : `${e}`
            }
        }
    }
    set value(value: string) {
        // console.log(`SpreadsheetCell.value('${value}')`)
        this._error = undefined
        this._calculatedValue = undefined
        try {
            this._node = assignmentExpressionOrNumber(value)
        } catch (e) {
            this._node = undefined
            this._error = e instanceof Error ? e.message : `${e}`
        }
        this._inputValue = value
    }
    get value(): string {
        if (this._error && this._inputValue !== undefined) {
            return this._inputValue
        }
        if (this._node && this.isFormula()) {
            return `${this._calculatedValue}`
        }
        if (this._inputValue !== undefined) {
            return this._inputValue
        }
        return ""
    }
    isFormula(): boolean {
        return this._inputValue?.trimStart().startsWith("=") === true
    }
    getDependencies() {
        if (this._node !== undefined) {
            return this._node.dependencies()
        }
        return []
    }
}
