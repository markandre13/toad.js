/*
 *  The TOAD JavaScript/TypeScript GUI Library
 *  Copyright (C) 2018-2026 Mark-André Hopf <mhopf@mark13.org>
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

/**
 * @category Observer Pattern
 */
export class SignalLink {
    callback: (data?: any) => void
    id?: any
    constructor(callback: (data?: any) => void, id?: any) {
        this.callback = callback
        this.id = id
    }
}

/**
 * The backbone of toad.js' Observer Pattern implementation.
 *
 * [Usage Example](https://github.com/markandre13/toad.js/blob/master/test/Signal.spec.ts)
 *
 * @category Observer Pattern
 */
export class Signal<T = void> {
    protected callbacks?: SignalLink[]

    /**
     * flag used by emit() to prevent cycles
     */
    protected busy: boolean = false

    protected locked: boolean = false
    protected triggered?: any

    /**
     * add a callback to be invoked when the signal's emit() method
     * is called.
     * 
     * an optional id can be provided to remove the callback again
     * from the signal
     * 
     * @param callback 
     * @param id 
     */
    add(callback: (data: T) => void, id?: any) {
        if (!this.callbacks) {
            this.callbacks = []
        }
        if (id === undefined) {
            const owner = getCurrentAutoreleasePool()
            if (owner !== null) {
                id = owner
                owner.add(this)
            }
        }
        this.callbacks.push(new SignalLink(callback, id))
    }
    has(id: any): boolean {
        if (!this.callbacks) {
            return false
        }
        if (id instanceof WeakRef) {
            id = id.deref()
        }
        for (let callback of this.callbacks) {
            if (id !== undefined && callback.id instanceof WeakRef && callback.id.deref() === id) {
                return true
            }
            if (callback.id === id) {
                return true
            }
        }
        return false
    }

    remove(id: any) {
        if (!this.callbacks) {
            return
        }
        for (let i = this.callbacks.length - 1; i >= 0; --i) {
            if (this.callbacks[i].id === id) {
                this.callbacks.splice(i, 1)
            }
        }
    }

    /**
     * 
     * @returns the number of callbacks being added
     */
    get count(): number {
        return this.callbacks ? this.callbacks.length : 0
    }

    lock(): void {
        this.locked = true
    }

    unlock(): void {
        this.locked = false
        if (this.triggered) {
            let data = this.triggered.data
            this.triggered = undefined
            this.emit(data)
        }
    }

    withLock<R>(closure: () => R) {
        this.lock()
        const r = closure()
        this.unlock()
        return r
    }

    async withLockAsync<R>(closure: () => Promise<R>) {
        try {
            this.lock()
            return await closure()
        } catch (e) {
            throw e
        } finally {
            this.unlock()
        }
    }

    emit(data: T): void {
        if (this.busy) {
            return
        }
        this.busy = true
        if (this.locked) {
            this.triggered = { data: data }
            this.busy = false
            return
        }
        if (!this.callbacks) {
            this.busy = false
            return
        }
        let error: any
        const callbacks = this.callbacks
        for (const callback of [...callbacks]) {
            if (!callbacks.includes(callback)) {
                continue
            }
            if (callback.id instanceof WeakRef && callback.id.deref() === undefined) {
                callbacks.splice(callbacks.indexOf(callback), 1)
                continue
            }
            try {
                callback.callback(data)
            } catch (e) {
                console.error(e)
                error = e
            }
        }
        this.busy = false
        if (error !== undefined) {
            throw error
        }
    }
}

/**
 * Owners determine cleanup for descendant computations.
 */
class AutoreleasePool {
    private signals = new Set<Signal<any>>()
    add(signal: Signal<any>) {
        this.signals.add(signal)
    }
    release() {
        for (let signal of this.signals) {
            signal.remove(this)
        }
    }
}
const autoreleasePoolStack: AutoreleasePool[] = []

/**
 * returns the owner for the currently executing reactive scope.
 * 
 * @returns the current owner or null when no owner is active.
 */
export function getCurrentAutoreleasePool(): AutoreleasePool | null {
    return autoreleasePoolStack.length === 0 ? null : autoreleasePoolStack[autoreleasePoolStack.length - 1]
}
/**
 * Execute the provided function and release all signal callbacks when it
 * returns, which were added by Signal.add(...) without provding an id.
 */
export function runWithAutorelease<T>(fn: () => T): T {
    const owner = new AutoreleasePool()
    autoreleasePoolStack.push(owner)
    try {
        return fn()
    } finally {
        owner.release()
        autoreleasePoolStack.pop()
    }
}

export function pushAutorelease() {
    const owner = new AutoreleasePool()
    autoreleasePoolStack.push(owner)
}

export function popAutorelease() {
    const owner = getCurrentAutoreleasePool()
    if (owner !== null) {
        owner.release()
        autoreleasePoolStack.pop()
    }
}