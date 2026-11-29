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
export function expression(expr: string): ExpressionNode | undefined {
    const lexer = new Lexer(expr)
    return complete(lexer, additive_expression(lexer))
}
/**
 * the whole input must be consumed, e.g. '1+' or '1)' are errors
 */
function complete(lexer: Lexer, node: ExpressionNode | undefined): ExpressionNode | undefined {
    if (node !== undefined) {
        const rest = lexer.lex()
        if (rest !== undefined) {
            throw Error(`unexpected '${rest.value}'`)
        }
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
    lexer.unlex(n0)
    return undefined
}
function identifier(lexer: Lexer) {
    const n1 = lexer.lex()
    if (typeof n1?.value === "string" && Lexer.isalpha(n1.value)) {
        return n1
    }
    lexer.unlex(n1)
}