/*
 *  The TOAD JavaScript/TypeScript GUI Library
 *  Copyright (C) 2018-2024 Mark-André Hopf <mhopf@mark13.org>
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

import { CELL_CHANGED, INSERT_COL, INSERT_ROW, REMOVE_COL, REMOVE_ROW, type TableEvent } from "../TableEvent"
import BigNumber from "bignumber.js"
import { GridTableModel } from "./GridTableModel"
import { cellName, replaceCellReferences } from "../../util/expressions/expression"
import { SpreadsheetCell } from "./SpreadsheetCell"

/**
 * where the cell at (col, row) is after the rows or columns of the event were inserted or removed.
 * undefined when the cell itself was removed.
 */
export function movedCell(event: TableEvent, col: number, row: number): [number, number] | undefined {
    switch (event.type) {
        case INSERT_ROW:
            return [col, row >= event.index ? row + event.size : row]
        case REMOVE_ROW:
            if (row < event.index) return [col, row]
            if (row < event.index + event.size) return undefined
            return [col, row - event.size]
        case INSERT_COL:
            return [col >= event.index ? col + event.size : col, row]
        case REMOVE_COL:
            if (col < event.index) return [col, row]
            if (col < event.index + event.size) return undefined
            return [col - event.size, row]
        default:
            return [col, row]
    }
}

function sameValue(a?: BigNumber, b?: BigNumber): boolean {
    if (a === undefined || b === undefined) {
        return a === b
    }
    return a.comparedTo(b) === 0
}

/**
 * A simple spreadsheet.
 *
 * @category Application Model
 */
export class SpreadsheetModel extends GridTableModel<SpreadsheetCell> {
    protected dependencies = new Map<SpreadsheetCell, Set<SpreadsheetCell>>()

    /** formulas to be shown again after rows or columns were inserted or removed */
    protected formulasChanged: SpreadsheetCell[] = []

    constructor(cols: number, rows: number) {
        super(SpreadsheetCell, cols, rows)
        // subscribed before any table does, so the formulas are updated before a table shows the change
        this.signal.add((event) => this.structureChanged(event), this)
    }

    override insertRow(row: number, rowData?: Array<SpreadsheetCell>, rowLength?: number): number {
        const result = super.insertRow(row, rowData, rowLength)
        this.sendFormulasChanged()
        return result
    }
    override removeRow(row: number, count: number = 1): number {
        const result = super.removeRow(row, count)
        this.sendFormulasChanged()
        return result
    }
    override insertColumn(col: number, colData?: Array<SpreadsheetCell>, columnLength?: number): number {
        const result = super.insertColumn(col, colData, columnLength)
        this.sendFormulasChanged()
        return result
    }
    override removeColumn(col: number, count: number = 1): number {
        const result = super.removeColumn(col, count)
        this.sendFormulasChanged()
        return result
    }

    /**
     * The formulas refer to cells by position. When rows or columns are inserted or removed,
     * the cells move and the formulas are rewritten to refer to their new positions.
     * References to removed cells become '#REF!'.
     */
    protected structureChanged(event: TableEvent) {
        switch (event.type) {
            case INSERT_ROW:
            case REMOVE_ROW:
            case INSERT_COL:
            case REMOVE_COL:
                break
            default:
                return
        }
        // the dependencies are keyed by the cell objects and refer to the old positions, so rebuild them
        this.dependencies.clear()
        const formulas: SpreadsheetCell[] = []
        for (const cell of this._data) {
            if (cell === undefined || !cell.isFormula()) {
                continue
            }
            const input = cell._inputValue!
            const moved = this.moveReferences(input, event)
            if (moved !== input) {
                cell.value = moved
            }
            this.observe(cell)
            formulas.push(cell)
        }
        for (const cell of formulas) {
            this.eval(cell, new Set<SpreadsheetCell>())
        }
        this.formulasChanged = formulas
    }

