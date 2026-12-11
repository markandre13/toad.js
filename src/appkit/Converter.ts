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
 * Presents the value of a source model in another form, e.g. as text.
 *
 * Special values of the source (VALUE_UNKNOWN and VALUE_LOADING) are passed through in both directions:
 * the converter is unknown or loading when the source is, and setting it to a special value sets the
 * source to that value. Subclasses only convert the values in between.
 *
 * Converter is updated whenever the source changes.
 */
export abstract class Converter<T, S = any> extends ValueModel<T, void, ValueModelOptions<T>> {
    constructor(protected source: ValueModel<S, any, any>, options?: ValueModelOptions<T>) {
        super(undefined as unknown as T, options)
        queueMicrotask(() => {
            evaluateAndDiscoverDependencies(this.signal as Signal<void>, () => this.output())
        })
    }
    override get value(): T {
        const value = this.evaluate()
        return isSpecialValue(value) ? undefined as unknown as T : value
    }
    override set value(value: T | SpecialValue) {
        this.source.value = isSpecialValue(value) ? value : this.revert(value)
    }
    override isUnknown(): boolean {
        return this.evaluate() === VALUE_UNKNOWN
    }
    override isLoading(): boolean {
        return this.evaluate() === VALUE_LOADING
    }

    /**
     * the converted value of the source or the special value of the source
     */
    protected output(): T | SpecialValue {
        const value = this.source.valueOrSpecial
        return isSpecialValue(value) ? value : this.convert(value)
    }
    protected evaluate(): T | SpecialValue {
        produceValue(this.signal)
        return evaluateAndDiscoverDependencies(this.signal as Signal<void>, () => this.output())
    }

    /**
     * converts a value of the source into the value of the converter
     */
    abstract convert(value: S): T
    /**
     * converts a value of the converter into a value for the source
     */
    abstract revert(value: T): S
}
