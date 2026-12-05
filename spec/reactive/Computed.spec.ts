import { expect } from "chai"
import { NumberModel } from "@toad/appkit/NumberModel"
import { BooleanModel } from "@toad/appkit/BooleanModel"
import { Computed, constraint, effect, Owner, runWithOwner } from "@toad/reactive/Computed"
import { describe, it } from "vitest"

describe("reactivity", () => {
    describe("Computed", () => {
        it("evaluates when one of it's dependencies changes", () => {
            const a = new NumberModel(6)
            const b = new NumberModel(7)
            const c = new Computed(() => a.value * b.value)
            expect(c.value).to.equal(6 * 7)

            const log: string[] = []
            a.signal.add(() => log.push(`a = ${a.value}`))
            b.signal.add(() => log.push(`b = ${b.value}`))
            c.signal.add(() => log.push(`c = ${c.value}`))

            // TODO: should the log order be a=2, c=14 to mimic how the values are set?
            a.value = 2
            expect(log).to.deep.equal(["c = 14", "a = 2"])
            log.length = 0

            b.value = 4
            expect(log).to.deep.equal(["c = 8", "b = 4"])
        })
    })
    describe("effect()", () => {
        it("evaluates when one of it's dependencies changes", () => {
            const a = new NumberModel(6)

            const log: number[] = []
            effect(() => log.push(a.value))
            expect(log).to.deep.equal([6])
            a.value = 9
            expect(log).to.deep.equal([6, 9])
        })
        it("is disposed together with its owner", () => {
            const a = new NumberModel(1)
            const owner = new Owner()
            const log: number[] = []
            runWithOwner(owner, () => effect(() => log.push(a.value)))
            expect(a.signal.count).to.equal(1)

            owner.dispose()
            expect(a.signal.count).to.equal(0)

            a.value = 2
            expect(log).to.deep.equal([1])
        })
        it("drops dependencies which are no longer read", () => {
            const flag = new BooleanModel(true)
            const a = new NumberModel(1)
            const b = new NumberModel(2)

            let runs = 0
            effect(() => {
                runs++
                return flag.value ? a.value : b.value
            })
            expect(runs).to.equal(1)
            expect(a.signal.count).to.equal(1)

            flag.value = false
            expect(runs).to.equal(2)
            expect(a.signal.count).to.equal(0)

            a.value = 5
            expect(runs).to.equal(2)
        })
    })
    // TODO: observe not just ValueModel
    // TODO: circular dependencies (this also needs to detect were we write to?)
    // TODO: addDependencyToObserverFor(): create dependency graph here?
    // TODO: cache computed value
    // TODO: test Converter
    // TODO: make Converter drop-in for Model
    // TODO: provide information on what has change (Signal can already do that)
    // TODO: try to use terminology from https://github.com/tc39/proposal-signals
    //   producer
    //   consumer
    //   sink
    //   SignalLink <-> SignalNode
    //  get value(): T {
    //     producerAccessed(node)
    //     return node.value
    //  }
    //  set value(value: T): void {
    //     this._value = value
    //     signalValueChanged(node)
    //  }
})
