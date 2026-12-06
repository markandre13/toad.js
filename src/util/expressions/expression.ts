import BigNumber from 'bignumber.js'
import { ExpressionNode } from './ExpressionNode'
import { Lexer } from './Lexer'
import type { Unit } from '../../appkit/units/Unit'

export function evaluate(expr: string, unit?: Unit): BigNumber | undefined {
    const lexer = new Lexer(expr)
    return complete(lexer, additive_expression(lexer))?.eval(unit)
}
/**
 * a formula starts with '=', e.g. '=A1+2'
 */
export function assignmentExpression(expr: string): ExpressionNode | undefined {
    const lexer = new Lexer(expr)
    const n0 = lexer.lex()
    if (n0 === undefined || n0.value !== '=') {
        return undefined
    }
    return complete(lexer, additive_expression(lexer))
}
/**
 * a formula starting with '=', e.g. '=A1+2', or a plain number, e.g. '5', '-2.5' or '1e3'.
 * Anything else is no formula and no number: undefined.
 */
export function assignmentExpressionOrNumber(expr: string): ExpressionNode | undefined {
    if (expr.trimStart().startsWith('=')) {
        return assignmentExpression(expr)
    }
    try {
        const lexer = new Lexer(expr)
        let n0 = lexer.lex()
        let negative = false
        if (n0?.value === '-') {
            negative = true
            n0 = lexer.lex()
        }
        if (n0 === undefined || !(n0.value instanceof BigNumber)) {
            return undefined
        }
        if (lexer.lex() !== undefined || lexer.i < lexer.str.length) {
            return undefined
        }
        if (negative) {
            n0.value = n0.value.negated()
        }
        return n0
    } catch (e) {
        // not a number, e.g. '1e' or '2nd'
        return undefined
    }
}
/**
 * 'A1' for [0, 0], 'AA10' for [26, 9]
 */
export function cellName(col: number, row: number): string {
    let letters = ""
    let code = col
    while (true) {
        letters = `${String.fromCharCode((code % 26) + 0x41)}${letters}`
        code = Math.floor(code / 26)
        if (code === 0) {
            break
        }
        code -= 1
    }
    return `${letters}${row + 1}`
}

/**
 * replaces the cell references of a formula, e.g. 'A1' in '=A1+2'. The rest of the
 * formula is kept as it is, including its spaces.
 *
 * @param replace returns the text for the cell at (col, row), e.g. 'B2' or '#REF!'
 */
export function replaceCellReferences(expr: string, replace: (col: number, row: number) => string): string {
    const lexer = new Lexer(expr)
    let result = ""
    let copied = 0
    for (;;) {
        const node = lexer.lex()
        if (node === undefined) {
            break
        }
        if (node.value instanceof Array) {
            const end = lexer.i
            const text = expr.substring(0, end).match(/[A-Z]+[0-9]+$/)![0]
            const start = end - text.length
            result += expr.substring(copied, start) + replace(node.value[0], node.value[1])
            copied = end
        }
    }
    return result + expr.substring(copied)
}
export function expression(expr: string): ExpressionNode | undefined {
    const lexer = new Lexer(expr)
    return complete(lexer, additive_expression(lexer))
}
/**
 * the whole input must be consumed, e.g. '1+' or '1)' are errors
 */
function complete(lexer: Lexer, node: ExpressionNode | undefined): ExpressionNode | undefined {
    const rest = lexer.lex()
    if (rest !== undefined) {
        throw Error(`unexpected '${rest.value}'`)
    }
    // the lexer stops at characters it does not know, e.g. the '#' in '#REF!'
    if (lexer.i < lexer.str.length) {
        throw Error(`unexpected '${lexer.str.charAt(lexer.i)}'`)
    }
    return node
}

function additive_expression(lexer: Lexer): ExpressionNode | undefined {
    let left = multiplicative_expression(lexer)
    if (left === undefined) {
        return undefined
    }
    for (;;) {
        const op = lexer.lex()
        if (op === undefined) {
            return left
        }
        if (op.value !== "+" && op.value !== "-") {
            lexer.unlex(op)
            return left
        }
        const right = multiplicative_expression(lexer)
        if (right === undefined) {
            lexer.unlex(op)
            return left
        }
        op.append(left)
        op.append(right)
        left = op
    }
}
function multiplicative_expression(lexer: Lexer): ExpressionNode | undefined {
    let left = unary_expression(lexer)
    if (left === undefined) {
        return undefined
    }
    for (;;) {
        const op = lexer.lex()
        if (op === undefined) {
            return left
        }
        if (op.value !== "*" && op.value !== "/") {
            lexer.unlex(op)
            return left
        }
        const right = unary_expression(lexer)
        if (right === undefined) {
            throw Error(`expexted expression after ${op.value}`)
        }
        op.append(left)
        op.append(right)
        left = op
    }
}
function unary_expression(lexer: Lexer): ExpressionNode | undefined {
    const n0 = lexer.lex()
    if (n0 === undefined) {
        return undefined
    }
    if (n0.value instanceof Array) {
        return n0
    }
    if (n0.value instanceof BigNumber) {
        const n1 = identifier(lexer)
        if (n1 !== undefined) {
            n0.append(n1)
        }
        return n0
    }
    if (n0.value === "(") {
        const n1 = additive_expression(lexer)
        if (n1 === undefined) {
            throw Error("Unexpected end after '(")
        }
        const n2 = lexer.lex()
        if (n2?.value !== ')') {
            throw Error("Excepted ')")
        }
        return n1
    }
    if (n0.value === "-") {
        const n1 = unary_expression(lexer)
        if (n1 !== undefined) {
            n0.append(n1)
            return n0
        }
    }
    if (typeof n0.value === 'string' && Lexer.isupper(n0.value)) {
        const n1 = lexer.lex()
        if (n1?.value === '(') {
            return function_call(n0, lexer)
        }
        lexer.unlex(n1)
    }
    lexer.unlex(n0)
    return undefined
}
/**
 * a function call, e.g. SUM(1, A1:B2), the function's name is already read
 */
function function_call(name: ExpressionNode, lexer: Lexer): ExpressionNode {
    for (;;) {
        const arg = argument(lexer)
        if (arg === undefined) {
            throw Error(`expected an argument of ${name.value}()`)
        }
        name.append(arg)
        const sep = lexer.lex()
        if (sep?.value === ')') {
            return name
        }
        if (sep?.value !== ',') {
            throw Error(`expected ',' or ')' in ${name.value}()`)
        }
    }
}
/**
 * an argument of a function: an expression or a range, e.g. '1+2' or 'A1:B2'
 */
function argument(lexer: Lexer): ExpressionNode | undefined {
    const first = additive_expression(lexer)
    if (first === undefined) {
        return undefined
    }
    const colon = lexer.lex()
    if (colon?.value !== ':') {
        lexer.unlex(colon)
        return first
    }
    const second = lexer.lex()
    if (!(first.value instanceof Array) || !(second?.value instanceof Array)) {
        throw Error(`a range needs two cell references, e.g. A1:B2`)
    }
    const range = new ExpressionNode(':')
    range.append(first)
    range.append(second)
    return range
}
function identifier(lexer: Lexer) {
    const n1 = lexer.lex()
    if (typeof n1?.value === "string" && Lexer.isalpha(n1.value)) {
        return n1
    }
    lexer.unlex(n1)
}