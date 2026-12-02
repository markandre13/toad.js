import { describe, expect, it } from 'vitest'
import { fit, xit } from '../spec'
import BigNumber from 'bignumber.js'
import type { ExpressionNode } from '@toad/util/expressions/ExpressionNode'
import { evaluate, expression } from '@toad/util/expressions/expression'
import { LengthUnit } from '@toad/appkit/units/LengthModel'
import { VelocityUnit } from '@toad/appkit/units/VelocityModel'
import { AccelerationUnit } from '@toad/appkit/units/AccelerationModel'
import { Lexer } from '@toad/util/expressions/Lexer'

function num(node: ExpressionNode | undefined): number {
    if (node?.value instanceof BigNumber) {
        return node?.value.toNumber()
    }
    throw Error(`${node} is not a number`)
}

describe("expressions", () => {
    describe("lexer", () => {
        describe("single token", () => {
            it("1", () => {
                const lexer = new Lexer("1")
                const n = lexer.lex()?.value as BigNumber
                expect((n as BigNumber).eq(1)).is.true
            })
            it("1.9", () => {
                const lexer = new Lexer("1.9")
                const n = lexer.lex()?.value as BigNumber
                expect((n as BigNumber).eq(1.9)).is.true
            })
            it("1e9", () => {
                const lexer = new Lexer("1e9")
                const n = lexer.lex()?.value as BigNumber
                expect((n as BigNumber).eq(1e9)).is.true
            })
            it("1E9", () => {
                const lexer = new Lexer("1E9")
                const n = lexer.lex()?.value as BigNumber
                expect((n as BigNumber).eq(1e9)).is.true
            })
            it("+", () => {
                const lexer = new Lexer("+")
                expect(lexer.lex()?.value).to.equal('+')
            })
            it("-", () => {
                const lexer = new Lexer("-")
                expect(lexer.lex()?.value).to.equal('-')
            })
            it("*", () => {
                const lexer = new Lexer("*")
                expect(lexer.lex()?.value).to.equal('*')
            })
            it("/", () => {
                const lexer = new Lexer("/")
                expect(lexer.lex()?.value).to.equal('/')
            })
            it("(", () => {
                const lexer = new Lexer("(")
                expect(lexer.lex()?.value).to.equal('(')
            })
            it(")", () => {
                const lexer = new Lexer(")")
                expect(lexer.lex()?.value).to.equal(')')
            })
            it("text", () => {
                const lexer = new Lexer("cm")
                expect(lexer.lex()?.value).to.equal("cm")
            })
        })
        describe("multiple tokens", () => {
            it("1+2", () => {
                const lexer = new Lexer("1+2")
                const a = lexer.lex()?.value as BigNumber
                expect((a as BigNumber).eq(1)).is.true
                expect(lexer.lex()?.value).to.equal('+')
                const b = lexer.lex()?.value as BigNumber
                expect((b as BigNumber).eq(2)).is.true
                expect(lexer.lex()).to.be.undefined
            })
            it(" 1 + 2 ", () => {
                const lexer = new Lexer(" 1 + 2 ")
                const a = lexer.lex()?.value as BigNumber
                expect((a as BigNumber).eq(1)).is.true
                expect(lexer.lex()?.value).to.equal('+')
                const b = lexer.lex()?.value as BigNumber
                expect((b as BigNumber).eq(2)).is.true
                expect(lexer.lex()).to.be.undefined
            })
            it("1cm", () => {
                const lexer = new Lexer("1cm")
                const a = lexer.lex()?.value as BigNumber
                expect((a as BigNumber).eq(1)).is.true
                expect(lexer.lex()?.value).to.equal('cm')
                expect(lexer.lex()).to.be.undefined
            })
        })
    })
    describe("parse", () => {
        it("1", () => {
            const tree = expression("1")
            expect(num(tree)).to.equal(1)
        })
        it("1+2", () => {
            const tree = expression("1+2")
            expect(tree?.value).to.equal('+')
            expect(num(tree?.down)).to.equal(1)
            expect(num(tree?.down?.next)).to.equal(2)
        })
        it("1*2", () => {
            const tree = expression("1*2")
            expect(tree?.value).to.equal('*')
            expect(num(tree?.down)).to.equal(1)
            expect(num(tree?.down?.next)).to.equal(2)
        })
        it("1+2*3", () => {
            const tree = expression("1+2*3")
            expect(tree?.value).to.equal('+')
            expect(num(tree?.down)).to.equal(1)
            expect(tree?.down?.next?.value).to.equal('*')
            expect(num(tree?.down?.next?.down)).to.equal(2)
            expect(num(tree?.down?.next?.down?.next)).to.equal(3)
        })
        it("1*2+3", () => {
            const tree = expression("1*2+3")
            expect(tree?.value).to.equal('+')
            expect(tree?.down?.value).to.equal('*')
            expect(num(tree?.down?.down)).to.equal(1)
            expect(num(tree?.down?.down?.next)).to.equal(2)
            expect(num(tree?.down?.next)).to.equal(3)
        })
        it("(1)", () => {
            const tree = expression("(1)")
            expect(num(tree)).to.equal(1)
        })
        it("(1+2)", () => {
            const tree = expression("(1+2)")
            expect(tree?.value).to.equal('+')
            expect(num(tree?.down)).to.equal(1)
            expect(num(tree?.down?.next)).to.equal(2)
        })
        it("((1+2))", () => {
            const tree = expression("((1+2))")
            expect(tree?.value).to.equal('+')
            expect(num(tree?.down)).to.equal(1)
            expect(num(tree?.down?.next)).to.equal(2)
        })
        it("(1+2)*3", () => {
            const tree = expression("(1+2)*3")
            expect(tree?.value).to.equal('*')
            expect(tree?.down?.value).to.equal('+')
            expect(num(tree?.down?.down)).to.equal(1)
            expect(num(tree?.down?.down?.next)).to.equal(2)
            expect(num(tree?.down?.next)).to.equal(3)
        })
        it("-1", () => {
            const tree = expression("-1")
            expect(tree?.value).to.equal('-')
            expect(num(tree?.down)).to.equal(1)
        })
        it("-1", () => {
            const tree = expression("1+-2")
            expect(tree?.value).to.equal('+')
            expect(num(tree?.down)).to.equal(1)
            expect(tree?.down?.next?.value).to.equal('-')
            expect(num(tree?.down?.next?.down)).to.equal(2)
        })
    })
    describe("evaluate", () => {
        it("'1+' is an error", () => {
            expect(() => evaluate("1+")).to.throw("unexpected '+'")
        })
        it("'1)' is an error", () => {
            expect(() => evaluate("1)")).to.throw("unexpected ')'")
        })
        it("5-2-1 is left-associative", () => {
            expect(evaluate("5-2-1")?.toNumber()).to.equal(2)
        })
        it("8/4/2 is left-associative", () => {
            expect(evaluate("8/4/2")?.toNumber()).to.equal(1)
        })
        it("2*3*4", () => {
            expect(evaluate("2*3*4")?.toNumber()).to.equal(24)
        })
        it("-(1+2)", () => {
            expect(evaluate("-(1+2)")?.toNumber()).to.equal(-3)
        })
        it("0.1+0.2", () => {
            expect(evaluate("0.1+0.2")?.toNumber()).to.equal(0.3)
        })
        it("1+2", () => {
            expect(evaluate("1+2")?.toNumber()).to.equal(3)
        })
        it("3-2", () => {
            expect(evaluate("3-2")?.toNumber()).to.equal(1)
        })
        it("2*3", () => {
            expect(evaluate("2*3")?.toNumber()).to.equal(6)
        })
        it("6/2", () => {
            expect(evaluate("6/2")?.toNumber()).to.equal(3)
        })
        it("-1", () => {
            expect(evaluate("-1")?.toNumber()).to.equal(-1)
        })
        it("1+-4", () => {
            expect(evaluate("1+-4")?.toNumber()).to.equal(-3)
        })
        it("6*2+14/7-3", () => {
            expect(evaluate("6*2+14/7-3")?.toNumber()).to.equal(11)
        })
    })
    describe("expressions with units", () => {
        it("1cm", () => {
            expect(evaluate("1cm", LengthUnit)?.toNumber()).equals(0.01)
        })
        it("42 cm", () => {
            expect(evaluate("42 cm", LengthUnit)?.toNumber()).equals(0.42)
        })
        it("42 m/s", () => {
            expect(evaluate("42 m/s", VelocityUnit)?.toNumber()).equals(42)
        })
        it("3km/h", () => {
            expect(evaluate("3km/h", VelocityUnit)?.toNumber()).equals(3 * 1000 / 3600)
        })
        it("9.81 m/s²", () => {
            expect(evaluate("9.81 m/s²", AccelerationUnit)?.toNumber()).equals(9.81)
        })
        it("9.81 m/s2", () => {
            expect(evaluate("9.81 m/s2", AccelerationUnit)?.toNumber()).equals(9.81)
        })
        it("6/2 is still a division", () => {
            expect(evaluate("6/2", LengthUnit)?.toNumber()).equals(3)
        })
        it("1m + 2cm + 3mm + 4um", () => {
            expect(evaluate("1m + 2cm + 3mm + 4um", LengthUnit)?.toNumber()).equals(1.023004)
        })
    })
})