import BigNumber from "bignumber.js"
import type { Unit } from "../../appkit/units/Unit"

/**
 * provides the calculated value of a cell, e.g. a SpreadsheetModel
 */
export interface CellSource {
    getCell(col: number, row: number): { _calculatedValue?: BigNumber }
}

export class ExpressionNode {
    // string: one of the tokens
    // BigNumber: fixed number, optionally followed by a unit
    // number[]: col, row of a cell
    // undefined: error?
    value: string | BigNumber | number[] | undefined
    down?: ExpressionNode
    next?: ExpressionNode
    constructor(value: string | BigNumber | number[] | undefined) {
        this.value = value
    }
    eval(unit?: Unit, cells?: CellSource): BigNumber {
        if (this.value instanceof Array) {
            if (cells === undefined) {
                throw Error(`yikes: no model to get cell [${this.value[0]},${this.value[1]}]`)
            }
            return cells.getCell(this.value[0], this.value[1])._calculatedValue!
        }
        if (this.value instanceof BigNumber) {
            // console.log(`node.value = ${this.value.toNumber()}`)
            if (this.down && this.down.value) {
                if (unit === undefined) {
                    throw Error(`unexpected unit '${this.down.value}'`)
                }
                const symbol = this.down.value as string
                const scale = unit?.symbol2scale.get(symbol)
                if (scale === undefined) {
                    throw Error(`unknown unit '${this.down.value}', expected on of ${Array.of(unit?.symbol2scale.keys()).join(", ")}`)
                }
                return this.value.times(scale)
            }
            return this.value
        }
        switch (this.value) {
            case '+':
                return this.down!.eval(unit, cells).plus(this.down!.next!.eval(unit, cells))
            case '-':
                if (this.down?.next) {
                    return this.down!.eval(unit, cells).minus(this.down!.next!.eval(unit, cells))
                }
                return this.down!.eval(unit, cells).negated()
            case '*':
                return this.down!.eval(unit, cells).times(this.down!.next!.eval(unit, cells))
            case '/':
                return this.down!.eval(unit, cells).div(this.down!.next!.eval(unit, cells))
            default:
                throw Error(`unexpected token '${this.value}'`)
        }
    }
    append(node: ExpressionNode) {
        if (this.down === undefined) {
            this.down = node
        } else {
            let n = this.down
            while (n.next) {
                n = n.next
            }
            n.next = node
        }
    }
    dependencies(deps: Array<Array<number>> = []) {
        if (this.value instanceof Array) {
            deps.push(this.value)
        }
        if (this.next) {
            this.next.dependencies(deps)
        }
        if (this.down) {
            this.down.dependencies(deps)
        }
        return deps
    }
    toString() {
        return this._toString()
    }
    protected _toString(out: string = "\n", indent: number = 0) {
        for (let i = 0; i < indent; ++i) {
            out += "    "
        }
        out += this.value
        out += "\n"
        for (let n = this.down; n; n = n.next) {
            out = n._toString(out, indent + 1)
        }
        return out
    }
}
