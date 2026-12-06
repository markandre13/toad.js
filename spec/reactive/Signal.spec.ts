import { expect } from 'chai'
import { Signal } from "@toad/reactive/Signal"
import { describe, it } from 'vitest'

describe("reactivity", () => {
    describe("signal", function () {
        describe("add(...)", function () {
            it("adds observers", function () {
                const signal = new Signal()
                expect(signal.count).to.equal(0)
                signal.add(() => { })
                expect(signal.count).to.equal(1)
                signal.add(() => { })
                expect(signal.count).to.equal(2)
            })
        })
        describe("emit(...)", function () {
            it("emit() calls observers", function () {
                const signal = new Signal()
                let counter = 9
                signal.add(() => ++counter)
                expect(counter).to.equal(9)

                signal.emit()

                expect(counter).to.equal(10)
            })
            it("emit(arg: T) calls observers with the provided argument", function () {
                const signal = new Signal<number>()
                let counter = 7
                signal.add((n: number) => counter += n)
                expect(counter).to.equal(7)

                signal.emit(3)

                expect(counter).to.equal(10)
            })
        })
        describe("remove(...)", function () {
            it("remove(add(...))", function () {
                const signal = new Signal()
                let counter = 9
                const link = signal.add(() => ++counter)

                signal.remove(link)

                signal.emit()
                expect(counter).to.equal(9)
            })
            it("add(..., obj); remove(obj);", function () {
                const signal = new Signal()
                let counter = 9

                const obj = {}
                signal.add(() => ++counter, obj)
                signal.remove(obj)

                signal.emit()
                expect(counter).to.equal(9)
            })
        })
        describe("remove() during emit()", function () {
            it("does not skip the observers after a removed observer", function () {
                const signal = new Signal()
                const id1 = {}
                const log: number[] = []
                signal.add(() => {
                    log.push(1)
                    signal.remove(id1)
                }, id1)
                signal.add(() => log.push(2), {})
                signal.emit()
                expect(log).to.deep.equal([1, 2])
            })
        })
        describe("lock()/unlock()", function () {
            it("multiple triggers() after lock() will result in a single signal at unlock()", function () {
                let signal = new Signal()
                let counter = 0
                signal.add(() => ++counter)

                signal.lock()
                signal.emit()
                signal.emit()
                signal.emit()
                signal.unlock()

                expect(counter).to.equal(1)
            })
        })
        describe("has(id) and remove(id) with several callbacks", function () {
            it("finds and removes only the callback with the given id", function () {
                const signal = new Signal()
                const id1 = {}
                const id2 = {}
                const log: number[] = []
                signal.add(() => log.push(1), id1)
                signal.add(() => log.push(2), id2)
                expect(signal.has(id1)).to.equal(true)
                expect(signal.has(id2)).to.equal(true)
                expect(signal.has({})).to.equal(false)

                signal.remove(id1)
                expect(signal.has(id1)).to.equal(false)
                expect(signal.has(id2)).to.equal(true)
                signal.emit()
                expect(log).to.deep.equal([2])
            })
            it("finds a callback by the object a WeakRef id refers to", function () {
                const signal = new Signal()
                const owner = {}
                signal.add(() => { }, new WeakRef(owner))
                expect(signal.has(owner)).to.equal(true)
                expect(signal.has({})).to.equal(false)
            })
        })
        describe("add() without id", function () {
            it("calls the callback on emit() until it is removed by hand", () => {
                const signal = new Signal()
                let counter = 0
                const callback = () => counter++
                signal.add(callback)
                signal.emit()
                signal.emit()
                expect(counter).to.equal(2)
                expect(signal.count).to.equal(1)
            })
        })
    })
})