    protected moveReferences(formula: string, event: TableEvent): string {
        try {
            return replaceCellReferences(formula, (col, row) => {
                const moved = movedCell(event, col, row)
                return moved === undefined ? "#REF!" : cellName(moved[0], moved[1])
            })
        } catch (e) {
            // not lexable, e.g. '=1e': the cell shows its error already
            return formula
        }
    }

    protected sendFormulasChanged() {
        const formulas = this.formulasChanged
        this.formulasChanged = []
        for (const cell of formulas) {
            this.sendCellChanged(cell)
        }
    }
    getField(col: number, row: number): string {
        const cell = this.getCell(col, row)
        if (cell === undefined) {
            return ""
        }
        return `${cell.value}`
    }
    setField(col: number, row: number, value: string) {
        // console.log(`SpreadsheetModel.setField(${col}, ${row}, '${value}')`)
        const index = col + row * this._cols
        let cell = this._data[index]
        if (cell === undefined) {
            cell = new SpreadsheetCell(value)
            this._data[col + row * this._cols] = cell
        } else {
            this.unobserve(cell)
            cell.value = value
        }
        this.observe(cell)

        // FIXME: this needs to be done recursivley
        this.eval(cell, new Set<SpreadsheetCell>())
    }

    // FIXME: can we do this without a linear search for the cell coordinates?
    protected sendCellChanged(cell: SpreadsheetCell) {
        let idx = 0
        for (let row = 0; row < this._rows; ++row) {
            for (let col = 0; col < this._cols; ++col) {
                if (cell === this._data[idx++]) {
                    this.signal.emit({ type: CELL_CHANGED, col, row })
                    return
                }
            }
        }
    }

    protected eval(cell: SpreadsheetCell, marks: Set<SpreadsheetCell>) {
        // mark...
        if (marks.has(cell)) {
            marks.forEach((c) => {
                c._error =
                    "Cycle: This formula can't reference its own cell, or depend on another formula that references this cell."
                this.sendCellChanged(c)
            })
            return
        }
        // a formula's error is recalculated, a parse error stays until the input is changed
        const hadError = cell._error !== undefined
        if (cell._error && cell._node !== undefined) {
            cell._error = undefined
        }
        marks.add(cell)

        // (evaluate)
        const oldValue = cell._calculatedValue
        cell.eval(this)
        if (hadError || cell._error !== undefined || !sameValue(oldValue, cell._calculatedValue)) {
            this.sendCellChanged(cell)
        }

        // ...and sweep
        const observers = this.dependencies.get(cell)
        if (observers !== undefined) {
            observers.forEach((observer) => {
                // console.log(`  update observer ${observer._str}`)
                this.eval(observer, marks)
            })
        }
        // marks hold the path of this evaluation only: a cell reached over two paths is no cycle
        marks.delete(cell)
    }

    protected observe(cell: SpreadsheetCell) {
        const dependencies = cell.getDependencies()
        dependencies.forEach((element) => {
            const col = element[0]
            const row = element[1]

            // console.log(`    depends on [${col}, ${row}]`)
            const index = col + row * this._cols
            let dependency = this._data[index]
            if (dependency === undefined) {
                dependency = new SpreadsheetCell()
                this._data[index] = dependency
            }
            let dependents = this.dependencies.get(dependency)
            if (dependents === undefined) {
                dependents = new Set<SpreadsheetCell>()
                this.dependencies.set(dependency, dependents)
            }
            dependents.add(cell)
        })
    }

    protected unobserve(cell: SpreadsheetCell) {
        const dependencies = cell.getDependencies()
        dependencies.forEach((element) => {
            const col = element[0]
            const row = element[1]

            // console.log(`    depends on [${col}, ${row}]`)
            const index = col + row * this._cols
            let dependency = this._data[index]
            if (dependency !== undefined) {
                let dependents = this.dependencies.get(dependency)
                if (dependents !== undefined) {
                    // if (dependency._error) {
                    //     dependency._error = undefined
                    //     this.sendCellChanged(dependency)
                    // }
                    dependents.delete(cell)
                }
            }
        })
    }
}
