/*
 *  The TOAD JavaScript/TypeScript GUI Library
 *  Copyright (C) 2018-2021, 2026 Mark-André Hopf <mhopf@mark13.org>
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

import { span, text } from "../util/lsx"
import { ValueModel, isSpecialValue, type SpecialValue, type ValueModelOptions } from "./ValueModel"

export interface OptionMapping {
    /**
     * an id which can be used to persist the option
     */
    id: string
    /**
     * representation of the option to the user
     */
    view: string | number | HTMLElement
}

export function makeOptionMapping(
    id: string,
    view: string | number | HTMLElement
): OptionMapping {
    return { id, view }
}

export interface OptionModelOptions<V> extends ValueModelOptions<V> {
    mapper?: (value: V) => OptionMapping
    /**
     * when true, a ComboBox only changes the value when an item is selected
     * with the enter key or the mouse. when false, the value changes right away
     * while navigating with the arrow keys.
     */
    delayUpdate?: boolean
}

/**
 * @category Application Model
 * 
 * Stores a current value and a list of all values to select from along with their
 * respective DOM representations.
 */
export abstract class OptionModelBase<V, E = void, O extends OptionModelOptions<V> = OptionModelOptions<V>>
    extends ValueModel<V, E, O> {
    /**
     * OptionModelBase does not hold 'list of all values to select from along with their
     * respective DOM representations'. Instead the sub-classes need to implement the
     * forEach() function to iterate over all values.
     * 
     * @param callback 
     */
    abstract forEach(callback: (value: V, label: string | number | HTMLElement, index: number) => void): void

    map<R>(callback: (value: V, label: string | number | HTMLElement, index: number) => R): R[] {
        const out: R[] = []
        this.forEach((value, label, index) => {
            out.push(callback(value, label, index))
        })
        return out
    }
    /**
     * For the current value, return an HTMLElement suitable to be used in <Select>/<ComboBox>
     */
    get html(): any | undefined {
        let found = false
        let foundLabel: any
        this.forEach((value, label) => {
            if (this.value === value) {
                found = true
                foundLabel = label
            }
        })
        return found ? this.asHtml(foundLabel) : undefined
    }
    /**
     * Convert the label into an HTMLElement suitable to be used in <Select>/<ComboBox>
     * 
     * * FIXME: move into SelectBase
     * * we wrap plain text into a span because for the layout for work we need
     *   to have a HTMLElement which can display a margin
     */
    asHtml(label: string | number | HTMLElement) {
        if (typeof label === "string") {
            return span(text(label))
        }
        if (typeof label === "number") {
            return span(text(`${label}`))
        }
        if (typeof label === "object") {
            if (label instanceof Node) {
                let h = label.cloneNode(true) as HTMLElement
                const NODE_TYPE_TEXT = 3
                if (label.nodeType === NODE_TYPE_TEXT) {
                    label = span(label)
                }
                h.style.height = "100%"
                h.style.width = "100%"
                return h
            }
        }
        // fallback
        return span(text(`${label}`))
    }
    find(block: (value: V) => boolean): V | undefined {
        let value: V | undefined
        this.forEach((aValue) => {
            if (block(aValue)) {
                value = aValue
            }
        })
        return value
    }
    /**
     * Get index of element of value 'value'
     */
    indexOf(value: V) {
        let idx: number | undefined
        this.forEach((aValue, _label, index) => {
            if (value === aValue) {
                idx = index
            }
        })
        return idx
    }
    /**
     * Get label for element of value 'value'.
     */
    labelOf(value: V): HTMLElement {
        let lab: any
        this.forEach((aValue, label) => {
            if (value === aValue) {
                lab = label
            }
        })
        return this.asHtml(lab)
    }
    /**
     * 'true' when element of value 'value' can be selected
     */
    isEnabledOf(value: V): boolean {
        let enabled = false
        this.forEach((aValue) => {
            if (value === aValue) {
                enabled = true
            }
        })
        return enabled
    }
    /**
     * 'true' when the value may be set to a value which is not in the list
     */
    get isEditable(): boolean {
        return false
    }
    get delayUpdate(): boolean {
        return this.options?.delayUpdate === true
    }
    override get value(): V {
        return super.value
    }
    override set value(value: V | SpecialValue) {
        if (!this.isEditable && !isSpecialValue(value) && this.indexOf(value) === undefined) {
            throw new RangeError(`${String(value)} is not a valid value`)
        }
        super.value = value
    }
    /**
     * select value at 'index'
     * 
     * throws a RangeError if there is no value at 'index'
     */
    set index(idx: number | undefined) {
        if (idx === undefined) {
            return
        }
        let found = false
        this.forEach((value, _label, index) => {
            if (index === idx) {
                this.value = value
                found = true
            }
        })
        if (!found) {
            throw new RangeError(`index ${idx} is not a valid index`)
        }
    }
    /**
     * get index of currently selected value
     */
    get index(): number | undefined {
        let idx: number | undefined
        this.forEach((value, _label, index) => {
            if (this.value === value) {
                idx = index
            }
        })
        return idx
    }
    /**
     * select next value, does nothing when there is no next value
     */
    next() {
        const idx = this.index
        if (idx === undefined) {
            return
        }
        try {
            this.index = idx + 1
        } catch (e) { }
    }
    /**
     * select previous value, does nothing when there is no previous value
     */
    prev() {
        const idx = this.index
        if (idx === undefined) {
            return
        }
        try {
            this.index = idx - 1
        } catch (e) { }
    }
}
