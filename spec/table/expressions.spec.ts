import { expect } from 'chai'
import BigNumber from 'bignumber.js'
import { xit } from '../spec'
import { Lexer } from '@toad/util/expressions/Lexer'
import { assignmentExpression, expression } from '@toad/util/expressions/expression'
import { describe, it } from 'vitest'

describe("expressions", function () {
    describe("lexer", function () {
        describe("single token", function () {
            it("1", function () {
                const lexer = new Lexer("1")
                expect(lexer.lex()?.value?.toString()).to.equal("1")
            })
            it("1.9", function () {
                const lexer = new Lexer("1.9")
                expect(lexer.lex()?.value?.toString()).to.equal("1.9")
            })
            it("1e9", function () {
                const lexer = new Lexer("1e9")
                expect(lexer.lex()?.value?.toString()).to.equal("1000000000")
            })
            it("1E9", function () {
                const lexer = new Lexer("1E9")
                expect(lexer.lex()?.value?.toString()).to.equal("1000000000")
            })
            it("+", function () {
                const lexer = new Lexer("+")
                expect(lexer.lex()?.value).to.equal('+')
            })
            it("-", function () {
                const lexer = new Lexer("-")
                expect(lexer.lex()?.value).to.equal('-')
            })
            it("*", function () {
                const lexer = new Lexer("*")
                expect(lexer.lex()?.value).to.equal('*')
            })
            it("/", function () {
                const lexer = new Lexer("/")
                expect(lexer.lex()?.value).to.equal('/')
            })
            it("(", function () {
                const lexer = new Lexer("(")
                expect(lexer.lex()?.value).to.equal('(')
            })
            it(")", function () {
                const lexer = new Lexer(")")
                expect(lexer.lex()?.value).to.equal(')')
            })
            it("A1", function () {
                const lexer = new Lexer("A1")
                expect(lexer.lex()?.value).to.deep.equal([0, 0])
            })
            it("Z9", function () {
                const lexer = new Lexer("Z9")
                expect(lexer.lex()?.value).to.deep.equal([25, 8])
            })
            it("AA10", function () {
                const lexer = new Lexer("AA10")
                expect(lexer.lex()?.value).to.deep.equal([26, 9])
            })
            it("AB13", function () {
                const lexer = new Lexer("AB11")
                expect(lexer.lex()?.value).to.deep.equal([27, 10])
            })
            xit("SUM(<cell>, ...)", function () {
                const lexer = new Lexer(")")
                expect(lexer.lex()?.value).to.equal(')')
            })
            it("? is illegal", function () {
                const lexer = new Lexer("?")
                expect(lexer.lex()).to.be.undefined
            })
        })
        describe("multiple tokens", function () {
            it("1+2", function () {
                const lexer = new Lexer("1+2")
                expect(lexer.lex()?.value?.toString()).to.equal("1")
                expect(lexer.lex()?.value).to.equal('+')
                expect(lexer.lex()?.value?.toString()).to.equal("2")
                expect(lexer.lex()).to.be.undefined
            })
            it(" 1 + 2 ", function () {
                const lexer = new Lexer(" 1 + 2 ")
                expect(lexer.lex()?.value?.toString()).to.equal("1")
                expect(lexer.lex()?.value).to.equal('+')
                expect(lexer.lex()?.value?.toString()).to.equal("2")
                expect(lexer.lex()).to.be.undefined
            })
        })
    })
    describe("parser", function () {
        it("1", function () {
            const tree = assignmentExpression("=1")
            expect(tree?.value?.toString()).to.equal("1")
        })
        it("1+2", function () {
            const tree = assignmentExpression("=1+2")
            expect(tree?.value).to.equal('+')
            expect(tree?.down?.value?.toString()).to.equal("1")
            expect(tree?.down?.next?.value?.toString()).to.equal("2")
        })
        it("1*2", function () {
            const tree = assignmentExpression("=1*2")
            expect(tree?.value).to.equal('*')
            expect(tree?.down?.value?.toString()).to.equal("1")
            expect(tree?.down?.next?.value?.toString()).to.equal("2")
        })
        it("1+2*3", function () {
            const tree = assignmentExpression("=1+2*3")
            expect(tree?.value).to.equal('+')
            expect(tree?.down?.value?.toString()).to.equal("1")
            expect(tree?.down?.next?.value).to.equal('*')
            expect(tree?.down?.next?.down?.value?.toString()).to.equal("2")
            expect(tree?.down?.next?.down?.next?.value?.toString()).to.equal("3")
        })
        it("1*2+3", function () {
            const tree = assignmentExpression("=1*2+3")
            expect(tree?.value).to.equal('+')
            expect(tree?.down?.value).to.equal('*')
            expect(tree?.down?.down?.value?.toString()).to.equal("1")
            expect(tree?.down?.down?.next?.value?.toString()).to.equal("2")
            expect(tree?.down?.next?.value?.toString()).to.equal("3")
        })
        it("(1)", function () {
            const tree = assignmentExpression("=(1)")
            expect(tree?.value?.toString()).to.equal("1")
        })
        it("(1+2)", function () {
            const tree = assignmentExpression("=(1+2)")
            expect(tree?.value).to.equal('+')
            expect(tree?.down?.value?.toString()).to.equal("1")
            expect(tree?.down?.next?.value?.toString()).to.equal("2")
        })
        it("((1+2))", function () {
            const tree = assignmentExpression("=((1+2))")
            expect(tree?.value).to.equal('+')
            expect(tree?.down?.value?.toString()).to.equal("1")
            expect(tree?.down?.next?.value?.toString()).to.equal("2")
        })
        it("(1+2)*3", function () {
            const tree = assignmentExpression("=(1+2)*3")
            expect(tree?.value).to.equal('*')
            expect(tree?.down?.value).to.equal('+')
            expect(tree?.down?.down?.value?.toString()).to.equal("1")
            expect(tree?.down?.down?.next?.value?.toString()).to.equal("2")
            expect(tree?.down?.next?.value?.toString()).to.equal("3")
        })
        it("-1", function () {
            const tree = assignmentExpression("=-1")
            expect(tree?.value).to.equal('-')
            expect(tree?.down?.value?.toString()).to.equal("1")
        })
        it("-1", function () {
            const tree = assignmentExpression("=1+-2")
            expect(tree?.value).to.equal('+')
            expect(tree?.down?.value?.toString()).to.equal("1")
            expect(tree?.down?.next?.value).to.equal('-')
            expect(tree?.down?.next?.down?.value?.toString()).to.equal("2")
        })
    })
    describe("eval", function () {
        it("1+2", function () {
            expect(assignmentExpression("=1+2")?.eval().toNumber()).to.equal(3)
        })
        it("3-2", function () {
            expect(assignmentExpression("=3-2")?.eval().toNumber()).to.equal(1)
        })
        it("2*3", function () {
            expect(assignmentExpression("=2*3")?.eval().toNumber()).to.equal(6)
        })
        it("6/2", function () {
            expect(assignmentExpression("=6/2")?.eval().toNumber()).to.equal(3)
        })
        it("-1", function () {
            expect(assignmentExpression("=-1")!.eval().toNumber()).to.equal(-1)
        })
        it("1+-4", function () {
            expect(assignmentExpression("=1+-4")!.eval().toNumber()).to.equal(-3)
        })
        it("6*2+14/7-3", function () {
            expect(assignmentExpression("=6*2+14/7-3")?.eval().toNumber()).to.equal(11)
        })
        it("0.1+0.2 is exact", function () {
            expect(assignmentExpression("=0.1+0.2")?.eval().toString()).to.equal("0.3")
        })
        it("5-2-1 is left-associative", function () {
            expect(assignmentExpression("=5-2-1")?.eval().toNumber()).to.equal(2)
        })
        it("8/4/2 is left-associative", function () {
            expect(assignmentExpression("=8/4/2")?.eval().toNumber()).to.equal(1)
        })
        it("2*3*4", function () {
            expect(assignmentExpression("=2*3*4")?.eval().toNumber()).to.equal(24)
        })
        it("-(1+2)", function () {
            expect(assignmentExpression("=-(1+2)")?.eval().toNumber()).to.equal(-3)
        })
        it("2*-3", function () {
            expect(assignmentExpression("=2*-3")?.eval().toNumber()).to.equal(-6)
        })
        it("(1+2)*3", function () {
            expect(assignmentExpression("=(1+2)*3")?.eval().toNumber()).to.equal(9)
        })
        it("a cell reference is read from the model", function () {
            const model = { getCell: (col: number, row: number) => ({ _calculatedValue: BigNumber(col * 10 + row + 1) }) } as any
            expect(assignmentExpression("=A1+1")?.eval(undefined, model).toNumber()).to.equal(2)
            expect(assignmentExpression("=C4*2")?.eval(undefined, model).toNumber()).to.equal(48)
        })
        it("a cell reference without a model throws", function () {
            expect(() => assignmentExpression("=A1")?.eval()).to.throw()
        })
    })
    describe("assignmentExpression", function () {
        it("returns undefined when the expression does not start with '='", function () {
            expect(assignmentExpression("1+2")).to.equal(undefined)
        })
        it("returns undefined for an empty string", function () {
            expect(assignmentExpression("")).to.equal(undefined)
        })
    })
    describe("errors", function () {
        it("an operator without a right operand is an error", function () {
            expect(() => expression("1+")).to.throw("unexpected '+'")
        })
        it("a closing parenthesis without an opening one is an error", function () {
            expect(() => expression("1)")).to.throw("unexpected ')'")
        })
        it("a number with more digits than a double keeps them", function () {
            expect(assignmentExpression("=0.12345678901234567890+0")?.eval().toString()).to.equal("0.1234567890123456789")
        })
        it("a malformed number is an error", function () {
            expect(() => new Lexer("1e").lex()).to.throw("malformed number '1e'")
        })
        it("an incomplete formula is an error", function () {
            expect(() => assignmentExpression("=1+")).to.throw("unexpected '+'")
        })
        it("a missing operand after '*' throws", function () {
            expect(() => expression("2*")).to.throw()
        })
        it("a missing ')' throws", function () {
            expect(() => expression("(1")).to.throw()
        })
    })
    describe("dependencies", function () {
        it("A2 + 2 * C4", function () {
            const t = assignmentExpression("=A2+2*C4")
            expect(t?.dependencies()).to.deep.equal([[0, 1], [2, 3]])
        })
    })
})