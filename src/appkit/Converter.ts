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
import { ValueModel, isSpecialValue, type SpecialValue, type ValueModelOptions } from "./ValueModel"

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
        produceValue(this.signal)
        if (this.hasSpecialValue()) {
            return undefined as unknown as T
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
    abstract output(): T
    abstract input(value: T): void
}
