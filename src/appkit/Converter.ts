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

import { evaluateAndDiscoverDependencies, produceValue } from "../reactive/Computed"
import { Signal } from "../reactive/Signal"
import { ValueModel, VALUE_LOADING, VALUE_UNKNOWN, isSpecialValue, type SpecialValue, type ValueModelOptions } from "./ValueModel"

/**
 * Converter is updated whenever one of it's dependant models changes.
 */
export abstract class Converter<T> extends ValueModel<T, void, ValueModelOptions<T>> {
    constructor(options?: ValueModelOptions<T>) {
        super(undefined as unknown as T, options)
        queueMicrotask(() => {
            evaluateAndDiscoverDependencies(this.signal as Signal<void>, () => this.output())
        })
    }
    override get value(): T {
        const value = this.evaluate()
        return isSpecialValue(value) ? undefined as unknown as T : value
    }
    /**
     * the converter is unknown or loading when either it has been set to a special value
     * or output() returns one
     */
    override isUnknown(): boolean {
        return this.evaluate() === VALUE_UNKNOWN
    }
    override isLoading(): boolean {
        return this.evaluate() === VALUE_LOADING
    }
    protected evaluate(): T | SpecialValue {
        produceValue(this.signal)
        if (this.hasSpecialValue()) {
            return this._value as SpecialValue
        }
        return evaluateAndDiscoverDependencies(this.signal as Signal<void>, () => this.output())
    }
    override set value(value: T | SpecialValue) {
        if (isSpecialValue(value)) {
            this.setSpecialValue(value)
            return
        }
        this._value = value
        this.input(value)
    }
    /**
     * returns the converted value or VALUE_UNKNOWN or VALUE_LOADING when the source has such a value
     */
    abstract output(): T | SpecialValue
    abstract input(value: T): void
}
