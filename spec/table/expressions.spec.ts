import { expect } from 'chai'
import BigNumber from 'bignumber.js'
import { xit } from '../spec'
import { Lexer } from '@toad/util/expressions/Lexer'
import { assignmentExpression, assignmentExpressionOrNumber, cellName, expression, replaceCellReferences } from '@toad/util/expressions/expression'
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
            it(",", function () {
                const lexer = new Lexer(",")
                expect(lexer.lex()?.value).to.equal(',')
            })
            it(":", function () {
                const lexer = new Lexer(":")
                expect(lexer.lex()?.value).to.equal(':')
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

describe("assignmentExpressionOrNumber", function () {
    function numberOf(input: string): string | undefined {
        const node = assignmentExpressionOrNumber(input)
        if (node === undefined) return undefined
        return (node.eval() as BigNumber).toString()
    }
    it("a plain integer is a number", function () {
        expect(numberOf("5")).to.equal("5")
    })
    it("a plain decimal is a number", function () {
        expect(numberOf("2.5")).to.equal("2.5")
    })
    it("a negative number is a number", function () {
        expect(numberOf("-2.5")).to.equal("-2.5")
    })
    it("a number in exponent notation is a number", function () {
        expect(numberOf("1e3")).to.equal("1000")
    })
    it("surrounding spaces are ignored", function () {
        expect(numberOf("  5 ")).to.equal("5")
    })
    it("a formula is parsed as before", function () {
        expect(numberOf("=2+3")).to.equal("5")
    })
    it("text is no number", function () {
        expect(assignmentExpressionOrNumber("hello")).to.be.undefined
    })
    it("text starting with digits is no number", function () {
        expect(assignmentExpressionOrNumber("2nd")).to.be.undefined
    })
    it("a number followed by a unit is no plain number", function () {
        expect(assignmentExpressionOrNumber("5 m")).to.be.undefined
    })
    it("a decimal comma is no number", function () {
        expect(assignmentExpressionOrNumber("1,5")).to.be.undefined
    })
    it("an empty input is no number", function () {
        expect(assignmentExpressionOrNumber("")).to.be.undefined
    })
    it("a malformed number is no number", function () {
        expect(assignmentExpressionOrNumber("1e")).to.be.undefined
    })
    it("an incomplete formula still throws", function () {
        expect(() => assignmentExpressionOrNumber("=1+")).to.throw("unexpected '+'")
    })
    it("a formula with a reference marked as removed throws", function () {
        expect(() => assignmentExpressionOrNumber("=#REF!")).to.throw("unexpected '#'")
    })
    it("a formula with a decimal comma throws instead of ignoring the rest", function () {
        expect(() => assignmentExpressionOrNumber("=1,5")).to.throw("unexpected ','")
    })
})

describe("cellName", function () {
    it("names the first cell A1", function () {
        expect(cellName(0, 0)).to.equal("A1")
    })
    it("names the columns A to Z", function () {
        expect(cellName(2, 4)).to.equal("C5")
        expect(cellName(25, 0)).to.equal("Z1")
    })
    it("continues with AA after Z", function () {
        expect(cellName(26, 9)).to.equal("AA10")
        expect(cellName(701, 0)).to.equal("ZZ1")
    })
})

describe("replaceCellReferences", function () {
    it("replaces each cell reference", function () {
        const shifted = replaceCellReferences("=A1+B2", (col, row) => cellName(col + 1, row))
        expect(shifted).to.equal("=B1+C2")
    })
    it("keeps the formula as it is when nothing changes", function () {
        expect(replaceCellReferences("= A1 * (B2 - 3)", (col, row) => cellName(col, row))).to.equal("= A1 * (B2 - 3)")
    })
    it("keeps spaces and operators", function () {
        expect(replaceCellReferences("=  A1/ 2", () => "C3")).to.equal("=  C3/ 2")
    })
    it("replaces references with more than one letter", function () {
        expect(replaceCellReferences("=AA10*2", () => "#REF!")).to.equal("=#REF!*2")
    })
    it("keeps units and numbers", function () {
        expect(replaceCellReferences("=A1 m+5", () => "C1")).to.equal("=C1 m+5")
    })
    it("passes the position of each reference", function () {
        const seen: string[] = []
        replaceCellReferences("=A1+B2", (col, row) => {
            seen.push(`${col},${row}`)
            return cellName(col, row)
        })
        expect(seen).to.deep.equal(["0,0", "1,1"])
    })
    it("keeps text which is no formula", function () {
        expect(replaceCellReferences("hello", () => "X1")).to.equal("hello")
    })
})

describe("SUM", function () {
    it("adds its numbers", function () {
        expect(expression("SUM(1, 2, 3)")?.eval().toString()).to.equal("6")
    })
    it("accepts a single argument", function () {
        expect(expression("SUM(4)")?.eval().toString()).to.equal("4")
    })
    it("accepts expressions as arguments", function () {
        expect(expression("SUM(1+1, 2*3)")?.eval().toString()).to.equal("8")
    })
    it("can be part of an expression", function () {
        expect(expression("SUM(1, 2)*2")?.eval().toString()).to.equal("6")
    })
    it("without a model, a cell in its arguments throws", function () {
        expect(() => expression("SUM(A1, 2)")?.eval()).to.throw()
    })
    it("without a model, a range in its arguments throws", function () {
        expect(() => expression("SUM(A1:B2)")?.eval()).to.throw()
    })
    it("without arguments is an error", function () {
        expect(() => expression("SUM()")).to.throw("expected an argument of SUM()")
    })
    it("without a closing parenthesis is an error", function () {
        expect(() => expression("SUM(1, 2")).to.throw()
    })
    it("with a comma but no argument after it is an error", function () {
        expect(() => expression("SUM(1,)")).to.throw("expected an argument of SUM()")
    })
    it("a range needs two cell references", function () {
        expect(() => expression("SUM(A1:5)")).to.throw("a range needs two cell references")
    })
    it("a range outside of a function is an error", function () {
        expect(() => expression("A1:B2")).to.throw("unexpected ':'")
    })
    it("a function call is a formula", function () {
        expect(assignmentExpression("=SUM(1, 2)")).not.to.be.undefined
    })
    it("a function without parentheses is an error", function () {
        expect(() => assignmentExpression("=SUM")).to.throw()
    })
})
