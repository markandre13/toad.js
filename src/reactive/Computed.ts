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

import { setEffectHandler, setScopeHandler } from "toad.jsx"
import { Signal } from "../reactive/Signal"

/**
 * Computed is updated whenever one of it's dependant models changes.
 */
export class Computed<T> {
    signal = new Signal()
    private _out: () => T
    constructor(block: () => T) {
        this._out = block
        evaluateAndDiscoverDependencies(this.signal, this._out)
    }
    get value(): T {
        produceValue(this.signal)
        return evaluateAndDiscoverDependencies(this.signal, this._out)
    }
}

/**
 * Owns the effects created while it is the current owner. Disposing the owner
 * disposes these effects.
 */
export class Owner {
    private disposers = new Set<() => void>()

    /**
     * @returns a function which removes fn from the owner again
     */
    add(fn: () => void): () => void {
        this.disposers.add(fn)
        return () => {
            this.disposers.delete(fn)
        }
    }

    dispose() {
        const disposers = [...this.disposers]
        this.disposers.clear()
        for (const fn of disposers) {
            fn()
        }
    }
}

let currentOwner: Owner | undefined

export function runWithOwner<T>(owner: Owner | undefined, fn: () => T): T {
    const previous = currentOwner
    currentOwner = owner
    try {
        return fn()
    } finally {
        currentOwner = previous
    }
}

/**
 * evaluate fn once and later whenever one of it's dependencies change
 */
export function effect(fn: () => void, signal = new Signal()) {
    const owner = currentOwner
    const rerun = () => runWithOwner(owner, () => evaluateAndDiscoverDependencies(signal, fn))
    signal.add(rerun, signal)
    owner?.add(() => {
        signal.remove(signal)
        const sources = observerSources.get(signal)
        if (sources) {
            for (const source of sources) {
                source.remove(signal)
            }
            observerSources.delete(signal)
        }
    })
    rerun()
}
export const constraint = effect

// register an effect handler for the Solid JSX runtime
function effectHandler(fn: (prev?: any) => any, init?: any) {
    effect(() => fn(init))
}
setEffectHandler(effectHandler)

function scopeHandler<T>(fn: () => T): [T, () => void] {
    const owner = new Owner()
    const result = runWithOwner(owner, fn)
    let unregister: (() => void) | undefined
    const dispose = () => {
        unregister?.()
        owner.dispose()
    }
    unregister = currentOwner?.add(dispose)
    return [result, dispose]
}
setScopeHandler(scopeHandler)

let currentObserver: Signal | undefined
let currentTrigger: () => void | undefined
let currentSources: Set<Signal<any>> | undefined
const observerSources = new WeakMap<Signal, Set<Signal<any>>>()

/**
 * Called by a potential observer to execute the action start to observe the models used by the action.
 *
 * We use https://github.com/tc39/proposal-signal's clever approach to discover
 * dependencies.
 *
 * TODO: async action?
 *
 * @param observer signal to be called now and later when observed models change
 * @param action action to execute
 * @returns the action's result
 */
export function evaluateAndDiscoverDependencies<T>(observer: Signal, action: () => T) {
    const previous = { observer: currentObserver, trigger: currentTrigger, sources: currentSources }
    const sources = new Set<Signal<any>>()

    // TODO: use WeakRef
    currentObserver = observer
    currentTrigger = () => observer.emit()
    currentSources = sources

    let result: T
    try {
        result = action()
    } finally {
        currentObserver = previous.observer
        currentTrigger = previous.trigger
        currentSources = previous.sources
    }

    const old = observerSources.get(observer)
    if (old) {
        for (const signal of old) {
            if (!sources.has(signal)) {
                signal.remove(observer)
            }
        }
    }
    observerSources.set(observer, sources)

    return result
}

/**
 * Called when an observable value is to be retrieved.
 *
 * When called while Compute, Convert (TBD), Effect (TBD) are running,
 * the model will begin to call Compute, et al. when it changes.
 *
 * @param signal The model's signal which is going to trigger the observer.
 */
export function produceValue(signal: Signal<any>): void {
    if (!currentObserver) {
        return
    }
    currentSources?.add(signal)
    // register the observer, but only once
    if (!signal.has(currentObserver)) {
        signal.add(currentTrigger, currentObserver)
    }
}

export function consumeValue(): void {}
