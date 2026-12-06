import BigNumber from "bignumber.js"
import type { Unit } from "../../appkit/units/Unit"

/**
 * provides the calculated value of a cell, e.g. a SpreadsheetModel
 */
export interface CellSource {
    getCell(col: number, row: number): { _calculatedValue?: BigNumber, _inputValue?: string }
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
            return this.cellValue(this.value[0], this.value[1], cells)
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
            case 'SUM':
                return this.sum(unit, cells)
            case ':':
                throw Error(`a range can only be used as argument of a function, e.g. SUM(A1:B2)`)
            default:
                throw Error(`unexpected token '${this.value}'`)
        }
    }
    protected cellValue(col: number, row: number, cells?: CellSource): BigNumber {
        if (cells === undefined) {
            throw Error(`yikes: no model to get cell [${col},${row}]`)
        }
        const cell = cells.getCell(col, row)
        if (cell._calculatedValue !== undefined) {
            return cell._calculatedValue
        }
        // an empty cell counts as 0
        if (cell._inputValue === undefined || cell._inputValue.trim() === "") {
            return new BigNumber(0)
        }
        throw Error(`cell at column ${col}, row ${row} is not a number`)
    }
    protected sum(unit?: Unit, cells?: CellSource): BigNumber {
        let sum = new BigNumber(0)
        for (let arg = this.down; arg !== undefined; arg = arg.next) {
            for (const value of arg.argumentValues(unit, cells)) {
                sum = sum.plus(value)
            }
        }
        return sum
    }
    /**
     * the values of an argument of a function: a range provides the values of all its cells
     */
    protected argumentValues(unit?: Unit, cells?: CellSource): BigNumber[] {
        if (this.value !== ':') {
            return [this.eval(unit, cells)]
        }
        return this.rangeCells().map(([col, row]) => this.cellValue(col, row, cells))
    }
    /**
     * the positions of the cells of a range, e.g. A1:B2
     */
    protected rangeCells(): number[][] {
        const [c0, r0] = this.down!.value as number[]
        const [c1, r1] = this.down!.next!.value as number[]
        const cells: number[][] = []
        for (let row = Math.min(r0, r1); row <= Math.max(r0, r1); ++row) {
            for (let col = Math.min(c0, c1); col <= Math.max(c0, c1); ++col) {
                cells.push([col, row])
            }
        }
        return cells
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
        if (this.value === ':') {
            deps.push(...this.rangeCells())
            return deps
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
