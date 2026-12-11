/*
 *  The TOAD JavaScript/TypeScript GUI Library
 *  Copyright (C) 2022, 2025 Mark-André Hopf <mhopf@mark13.org>
 *
 *  This program is free software: you can redistribute it and/or modify
 *  it under the terms of the GNU General Public License as published by
 *  the Free Software Foundation, either version 3 of the License, or
 *  (at your option) any later version.
 *
 *  This program is distributed in the hope that it will be useful,
 *  but WITHOUT ANY WARRANTY; without even the implied warranty of
 *  MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.  See the
 *  GNU General Public License for more details.
 *
 *  You should have received a copy of the GNU General Public License
 *  along with this program.  If not, see <http://www.gnu.org/licenses/>.
 */

import { View } from "../viewkit/View"
import { TableModel } from "./model/TableModel"
import { SelectionModel } from "./model/SelectionModel"
import { EditMode, TableAdapter } from "./adapter/TableAdapter"
import { TablePos } from "./TablePos"
import { TableEditMode } from "./TableEditMode"
import { CELL_CHANGED, INSERT_COL, INSERT_ROW, REMOVE_COL, REMOVE_ROW, type CellChangedEvent, type TableEvent } from "./TableEvent"
import { Animator, type Animation } from "../util/animation"
import { TableAnimation } from "./detail/TableAnimation"
import { InsertRowAnimation } from "./detail/InsertRowAnimation"
import { RemoveRowAnimation } from "./detail/RemoveRowAnimation"
import { InsertColumnAnimation } from "./detail/InsertColumnAnimation"
import { RemoveColumnAnimation } from "./detail/RemoveColumnAnimation"

import { type HTMLElementProps } from "toad.jsx"

import { span, div, text } from "../util/lsx"
import { scrollIntoView } from "../util/scrollIntoView"
import { hasFocus } from "../util/dom"
import { ALL } from "../appkit/Model"
import { Logger } from "../util/logger/Logger"
import txScrollbarCss from "../style/tx-scrollbar.css?inline"
import txTableCss from "./style/tx-table.css?inline"

const txTable = new CSSStyleSheet()
txTable.replaceSync(txTableCss)

const txScrollbar = new CSSStyleSheet()
txScrollbar.replaceSync(txScrollbarCss)

// TABLE ANIMATION
//
// during animation, the table is split into three separate parts
// * the original head/body containing the left/top part of the table
// * a staging area with the rows/columns to be added/removed, which is
//   outside the head/body so that it does not influence the scrollbars
//   and which is benath the head/body so that it can be covered during
//   the animation
// * a split area within the head/body containing the right/bottom part
//   of the table, which will be animatated and influence the scrollbars
//   during animation (to influence the scrollbars we can not use CSS
//   animation, which would've runn on the GPU)

// --spectrum-table-row-background-color-selected
// --spectrum-alias-highlight-selected
// --spectrum-alias-highlight-selected: rgba(20,115,230,0.1); // --tx-global-blue-500 with alias 0.1

export interface CellAdjust {
    width: number
    height: number
}

export function px2int(s: string) {
    return parseInt(s.substring(0, s.length - 2))
}

export function px2float(s: string) {
    return parseFloat(s.substring(0, s.length - 2))
}

function isVisible(e: HTMLElement): boolean {
    if (e.isConnected === false) {
        return false
    }
    if (window.getComputedStyle(e).display === "none") {
        return false
    }
    if (e.parentElement) {
        return isVisible(e.parentElement)
    }
    return true
}

interface TableProps extends HTMLElementProps {
    model?: TableModel
    selectionModel?: SelectionModel
}

/**
 * Table can be used to render
 * * lists (one column/row has width 1)
 * * tables (any column and row size) and
 * * trees (the first column visualizes the tree structure and allows to open/close subtrees)
 *
 * TableModel objects wrap your application's data representation and may include support to
 *   add/remove entries.
 *
 * TableAdapter objects are centrally registered and looked up by Table to render the cells
 *   of specific TableModels.
 *
 * @category View
 */
type GripAxis = "both" | "horizontal" | "vertical"

export class Table extends View {
    static maskColor = `var(--table-background)`
    static splitColor = `var(--table-background)`

    // we can not calculate the layout when the table is not visible, hence we track the
    // visibility

    // when getBoundingClientRect() is used to measure the size of a cell, this
    // includes the padding and border, hence when using this size to set the size
    // of cells, we need to substract padding and border. which is where these
    // constants come in:
    // measured from the stylesheet by measureCellAdjust(), one for body cells, one for each kind of head
    public WIDTH_ADJUST = 0 // left & right: padding and border
    public HEIGHT_ADJUST = 0 // top & bottom: padding and border
    public colHeadAdjust: CellAdjust = { width: 0, height: 0 }
    public rowHeadAdjust: CellAdjust = { width: 0, height: 0 }
    public HANDLE_SIZE = 5
    public HANDLE_SKEW = 3

    // FIXME: this can be improved:
    // * only add tables which are not visible
    // * disable observer when not needed
    // * don't observe the whole tree
    static observer: MutationObserver
    static allTables = new Set<Table>()
    /**
     * debugging aid: give every body cell created by createCell() a random background,
     * which makes the cells moving during animations easier to follow
     */
    static debugCellColors = false
    protected visible = false
    protected prepareInProgress = false
    /**
     * on Safari the layout can not be calculated when the table has not been rendered yet,
     * e.g. it is connected to the DOM but inside a hidden tab.
     * 
     * hence prepareCells() will set layoutPending to true, return and wait to be called again
     */
    private layoutPending = false
    private resizeObserver = new ResizeObserver(() => {
        this.updateResizeGrip()
        if (this.layoutPending && this.isRendered()) {
            this.layoutPending = false
            this.prepareCells()
        }
    })

    logger: Logger

    // test api
    animationDone?: () => void

    // this will be set to lineheight
    minCellHeight!: number
    minCellWidth!: number

    protected editing?: TablePos

    // TODO: friend tabletool, ... should make these getters'n setters
    model?: TableModel
    /**
     * the selection mode and depending on the mode, the currently selected cell/row/column
     */
    selection?: SelectionModel
    protected adapter?: TableAdapter<any>

    protected root: HTMLDivElement // div containing everything else (why not host?)
    protected body: HTMLDivElement
    protected colHeads?: HTMLDivElement
    protected colResizeHandles?: HTMLDivElement
    protected rowHeads?: HTMLDivElement // if set, div containign the row heads
    protected rowResizeHandles?: HTMLDivElement
    protected measure: HTMLDivElement // invisible div used to measure cells

    // for column/row resize
    protected handle?: HTMLSpanElement // if set, the handle between the column/row headers currently grabbed/moved
    protected handleIndex?: number
    protected deltaHandle?: number
    protected deltaSplitBody?: number
    protected deltaColumn?: number
    protected deltaSplitHead?: number
    protected splitBodyOrigin = 0 // row resize: top of splitBody before it is moved by the handle
    protected splitHead?: HTMLDivElement
    protected splitBody?: HTMLDivElement

    // resize grip, shown when the host's CSS resize property is set (see gripAxis())
    protected resizeGrip: HTMLSpanElement
    protected gripStart?: { x: number, y: number, width: number, height: number, axis: GripAxis }

    protected cellsToReset: HTMLSpanElement[] = []

    private animator = new Animator()

    constructor(init?: TableProps) {
        super(init)
        this.logger = Logger.get(Table)
        this.logger.debug("Table::constructor()")

        this.arrangeAllMeasuredInGrid = this.arrangeAllMeasuredInGrid.bind(this)
        this.hostKeyDown = this.hostKeyDown.bind(this)
        this.cellKeyDown = this.cellKeyDown.bind(this)
        this.cellFocus = this.cellFocus.bind(this)
        this.focusIn = this.focusIn.bind(this)
        this.focusOut = this.focusOut.bind(this)
        this.pointerDown = this.pointerDown.bind(this)
        this.doubleClick = this.doubleClick.bind(this)
        this.handleDown = this.handleDown.bind(this)
        this.handleMove = this.handleMove.bind(this)
        this.handleUp = this.handleUp.bind(this)
        this.gripDown = this.gripDown.bind(this)
        this.gripMove = this.gripMove.bind(this)
        this.gripUp = this.gripUp.bind(this)
        this.setHeadingFillerSizeToScrollbarSize = this.setHeadingFillerSizeToScrollbarSize.bind(this)
        this.selectionChanged = this.selectionChanged.bind(this)
        this.modelChanged = this.modelChanged.bind(this)

        this.root = div((this.body = div()))
        this.root.className = "root"
        this.body.className = "body"
        this.measure = div()
        this.measure.classList.add("measure")

        this.resizeGrip = span()
        this.resizeGrip.className = "grip"
        this.resizeGrip.onpointerdown = this.gripDown
        this.resizeGrip.onpointermove = this.gripMove
        this.resizeGrip.onpointerup = this.gripUp

        this.onkeydown = this.hostKeyDown
        this.addEventListener("dblclick", this.doubleClick)
        this.addEventListener("focusin", this.focusIn)
        this.addEventListener("focusout", this.focusOut)

        this.body.onresize = this.setHeadingFillerSizeToScrollbarSize
        this.body.onscroll = () => {
            if (this.animator.current && this.animator.current instanceof TableAnimation) {
                this.animator.current.scrollStaging()
            }
            this.setHeadingFillerSizeToScrollbarSize()
            if (this.colHeads) {
                this.colHeads.scrollLeft = this.body.scrollLeft
                this.colResizeHandles!.scrollLeft = this.body.scrollLeft
                // console.log(`colResizeHandles.scrollLeft=${this.colResizeHandles!.scrollLeft} (${this.body.scrollLeft})`)
            }
            if (this.rowHeads) {
                this.rowHeads.scrollTop = this.body.scrollTop
                this.rowResizeHandles!.scrollTop = this.body.scrollTop
            }
        }
        this.body.onpointerdown = this.pointerDown

        this.attachShadow({ mode: "open", delegatesFocus: true })
        this.shadowRoot!.adoptedStyleSheets = [txTable, txScrollbar]
        this.shadowRoot!.appendChild(this.root)
        this.shadowRoot!.appendChild(this.measure)
        this.shadowRoot!.appendChild(this.resizeGrip)

        // the View constructor calls setModel() before the table is built, see setModel()
        if (init?.model !== undefined) {
            this.setModel(init.model)
        }
        if (init?.selectionModel) {
            this.setModel(init.selectionModel)
        }

        if (Table.observer === undefined) {
            Table.observer = new MutationObserver((_mutations: MutationRecord[], _observer: MutationObserver) => {
                Table.allTables.forEach((table) => {
                    if (isVisible(table)) {
                        this.logger.debug(`Table.observer => table became visible => prepareCells()`)
                        Table.allTables.delete(table)
                        table.prepareCells()
                    }
                })
            })
            Table.observer.observe(document.body, {
                attributes: true,
                subtree: true,
            })
        }
    }

    override connectedCallback(): void {
        this.logger.debug(`Table::connectedCallback()`)
        this.resizeObserver.observe(this)

        if (isVisible(this)) {
            this.logger.debug(`Table::connectedCallback() => is visible => prepareCells()`)
            this.prepareCells()
        } else {
            // when defined as HTML, isVisible() for the parents does not work as they are
            // HTMLElements waiting to be upgraded to our custom elements.
            setTimeout(() => {
                if (isVisible(this)) {
                    this.logger.debug(`Table::connectedCallback() => is visible => prepareCells()`)
                    this.prepareCells()
                } else {
                    this.logger.debug(`Table::connectedCallback() => is not visible => track in Table.allTables`)
                    Table.allTables.add(this)
                }
            }, 0)
        }

        super.connectedCallback()
        if (this.selection === undefined) {
            this.selection = new SelectionModel(TableEditMode.SELECT_CELL)
            this.selection.signal.add(this.selectionChanged, this)
        }
    }

    override disconnectedCallback(): void {
        this.logger.debug(`Table::disconnectedCallback()`)
        Table.allTables.delete(this)
        this.resizeObserver.unobserve(this)
    }

    addStaging(...elements: HTMLElement[]) {
        for (const element of elements) {
            if (element === undefined) {
                continue
            }
            this.root.insertBefore(element, this.root.children[0])
        }
    }

    removeStaging(...elements: HTMLElement[]) {
        for (const element of elements) {
            if (element === undefined) {
                continue
            }
            this.root.removeChild(element)
        }
    }

    hostKeyDown(ev: KeyboardEvent) {
        this.logger.debug(
            `Table::hostKeyDown(ev): ${ev.key}, mode: ${TableEditMode[this.selection!.mode]}, adapter edit mode ${EditMode[this.adapter!.config.editMode]
            }, editing=${this.editing}`
        )
        // console.log(ev)
        if (!this.selection) return
        // FIXME: based on the selection model we could plug in a behaviour class
        switch (this.selection.mode) {
            case TableEditMode.SELECT_ROW:
                {
                    let row = this.selection.value.row
                    switch (ev.key) {
                        case "ArrowDown":
                            if (row + 1 < this.adapter!.rowCount) ++row
                            ev.preventDefault()
                            break
                        case "ArrowUp":
                            if (row > 0) --row
                            ev.preventDefault()
                            break
                    }
                    this.selection.row = row
                }
                break
            case TableEditMode.SELECT_CELL:
                {
                    let pos = { col: this.selection.col, row: this.selection.row }
                    switch (ev.key) {
                        // at the table's border the arrow keys do nothing, but the browser must not scroll a
                        // container instead, so the scrolling is left to scrollIntoView()
                        case "ArrowRight":
                            if (this.editing === undefined && pos.col + 1 < this.adapter!.colCount) {
                                ++pos.col
                                ev.preventDefault()
                                ev.stopPropagation()
                            } else if (this.editing === undefined) {
                                ev.preventDefault()
                            }
                            break
                        case "ArrowLeft":
                            if (this.editing === undefined && pos.col > 0) {
                                --pos.col
                                ev.preventDefault()
                                ev.stopPropagation()
                            } else if (this.editing === undefined) {
                                ev.preventDefault()
                            }
                            break
                        case "ArrowDown":
                            if (pos.row + 1 < this.adapter!.rowCount) {
                                ++pos.row
                                ev.preventDefault()
                                ev.stopPropagation()
                            } else {
                                ev.preventDefault()
                            }
                            break
                        case "ArrowUp":
                            if (pos.row > 0) {
                                --pos.row
                                ev.preventDefault()
                                ev.stopPropagation()
                            } else {
                                ev.preventDefault()
                            }
                            break
                        // case "Tab":
                        //     if (ev.shiftKey) {
                        //         if (pos.col > 0) {
                        //             --pos.col
                        //             ev.preventDefault()
                        //             ev.stopPropagation()
                        //         } else {
                        //             if (pos.row > 0) {
                        //                 pos.col = this.adapter!.colCount - 1
                        //                 --pos.row
                        //                 ev.preventDefault()
                        //                 ev.stopPropagation()
                        //             }
                        //         }
                        //     } else {
                        //         if (pos.col + 1 < this.adapter!.colCount) {
                        //             ++pos.col
                        //             ev.preventDefault()
                        //             ev.stopPropagation()
                        //         } else {
                        //             if (pos.row + 1 < this.adapter!.rowCount) {
                        //                 pos.col = 0
                        //                 ++pos.row
                        //                 ev.preventDefault()
                        //                 ev.stopPropagation()
                        //             }
                        //         }
                        //     }
                        //     break
                        case "Enter":
                            if (this.editing === undefined) {
                                if (this.adapter?.config.editMode === EditMode.EDIT_ON_ENTER) {
                                    this.editCell()
                                }
                            } else {
                                this.saveCell()
                                if (pos.row + 1 < this.adapter!.rowCount) {
                                    ++pos.row
                                    this.selection.value = pos
                                    this.editCell()
                                }
                            }
                            ev.preventDefault()
                            ev.stopPropagation()
                            break
                        // default:
                        //     console.log(ev)
                    }
                    this.selection.value = pos
                }
                break
            case TableEditMode.EDIT_CELL:
                let pos = { col: this.selection.col, row: this.selection.row }
                // FIXME: make up/down key optional, we might have multirow cells
                switch (ev.key) {
                    case "ArrowDown":
                        if (pos.row + 1 < this.adapter!.rowCount) {
                            ++pos.row
                            ev.preventDefault()
                            ev.stopPropagation()
                        } else {
                            ev.preventDefault()
                        }
                        break
                    case "ArrowUp":
                        if (pos.row > 0) {
                            --pos.row
                            ev.preventDefault()
                            ev.stopPropagation()
                        } else {
                            ev.preventDefault()
                        }
                        break
                    case "Enter":
                        if (this.editing === undefined) {
                            if (this.adapter?.config.editMode === EditMode.EDIT_ON_ENTER) {
                                this.editCell()
                            }
                        } else {
                            this.saveCell()

                            this.editCell()

                            // FIXME: make this optional
                            // if (pos.row + 1 < this.adapter!.rowCount) {
                            //     ++pos.row
                            //     this.selection.value = pos
                            //     this.editCell()
                            // }
                        }
                        ev.preventDefault()
                        ev.stopPropagation()
                        break
                }
                this.selection.value = pos
                break
        }
    }

    cellKeyDown(ev: KeyboardEvent) {
        this.logger.debug(`Table::cellKeyDown()`)
        const cell = ev.target as HTMLElement
        // console.log(`### CELL KEYDOWN ${ev.key}, edit=${cell.classList.contains("edit")}, editing=${this.editing !== undefined}`)
        // console.log(cell)
        if (ev.key === "Enter") {
            // console.log(`### CELL ENTER`)
            this.hostKeyDown(ev)
            this.selection?.trigger.emit()
            ev.preventDefault()
            return
        }

        if (!cell.classList.contains("edit") && this.editing === undefined) {
            // console.log(`### CELL SPECIAL`)
            switch (ev.key) {
                case "ArrowDown":
                case "ArrowUp":
                case "ArrowRight":
                case "ArrowLeft":
                case "Tab":
                case "Enter":
                    // either let it bubble or just force it right here:
                    // this.hostKeyDown(ev)
                    // ev.preventDefault()
                    // return
                    break
                default:
                    // console.log("### CELL KEYDOWN PREVENT DEFAULT")
                    if (this.adapter?.config.editMode === EditMode.EDIT_ON_ENTER) {
                        ev.preventDefault()
                    }
            }
        } else {
            // console.log(`### CELL NO SPECIAL`)
        }

        // console.log(`Table.cellKeyDown: ${ev.key}, mode: ${TableEditMode[this.selection!.mode]}`)
        // switch(ev.key) {
        //     case "ArrowDown":
        //     case "ArrowUp":
        //     case "ArrowRight": // FIXME: not when editing
        //     case "ArrowLeft": // FIXME: no when editing
        //     case "Tab":
        //     case "Enter":
        //         this.hostKeyDown(ev)
        //         break
        // }
    }

    cellFocus(event: FocusEvent) {
        this.logger.debug("Table::cellFocus(event)")
        const cell = event.target
        if (cell instanceof HTMLElement) {
            const b = cell.getBoundingClientRect()
            const p = this.clientPosToTablePos(b.x + b.width / 2, b.y + b.height / 2)
            if (p !== undefined) {
                this.selection!.value = p
            }
            if (
                this.selection?.mode === TableEditMode.SELECT_CELL &&
                this.adapter?.config.editMode === EditMode.EDIT_ON_FOCUS
            ) {
                this.editCell()
            }
        }
    }

    focusIn(_event: FocusEvent) {
        // console.log("Table.focusIn()")
    }

    focusOut(_event: FocusEvent) {
        // console.log("Table.focusOut()")
    }

    editCell() {
        const col = this.selection!.value.col
        const row = this.selection!.value.row
        this.logger.debug(`Table.editCell(): cell[${col}, ${row}]`)
        if (this.editing !== undefined) {
            if (this.editing.col === this.selection!.value.col && this.editing.row === this.selection!.value.row) {
                return
            }
        }
        const cell = this.body.children[col + row * this.adapter!.colCount] as HTMLSpanElement
        this.editing = new TablePos(col, row)
        cell.classList.add("edit")
        this.adapter!.editCell(this.editing, cell)
        cell.setAttribute("contenteditable", "")
        cell.focus({ preventScroll: true })
        // cell.onkeydown = this.cellKeyDown
    }

    saveCell() {
        if (this.editing === undefined) {
            return
        }
        const col = this.editing.col
        const row = this.editing.row
        this.logger.debug(`Table::saveCell(): cell[${col}, ${row}]`)
        const cell = this.body.children[col + row * this.adapter!.colCount] as HTMLSpanElement
        // console.log(`save cell ${this.editing.col}, ${this.editing.row}`)
        // cell.onkeydown = null
        cell.classList.remove("edit")
        this.adapter!.saveCell(this.editing, cell)
        if (this.selection?.mode !== TableEditMode.EDIT_CELL) {
            cell.removeAttribute("contenteditable")
        }
        this.editing = undefined
        this.focus()
    }

    pointerDown(_ev: PointerEvent) {
        // console.log("Table.pointerDown()")
        // ev.preventDefault()
        // // this.focus()
        // const pos = this.clientPosToTablePos(ev.clientX, ev.clientY)
        // if (pos === undefined) {
        //     return
        // }
        // this.selection!.value = pos
    }

    doubleClick() {
        this.selection?.trigger.emit()
    }

    /**
     * focus the cell of the current selection (or the table, when there is no such cell)
     */
    focusSelection() {
        const selection = this.selection
        const colCount = this.adapter?.colCount ?? 0
        const cell = selection ? (this.body.children[selection.col + selection.row * colCount] as HTMLElement | undefined) : undefined
        if (cell === undefined) {
            this.focus()
            return
        }
        cell.focus({ preventScroll: true })
    }

    getModel(): TableModel | undefined {
        return this.model
    }

    override setModel(model?: TableModel | SelectionModel): void {
        // called by the View constructor before the table is built (root, logger and
        // selection are not set yet), the constructor sets the models afterwards
        if (this.root === undefined) {
            return
        }
        if (model === undefined) {
            this.logger.debug(`Table::setModel(undefined) => remove all models`)
            if (this.selection) {
                this.selection.signal.remove(this)
            }
            this.model = undefined
            this.selection = new SelectionModel()
            this.selection.signal.add(this.selectionChanged, this)
            //   this.updateView()
            return
        }

        if (model instanceof SelectionModel) {
            this.logger.debug(`Table::setModel(SelectionModel) => set selection model`)
            if (this.selection) {
                this.selection.signal.remove(this)
            }
            this.selection = model
            // this.createSelection()
            this.selection.signal.add(this.selectionChanged, this)
            return
        }

        if (model instanceof TableModel) {
            this.logger.debug(`Table::setModel(TableModel) => set table model`)
            this.model = model
            this.model.signal.add(this.modelChanged, this)
            const adapter = TableAdapter.lookup(model) as new (model: TableModel) => TableAdapter<any>
            try {
                this.adapter = new adapter(model)
            } catch (e) {
                console.log(`Table.setModel(): failed to instantiate table adapter: ${e}`)
                console.log(`setting TypeScript's target to 'es6' might help`)
                throw e
            }
            // this.adapter.setModel(model)
            // this.updateCompact()
            // this.updateView()
            this.prepareCells()
            return
        }
        if ((model as any) instanceof Object) {
            this.logger.debug(
                `Table::setModel(TableModel) => unexpected model of type ${(model as Object).constructor.name}`
            )
            throw Error(`Table.setModel(): unexpected model of type ${(model as Object).constructor.name}`)
        }
    }

    private runStructureAnimation(animation: Animation) {
        this.structureAnimating = true
        this.animator.run(animation)
    }

    /**
     * called when an insert or remove animation has moved the cells into their final place.
     */
    animationFinished() {
        this.structureAnimating = false
        const pending = this.pendingCellChanges
        this.pendingCellChanges = []
        for (const event of pending) {
            this.modelChanged(event)
        }
        if (this.animationDone) {
            this.animationDone()
        }
    }

    selectionChanged() {
        this.logger.debug(
            `Table::selectionChanged(): ${this.selection?.col}, ${this.selection?.row}, mode=${this.selection ? TableEditMode[this.selection!.mode] : "undefined"
            }`
        )
        if (this.model === undefined) {
            return
        }
        if (this.selection === undefined) {
            return
        }
        if (document.activeElement !== this) {
            return
        }
        this.saveCell()
        switch (this.selection.mode) {
            case TableEditMode.EDIT_CELL:
                {
                    const cell = this.body.children[
                        this.selection!.col + this.selection!.row * this.adapter!.colCount
                    ] as HTMLSpanElement
                    // TODO: don't focus on cell in case controll inside the cell was clicked
                    if (!hasFocus(cell)) {
                        cell.focus({ preventScroll: true })
                    }
                    scrollIntoView(cell)
                    if (this.adapter?.config.editMode === EditMode.EDIT_ON_FOCUS) {
                        this.editCell()
                    }
                }
                break
            case TableEditMode.SELECT_CELL:
                // case TableEditMode.SELECT_ROW:
                {
                    // this.log(Log.SELECTION, `Table.createSelection(): mode=EDIT_CELL, selection=${this.selectionModel.col}, ${this.selectionModel.row}`)
                    const cell = this.body.children[
                        this.selection!.col + this.selection!.row * this.adapter!.colCount
                    ] as HTMLSpanElement
                    cell.focus({ preventScroll: true })
                    scrollIntoView(cell)
                }
                break
            case TableEditMode.SELECT_ROW:
                {
                    // this.log(Log.SELECTION, `Table.createSelection(): mode=SELECT_ROW, selection=${this.selectionModel.col}, ${this.selectionModel.row}`)
                    // this.toggleRowSelection(this.selectionModel.value.row, true)
                    const cell = this.body.children[
                        this.selection!.col + this.selection!.row * this.adapter!.colCount
                    ] as HTMLSpanElement
                    cell.focus({ preventScroll: true })
                    scrollIntoView(cell)

                    const colCount = this.model.colCount
                    if (colCount > 1) {
                        // remove previous focus style
                        for (const cell of this.cellsToReset) {
                            cell.classList.remove("focus-row-head")
                            cell.classList.remove("focus-row-middle")
                            cell.classList.remove("focus-row-tail")
                        }
                        this.cellsToReset.length = 0

                        // set row focus style
                        const headCell = this.body.children[
                            this.selection!.row * this.adapter!.colCount
                        ] as HTMLSpanElement
                        headCell.classList.add("focus-row-head")
                        this.cellsToReset.push(headCell)

                        for (let col = 1; col < colCount - 1; ++col) {
                            const middleCell = this.body.children[
                                col + this.selection!.row * this.adapter!.colCount
                            ] as HTMLSpanElement
                            middleCell.classList.add("focus-row-middle")
                            this.cellsToReset.push(middleCell)
                        }

                        const tailCell = this.body.children[
                            colCount - 1 + this.selection!.row * this.adapter!.colCount
                        ] as HTMLSpanElement
                        tailCell.classList.add("focus-row-tail")
                        this.cellsToReset.push(tailCell)
                    }
                }
                break
        }
    }

    /** set while an insert or remove animation runs, the cells are then moved */
    private structureAnimating = false
    /** cell changes which arrived during such an animation */
    private pendingCellChanges: CellChangedEvent[] = []

    modelChanged(event: TableEvent) {
        this.logger.debug(`Table::modelChanged(${event})`)
        if (!isVisible(this) && this.body.children.length === 0) {
            return
        }
        switch (event.type) {
            case CELL_CHANGED:
                if (this.structureAnimating) {
                    // the cells are still at their old position in the DOM
                    this.pendingCellChanges.push(event)
                    break
                }
                {
                    const index = event.col + event.row * this.adapter!.colCount
                    const cell = this.body.children[index]
                    if (cell === undefined) {
                        console.log(
                            `Table::modelChanged(): failed to find cell ${event.col}, ${event.row} (${index}) (body has ${this.body.children.length} children and table has parent ${this.parentElement})`
                        )
                        return
                    }
                    if (cell instanceof HTMLSpanElement) {
                        this.showCell(event, cell)
                    }
                }
                break
            case INSERT_ROW:
                this.runStructureAnimation(new InsertRowAnimation(this, event))
                break
            case REMOVE_ROW:
                this.runStructureAnimation(new RemoveRowAnimation(this, event))
                break
            case INSERT_COL:
                this.runStructureAnimation(new InsertColumnAnimation(this, event))
                break
            case REMOVE_COL:
                this.runStructureAnimation(new RemoveColumnAnimation(this, event))
                break
            case ALL:
                this.rowHeads?.replaceChildren()
                this.rowResizeHandles?.replaceChildren()
                this.colHeads?.replaceChildren()
                this.colResizeHandles?.replaceChildren()
                this.body.replaceChildren()
                this.prepareCells()
                break
            default:
            // console.log(`Table.modelChanged(): ${event} is not implemented`)
        }
    }

    /**
     * whether the table has a size in the layout, unlike isVisible() which only looks at 'display'.
     * e.g. a tab which is still being shown has no size yet.
     */
    isRendered(): boolean {
        const bounds = this.getBoundingClientRect()
        return bounds.width > 0 && bounds.height > 0
    }

    prepareCells() {
        if (this.adapter === undefined) {
            this.logger.debug(`Table::prepareCells(): no adapter => abort`)
            return
        }
        this.root.classList.toggle("seamless", this.adapter.config.seamless)
        this.measure.classList.toggle("seamless", this.adapter.config.seamless)
        // the sizes of an element which is not rendered are not known, e.g. browsers return no
        // padding for it. resizeObserver calls prepareCells() once the table is rendered.
        if (!this.isRendered()) {
            this.logger.debug(`Table::prepareCells(): not rendered => wait for resize`)
            this.layoutPending = true
            return
        }
        this.layoutPending = false
        // measured before the checks below, so that the adjustments are known even when the table is empty
        this.measureCellAdjust()
        if (this.adapter.colCount === 0 || this.adapter.rowCount === 0) {
            this.logger.debug(`Table::prepareCells(): col and/or row count is zero => abort`)
            return
        }

        this.visible = isVisible(this)
        if (!this.visible) {
            this.logger.debug(`Table::prepareCells(): not visible, can not calculate layout => abort`)
            return
        }

        if (this.prepareInProgress) {
            this.logger.debug(`Table::prepareCells(): prepareInProgress => abort`)
            return
        }
        this.prepareInProgress = true

        this.logger.debug(`Table::prepareCells(): start`)

        this.prepareMinCellSize()
        this.prepareColumnHeads()
        this.prepareRowHeads()
        this.prepareBody()

        this.logger.debug(`Table::prepareCells(): finish, schedule arrangeAllMeasuredInGrid()`)
        setTimeout(this.arrangeAllMeasuredInGrid, 0)
    }

    // this method is called once during the initial setup
    arrangeAllMeasuredInGrid() {
        this.logger.debug(`Table::arrangeAllMeasuredInGrid(): begin`)

        this.calculateMinCellSize()

        let { colWidths, colHeadHeight } = this.calculateColumnWidths()
        let { rowHeights, rowHeadWidth } = this.calculateRowHeights()

        this.placeColumnHeads(colWidths, colHeadHeight, rowHeadWidth)
        this.placeRowHeads(rowHeights, colHeadHeight, rowHeadWidth)
        this.placeBody(rowHeadWidth, colHeadHeight)
        this.placeBodyCells(colWidths, rowHeights, colHeadHeight, rowHeadWidth)

        this.setHeadingFillerSizeToScrollbarSize()

        this.prepareInProgress = false
        this.logger.debug(`Table::arrangeAllMeasuredInGrid(): finish`)
    }

    /**
     * the padding and border of a cell, as set by the stylesheet, which is subtracted from
     * a measured size to get the size to store in a cell's style. seamless cells have no border.
     * the probes are not inside the root, hence they get the seamless class themselves.
     */
    measureCellAdjust() {
        const seamless = this.adapter?.config.seamless === true
        const body = this.measureAdjust("", seamless)
        this.WIDTH_ADJUST = body.width
        this.HEIGHT_ADJUST = body.height
        this.colHeadAdjust = this.measureAdjust("col-head", seamless)
        this.rowHeadAdjust = this.measureAdjust("row-head", seamless)
    }

    protected measureAdjust(className: string, seamless: boolean): CellAdjust {
        const cell = span()
        if (className !== "") {
            cell.className = className
        }
        const container = div(cell)
        container.classList.add("measure")
        container.classList.toggle("seamless", seamless)
        this.shadowRoot!.appendChild(container)
        const style = getComputedStyle(cell)
        const adjust = {
            width:
                px2float(style.paddingLeft) + px2float(style.paddingRight) +
                px2float(style.borderLeftWidth) + px2float(style.borderRightWidth),
            height:
                px2float(style.paddingTop) + px2float(style.paddingBottom) +
                px2float(style.borderTopWidth) + px2float(style.borderBottomWidth),
        }
        this.shadowRoot!.removeChild(container)
        return adjust
    }

    /**
     * the adjustment for the cell in the given span, depending on whether it is a
     * body cell, a column head or a row head
     */
    adjustOf(span: HTMLElement): CellAdjust {
        if (span.classList.contains("col-head")) {
            return this.colHeadAdjust
        }
        if (span.classList.contains("row-head")) {
            return this.rowHeadAdjust
        }
        return { width: this.WIDTH_ADJUST, height: this.HEIGHT_ADJUST }
    }

    prepareMinCellSize() {
        this.logger.debug(`Table::prepareMinCellSize()`)
        if (this.minCellHeight !== undefined) {
            return
        }
        const measureLineHeight = span(text("Tg")) // let the adapter provide this
        this.measure.appendChild(measureLineHeight)
    }

    calculateMinCellSize() {
        this.logger.debug(`Table::calculateMinCellSize()`)
        if (this.minCellHeight !== undefined) {
            return
        }
        const measureLineHeight = this.measure.children[0] as HTMLElement
        const b = measureLineHeight.getBoundingClientRect()
        this.minCellWidth = Math.ceil(b.width - this.WIDTH_ADJUST)
        this.minCellHeight = Math.ceil(b.height - this.HEIGHT_ADJUST)
        this.measure.removeChild(measureLineHeight)
    }

    prepareColumnHeads() {
        this.logger.debug(`Table::prepareColumnHeads()`)
        const columnHeaders = new Array(this.adapter!.colCount)
        for (let col = 0; col < this.adapter!.colCount; ++col) {
            const content = this.adapter!.getColumnHead(col)
            if (this.colHeads === undefined && content !== undefined) {
                // FIXME: move out of loop
                this.colHeads = div()
                this.colHeads.className = "cols"
                this.root.appendChild(this.colHeads)
                this.colResizeHandles = div()
                this.colResizeHandles.className = "cols"
                this.root.appendChild(this.colResizeHandles)
            }
            columnHeaders[col] = content
        }
        if (this.colHeads !== undefined) {
            for (let col = 0; col < this.adapter!.colCount; ++col) {
                const cell = span(columnHeaders[col])
                cell.className = "head col-head"
                this.measure.appendChild(cell)
            }
        }
    }

    prepareRowHeads() {
        this.logger.debug(`Table::prepareRowHeads()`)
        let rowHeaders = new Array(this.adapter!.rowCount)
        for (let row = 0; row < this.adapter!.rowCount; ++row) {
            const content = this.adapter!.getRowHead(row)
            if (this.rowHeads === undefined && content !== undefined) {
                this.rowHeads = div()
                this.rowHeads.className = "rows"
                this.root.appendChild(this.rowHeads)
                this.rowResizeHandles = div()
                this.rowResizeHandles.className = "rows"
                this.root.appendChild(this.rowResizeHandles)
            }
            rowHeaders[row] = content
        }
        if (this.rowHeads) {
            for (let row = 0; row < this.adapter!.rowCount; ++row) {
                const cell = span(rowHeaders[row])
                cell.className = "head row-head"
                this.measure.appendChild(cell)
            }
        }
    }

    prepareBody() {
        this.logger.debug(`Table::prepareBody()`)
        for (let row = 0; row < this.adapter!.rowCount; ++row) {
            for (let col = 0; col < this.adapter!.colCount; ++col) {
                const cell = this.createCell()
                this.showCell(new TablePos(col, row), cell)
                this.measure.appendChild(cell)
            }
        }
    }

    createCell() {
        const cell = span()
        cell.onfocus = this.cellFocus
        cell.onkeydown = this.cellKeyDown
        cell.tabIndex = 0
        if (this.selection?.mode === TableEditMode.EDIT_CELL) {
            cell.setAttribute("contenteditable", "")
        }
        if (Table.debugCellColors) {
            cell.style.backgroundColor = `hsl(${Math.random() * 360} 70% 60%)`
        }
        return cell
    }

    setCellSize(span: HTMLSpanElement, x: number, y: number, w: number, h: number) {
        const adjust = this.adjustOf(span)
        span.style.left = `${x}px`
        span.style.top = `${y}px`
        span.style.width = `${w - adjust.width}px`
        span.style.height = `${h - adjust.height}px`
    }

    showCell(pos: TablePos, cell: HTMLSpanElement) {
        this.adapter!.showCell(pos, cell)

        // in case there are children, we may not edit inline and the children may need a non-transparent caret
        if (cell.children.length !== 0) {
            cell.style.caretColor = "currentcolor"
        }
    }

    calculateRowHeights() {
        this.logger.debug(`Table::calculateRowHeights()`)
        let idx = this.colHeads ? this.adapter!.colCount : 0
        let rowHeadWidth = 0
        const rowHeights = Array<number>(this.adapter!.rowCount)
        if (this.rowHeads) {
            for (let row = 0; row < this.adapter!.rowCount; ++row) {
                const child = this.measure.children[idx++]
                const bounds = child.getBoundingClientRect()
                rowHeights[row] = Math.max(bounds.height, this.minCellHeight)
                rowHeadWidth = Math.max(rowHeadWidth, bounds.width)
            }
        } else {
            rowHeights.fill(this.minCellHeight)
        }

        // calculate body row heights
        idx = (this.colHeads ? this.adapter!.colCount : 0) + (this.rowHeads ? this.adapter!.rowCount : 0)
        for (let row = 0; row < this.adapter!.rowCount; ++row) {
            let rh = rowHeights[row]
            for (let col = 0; col < this.adapter!.colCount; ++col) {
                const child = this.measure.children[idx + col + row * this.adapter!.colCount] as HTMLSpanElement
                const bounds = child.getBoundingClientRect()
                rh = Math.max(rh, bounds.height)
                // console.log(`[${col},${row}] -> ${bounds.width}, ${bounds.height}`)
            }
            rowHeights[row] = Math.ceil(rh)
        }

        rowHeadWidth = Math.ceil(rowHeadWidth)
        return { rowHeights, rowHeadWidth }
    }

    calculateColumnWidths(withinBody = false) {
        this.logger.debug(`Table::calculateColumnWidths(withinBody = ${withinBody})`)
        // header
        let colHeadHeight = 0
        const colWidths = Array<number>(this.adapter!.colCount)
        if (this.colHeads) {
            for (let col = 0; col < this.adapter!.colCount; ++col) {
                const child = this.measure.children[col]
                const bounds = child.getBoundingClientRect()
                colWidths[col] = Math.max(bounds.width, this.minCellWidth)
                colHeadHeight = Math.max(colHeadHeight, bounds.height)
            }
        } else {
            colWidths.fill(this.minCellWidth)
        }
        colHeadHeight = Math.ceil(colHeadHeight)

        // body
        let idxStart
        if (withinBody) {
            idxStart = 0
        } else {
            idxStart = (this.colHeads ? this.adapter!.colCount : 0) + (this.rowHeads ? this.adapter!.rowCount : 0)
        }
        for (let col = 0; col < this.adapter!.colCount; ++col) {
            let cw = colWidths[col]
            for (let row = 0; row < this.adapter!.rowCount; ++row) {
                let child
                let idx = idxStart + col + row * this.adapter!.colCount
                if (withinBody) {
                    child = this.body.children[idx] as HTMLSpanElement
                } else {
                    child = this.measure.children[idx] as HTMLSpanElement
                }
                const bounds = child.getBoundingClientRect()
                cw = Math.max(cw, bounds.width)
            }
            colWidths[col] = Math.ceil(cw)
        }
        return { colWidths, colHeadHeight }
    }

    placeColumnHeads(colWidths: number[], colHeadHeight: number, rowHeadWidth: number) {
        this.logger.debug(`Table::placeColumnHeads(...)`)
        // move and place column heads
        if (this.colHeads === undefined) {
            return
        }
        const overlap = this.adapter!.config.seamless ? 0 : 1
        let x = 0
        for (let col = 0; col < this.adapter!.colCount; ++col) {
            const child = this.measure.children[0] as HTMLSpanElement
            this.setCellSize(child, x, 0, colWidths[col], colHeadHeight)
            this.colHeads.appendChild(child)
            x += colWidths[col] - overlap
        }

        let filler = span()
        filler.classList.add("head", "col-head")
        filler.classList.add("fill")
        filler.style.left = `${x}px`
        filler.style.top = `0`
        filler.style.width = `256px`
        filler.style.height = `${colHeadHeight}px`
        this.colHeads.appendChild(filler)

        // if resizeableColumns
        this.colResizeHandles!.style.left = `${rowHeadWidth}px`
        this.colResizeHandles!.style.height = `${colHeadHeight}px`
        x = -this.HANDLE_SKEW
        for (let col = 0; col < this.adapter!.colCount; ++col) {
            x += colWidths[col] - overlap
            const handle = this.createHandle(col, x, 0, this.HANDLE_SIZE, colHeadHeight)
            this.colResizeHandles!.appendChild(handle)
        }

        x += this.HANDLE_SIZE // handle width
        filler = span()
        filler.classList.add("head", "col-head")
        filler.classList.add("fill")
        filler.style.left = `${x}px`
        filler.style.top = `0`
        filler.style.width = `256px`
        filler.style.height = `${colHeadHeight}px`
        this.colResizeHandles!.appendChild(filler)
    }

    placeRowHeads(rowHeights: number[], colHeadHeight: number, rowHeadWidth: number) {
        this.logger.debug(`Table::placeRowHeads(...)`)
        if (this.rowHeads === undefined) {
            return
        }
        const overlap = this.adapter!.config.seamless ? 0 : 1
        let y = 0
        for (let row = 0; row < this.adapter!.rowCount; ++row) {
            const child = this.measure.children[0] as HTMLSpanElement
            this.setCellSize(child, 0, y, rowHeadWidth, rowHeights[row])
            this.rowHeads.appendChild(child)
            y += rowHeights[row] - overlap
        }

        let filler = span()
        filler.classList.add("head", "row-head")
        filler.classList.add("fill")
        filler.style.left = `0`
        filler.style.top = `${y}px`
        filler.style.width = `${rowHeadWidth}px`
        filler.style.height = `256px`
        this.rowHeads.appendChild(filler)

        // if resizeableRows
        this.rowResizeHandles!.style.top = `${colHeadHeight}px`
        this.rowResizeHandles!.style.width = `${rowHeadWidth}px`
        y = -this.HANDLE_SKEW
        for (let row = 0; row < this.adapter!.rowCount; ++row) {
            y += rowHeights[row] - overlap
            const rowHandle = this.createHandle(row, 0, y, rowHeadWidth, this.HANDLE_SIZE)
            this.rowResizeHandles!.appendChild(rowHandle)
        }

        y += this.HANDLE_SIZE // handle width
        filler = span()
        filler.classList.add("head", "row-head")
        filler.classList.add("fill")
        filler.style.left = `0`
        filler.style.top = `${y}px`
        filler.style.width = `${rowHeadWidth}px`
        filler.style.height = `256px`
        this.rowResizeHandles!.appendChild(filler)
    }

    private placeBody(rowHeadWidth: number, colHeadHeight: number) {
        this.logger.debug(`Table::placeBody(...)`)
        const overlap = this.adapter?.config.seamless ? 0 : 1
        if (this.colHeads !== undefined) {
            this.colHeads.style.height = `${colHeadHeight}px`
            this.colHeads.style.left = `${rowHeadWidth - (this.rowHeads == null ? 0 : overlap)}px`
        }
        if (this.rowHeads !== undefined) {
            this.rowHeads.style.width = `${rowHeadWidth}px`
            this.rowHeads.style.top = `${colHeadHeight - (this.colHeads == null ? 0 : overlap)}px`
        }

        rowHeadWidth -= overlap
        colHeadHeight -= overlap
        if (rowHeadWidth < 0) {
            rowHeadWidth = 0
        }
        if (colHeadHeight < 0) {
            colHeadHeight = 0
        }
        this.body.style.left = `${rowHeadWidth}px`
        this.body.style.top = `${colHeadHeight}px`

        return { rowHeadWidth, colHeadHeight }
    }

    placeBodyCells(colWidths: number[], rowHeights: number[], _colHeadHeight: number, _rowHeadWidth: number) {
        this.logger.debug(`Table::placeBodyCells(...)`)
        const overlap = this.adapter!.config.seamless ? 0 : 1

        let y = 0
        for (let row = 0; row < this.adapter!.rowCount; ++row) {
            let x = 0
            for (let col = 0; col < this.adapter!.colCount; ++col) {
                const child = this.measure.children[0] as HTMLSpanElement
                this.setCellSize(child, x, y, colWidths[col], rowHeights[row])
                this.body.appendChild(child)
                x += colWidths[col] - overlap
            }
            y += rowHeights[row] - overlap
        }
    }

    createHandle(idx: number, x: number, y: number, w: number, h: number) {
        const handle = span()
        handle.className = "handle"
        handle.style.left = `${x}px`
        handle.style.top = `${y}px`
        handle.style.width = `${w}px`
        handle.style.height = `${h}px`
        handle.dataset["idx"] = `${idx}`
        handle.onpointerdown = this.handleDown
        handle.onpointermove = this.handleMove
        handle.onpointerup = this.handleUp
        return handle
    }

    //
    // Table Resize (grip)
    //

    // the axes the host may be resized along, as set by the CSS resize property
    protected gripAxis(): GripAxis | undefined {
        const resize = getComputedStyle(this).resize
        return resize === "both" || resize === "horizontal" || resize === "vertical" ? resize : undefined
    }

    protected updateResizeGrip() {
        const axis = this.gripAxis()
        this.resizeGrip.style.display = axis === undefined ? "none" : ""
        this.resizeGrip.className = axis === undefined ? "grip" : `grip ${axis}`
    }

    protected gripDown(ev: PointerEvent) {
        const axis = this.gripAxis()
        if (axis === undefined) {
            return
        }
        ev.preventDefault()
        const style = getComputedStyle(this)
        this.gripStart = {
            x: ev.clientX,
            y: ev.clientY,
            width: parseFloat(style.width),
            height: parseFloat(style.height),
            axis,
        }
        this.resizeGrip.setPointerCapture(ev.pointerId)
    }

    protected gripMove(ev: PointerEvent) {
        const start = this.gripStart
        if (start === undefined) {
            return
        }
        if (start.axis !== "vertical") {
            this.style.width = `${Math.max(0, start.width + ev.clientX - start.x)}px`
        }
        if (start.axis !== "horizontal") {
            this.style.height = `${Math.max(0, start.height + ev.clientY - start.y)}px`
        }
    }

    protected gripUp(_ev: PointerEvent) {
        this.gripStart = undefined
    }

    //
    // Column/Row Resize
    //

    protected handleDown(ev: PointerEvent) {
        ev.preventDefault()
        this.handle = ev.target as HTMLSpanElement
        this.handleIndex = parseInt(this.handle.dataset["idx"]!) + 1
        this.handle.setPointerCapture(ev.pointerId)

        const isColumn = this.handle.parentElement === this.colResizeHandles
        if (isColumn) {
            this.deltaHandle = ev.clientX - px2int(this.handle.style.left)
            this.deltaSplitBody = ev.clientX
            this.deltaSplitHead = ev.clientX - px2float(this.body.style.left)
            const cell = this.colHeads!.children[this.handleIndex - 1] as HTMLSpanElement
            this.deltaColumn = ev.clientX - px2float(cell.style.width)
            this.splitVertical(this.handleIndex!)
        } else {
            this.deltaHandle = ev.clientY - px2float(this.handle.style.top)
            this.deltaSplitBody = ev.clientY
            this.deltaSplitHead = ev.clientY - px2float(this.body.style.top)
            const cell = this.rowHeads!.children[this.handleIndex - 1] as HTMLSpanElement
            this.deltaColumn = ev.clientY - px2float(cell.style.height)
            this.splitHorizontal(this.handleIndex!)
            this.splitBodyOrigin = px2float(this.splitBody!.style.top) || 0
        }
    }

    protected handleMove(ev: PointerEvent) {
        if (this.handle === undefined) {
            return
        }

        const isColumn = this.handle.parentElement === this.colResizeHandles
        if (isColumn) {
            let clientX = ev.clientX
            const xLimit = this.deltaColumn! + 8
            if (clientX < xLimit) {
                clientX = xLimit
            }
            this.handle!.style.left = `${clientX - this.deltaHandle!}px`
            this.splitHead!.style.left = `${clientX - this.deltaSplitHead!}px`
            this.splitBody!.style.left = `${clientX - this.deltaSplitBody!}px`
            const h = this.handleIndex!
                // adjust col head width
                ; (this.colHeads!.children[h - 1] as HTMLSpanElement).style.width = `${clientX - this.deltaColumn!}px`
            // adjust row cells width
            for (let row = 0; row < this.adapter!.rowCount; ++row) {
                ; (this.body.children[h - 1 + row * h] as HTMLSpanElement).style.width = `${clientX - this.deltaColumn!
                    }px`
            }
        } else {
            let clientY = ev.clientY
            const yLimit = this.deltaColumn! + 8
            if (clientY < yLimit) {
                clientY = yLimit
            }
            this.handle!.style.top = `${clientY - this.deltaHandle!}px`
            this.splitHead!.style.top = `${clientY - this.deltaSplitHead!}px`
            this.splitBody!.style.top = `${this.splitBodyOrigin + clientY - this.deltaSplitBody!}px`
            const h = this.handleIndex!
                // adjust row head height
                ; (this.rowHeads!.children[h - 1] as HTMLSpanElement).style.height = `${clientY - this.deltaColumn!}px`
            // adjust row cells height
            let idx = (h - 1) * this.adapter!.colCount
            for (let col = 0; col < this.adapter!.colCount; ++col) {
                ; (this.body.children[idx + col] as HTMLSpanElement).style.height = `${clientY - this.deltaColumn!}px`
            }
        }
    }

    protected handleUp(ev: PointerEvent) {
        if (this.handle === undefined) {
            return
        }
        this.handleMove(ev)
        const isColumn = this.handle.parentElement === this.colResizeHandles
        if (isColumn) {
            let clientX = ev.clientX
            const xLimit = this.deltaColumn! + 8
            if (clientX < xLimit) {
                clientX = xLimit
            }
            this.joinVertical(this.handleIndex!, clientX - this.deltaSplitBody!)
        } else {
            let clientY = ev.clientY
            const yLimit = this.deltaColumn! + 8
            if (clientY < yLimit) {
                clientY = yLimit
            }
            this.joinHorizontal(this.handleIndex!, clientY - this.deltaSplitBody!)
        }
        this.handle = undefined
    }

    // move all rows in body into splitBody, starting with row splitRow
    // splitRow refers to the actual display, not to the model
    splitVerticalNew(splitCol: number) {
        this.logger.debug(`Table.splitVerticalNew(splitCol = ${splitCol})`)
        this.splitHeadVertical(splitCol)
        this.splitBodyVertical(splitCol)
    }

    splitHeadVertical(splitCol: number) {
        this.logger.debug(`Table.splitHeadVertical(splitCol = ${splitCol})`)
        if (this.colHeads === undefined) {
            return
        }
        const overlap = this.adapter!.config.seamless ? 0 : 1
        this.splitHead = div()
        this.splitHead.className = "splitBody colHack" // FIXME: splitHead?
        this.splitHead.style.top = `0`
        this.splitHead.style.bottom = `0`
        this.splitHead.style.backgroundColor = Table.splitColor
        const idx = splitCol
        if (this.body.children.length === 0) {
            this.splitHead.style.left = `0px`
            this.splitHead.style.width = `1px`
        } else {
            if (idx < this.colHeads.children.length) {
                // console.log(`  split at existing row`)
                let cell = this.colHeads.children[idx] as HTMLSpanElement
                let width = 0
                const left = px2float(cell.style.left)
                while (idx < this.colHeads.children.length) {
                    cell = this.colHeads.children[idx] as HTMLSpanElement
                    // if (!cell.classList.contains("head")) {
                    //     continue
                    // }
                    const b = cell.getBoundingClientRect()
                    width += b.width - overlap
                    let x = px2float(cell.style.left)
                    cell.style.left = `${x - left}px`
                    this.splitHead.appendChild(cell)
                }
                if (this.adapter!.config.seamless) {
                    // FIXME: Why do I do this??? And only for the head?
                    width += overlap
                }
                this.splitHead.style.left = `${left}px`
                this.splitHead.style.width = `${width}px`
            } else {
                let cell = this.colHeads.children[this.body.children.length - 1] as HTMLSpanElement
                let b = cell.getBoundingClientRect()
                let left = px2float(cell.style.left) + b.width - overlap
                this.splitHead.style.left = `${left}px`
                this.splitHead.style.width = `1px`
            }
        }
        this.colHeads.appendChild(this.splitHead)
    }

    splitBodyVertical(splitCol: number) {
        this.logger.debug(`Table.splitBodyVertical(splitCol=${splitCol})`)
        const overlap = this.adapter!.config.seamless ? 0 : 1
        this.splitBody = div()
        this.splitBody.className = "splitBody"
        this.splitBody.style.top = `0`
        this.splitBody.style.bottom = `0`
        this.splitBody.style.backgroundColor = Table.splitColor
        if (this.body.children.length === 0) {
            this.splitBody.style.left = `0px`
            this.splitBody.style.width = `1px` // with 1px the split body will affect the scrollbars, with 0px it won't
        } else {
            const previousColCount = this.body.children.length / this.adapter!.rowCount

            // if (this.splitHead !== undefined) {
            //     for (let i = 0; i < splitBodyColumns; ++i) {
            //         this.splitHead.appendChild(this.colHeads!.children[splitColumn])
            //     }
            //     // clone the filler
            //     this.splitHead.appendChild(this.colHeads!.children[this.colHeads!.children.length - 1].cloneNode())
            // }

            // move cells into splitBody and align them to the left
            if (splitCol < previousColCount) {
                let cell = this.body.children[splitCol] as HTMLSpanElement
                const left = px2float(cell.style.left)
                let width = 0
                const colsInBody = this.body.children.length / this.adapter!.rowCount
                const colsToSplit = colsInBody - splitCol
                let idx = splitCol
                for (let row = 0; row < this.adapter!.rowCount; ++row) {
                    for (let col = 0; col < colsToSplit; ++col) {
                        cell = this.body.children[idx] as HTMLSpanElement
                        if (row === 0) {
                            const b = cell.getBoundingClientRect()
                            width += b.width - overlap
                        }
                        cell.style.left = `${px2float(cell.style.left) - left}px`
                        this.splitBody.appendChild(cell)
                    }
                    idx += splitCol
                }
                this.splitBody.style.left = `${left}px`
                this.splitBody.style.width = `${width}px`
            } else {
                // split after last column
                let cell = this.body.children[this.body.children.length - 1] as HTMLSpanElement
                let boundary = cell.getBoundingClientRect()
                let left = px2float(cell.style.left) + boundary.width - overlap
                this.splitBody.style.left = `${left}px`
                this.splitBody.style.width = `1px`
            }

            // THE NEW SPLIT HORIZONTAL CODE
            // const oldColumnCount = 2
            // if (splitCol < oldColumnCount) {
            //     const idx = splitCol
            //     // console.log(`  split at existing column`)
            //     let cell = this.body.children[idx] as HTMLSpanElement
            //     let col = this.adapter!.colCount
            //     let height = 0
            //     const left = px2float(cell.style.left)

            //     while (idx < this.body.children.length) {
            //         cell = this.body.children[idx] as HTMLSpanElement
            //         --col
            //         if (col === 0) {
            //             const b = cell.getBoundingClientRect()
            //             height += b.height - overlap
            //             col = this.adapter!.colCount
            //         }
            //         cell.style.left = `${px2float(cell.style.left) - left}px`
            //         this.splitBody.appendChild(cell)
            //     }
            //     height += overlap
            //     this.splitBody.style.top = `${left}px`
            //     this.splitBody.style.height = `${height}px`
            // } else {
            //     // split after last column
            //     let cell = this.body.children[this.body.children.length - 1] as HTMLSpanElement
            //     let b = cell.getBoundingClientRect()
            //     let top = px2float(cell.style.top) + b.height - overlap
            //     this.splitBody.style.top = `${top}px`
            //     this.splitBody.style.height = `1px`
            // }
        }
        this.body.appendChild(this.splitBody)
    }

    // create 'splitBody' and move the right half of 'body' into it to begin animation
    // TODO: split/join only the visible area
    splitVertical(splitColumn: number, extra: number = 0) {
        this.logger.debug(`Table::splitVertical(splitColumn=${splitColumn}, extra=${extra})`)
        // initialize splitHead
        if (this.colHeads !== undefined) {
            this.splitHead = div()
            this.splitHead.className = "cols"
            this.splitHead.style.left = this.colHeads!.style.left
            this.splitHead.style.height = this.colHeads!.style.height
            this.root.appendChild(this.splitHead)
            setTimeout(() => {
                this.splitHead!.scrollTop = this.colHeads!.scrollTop
                this.splitHead!.scrollLeft = this.colHeads!.scrollLeft
            }, 0)
        }

        // initialize splitBody
        this.splitBody = div()
        this.splitBody.className = "splitBody"
        const b = this.body.getBoundingClientRect()
        this.splitBody.style.width = `${b.width}px`
        this.splitBody.style.height = `${b.height}px`

        this.body.appendChild(this.splitBody)

        // move the heads into splitHead
        // const handle = this.handleIndex!
        const bodyWidth = splitColumn
        const splitBodyColumns = this.adapter!.colCount - splitColumn + extra

        if (this.splitHead !== undefined) {
            for (let i = 0; i < splitBodyColumns; ++i) {
                this.splitHead.appendChild(this.colHeads!.children[splitColumn])
            }
            // clone the filler
            this.splitHead.appendChild(this.colHeads!.children[this.colHeads!.children.length - 1].cloneNode())
        }

        // move cells into splitBody
        let idx = splitColumn
        for (let row = 0; row < this.adapter!.rowCount; ++row) {
            for (let col = 0; col < splitBodyColumns; ++col) {
                this.splitBody.appendChild(this.body.children[idx])
            }
            idx += bodyWidth
        }
    }

    // move 'splitBody' back into 'body' to end animation
    joinVertical(splitCol: number, delta: number, extra: number = 0, colCount?: number, rowCount?: number) {
        this.logger.debug(
            `Table::joinVertical(splitCol=${splitCol}, delta=${delta}, extra=${extra}, colCount = ${colCount}, rowCount = ${rowCount})`
        )
        if (colCount === undefined) {
            colCount = this.adapter!.colCount
        }
        if (rowCount === undefined) {
            rowCount = this.adapter!.rowCount
        }

        const splitBodyColumns = colCount - splitCol + extra
        let idx = splitCol - extra

        if (this.colHeads !== undefined) {
            // move column headers back and adjust their positions
            const filler = this.colHeads!.children[this.colHeads!.children.length - 1] as HTMLSpanElement
            for (let col = 0; col < splitBodyColumns; ++col) {
                const cell = this.splitHead!.children[0] as HTMLSpanElement
                const left = px2float(cell.style.left)
                cell.style.left = `${left + delta}px`
                this.colHeads!.insertBefore(cell, filler)
            }
            const fillerLeft = filler.style.left
            const left = px2float(fillerLeft)
            filler.style.left = `${left + delta}px`

            // adjust handles and filler on the right
            for (let col = idx; col <= colCount; ++col) {
                const cell = this.colResizeHandles!.children[col] as HTMLSpanElement
                const left = px2float(cell.style.left)
                cell.style.left = `${left + delta}px`
            }
        }

        for (let row = 0; row < rowCount; ++row) {
            let beforeChild = this.body.children[idx] as HTMLSpanElement
            for (let col = 0; col < splitBodyColumns; ++col) {
                const cell = this.splitBody!.children[0] as HTMLSpanElement
                const left = px2float(cell.style.left)
                cell.style.left = `${left + delta}px`
                this.body.insertBefore(cell, beforeChild)
            }
            idx += colCount
        }

        if (this.colHeads !== undefined) {
            this.root.removeChild(this.splitHead!)
            this.splitHead = undefined
        }
        this.body.removeChild(this.splitBody!)
        this.splitBody = undefined
    }

    // move all rows in body into splitBody, starting with row splitRow
    // splitRow refers to the actual display, not to the model
    splitHorizontalNew(splitRow: number) {
        this.logger.debug(`Table.splitHorizontalNew(splitRow = ${splitRow})`)
        this.splitHeadHorizontal(splitRow)
        this.splitBodyHorizontal(splitRow)
    }

    splitHeadHorizontal(splitRow: number) {
        this.logger.debug(`Table.splitHeadHorizontal(splitRow = ${splitRow})`)
        if (this.rowHeads === undefined) {
            return
        }
        const overlap = this.adapter!.config.seamless ? 0 : 1
        this.splitHead = div()
        this.splitHead.className = "splitBody" // FIXME: splitHead?
        this.splitHead.style.left = `0`
        this.splitHead.style.right = `0`
        this.splitHead.style.backgroundColor = Table.splitColor
        const idx = splitRow
        if (this.body.children.length === 0) {
            this.splitHead.style.top = `0px`
            this.splitHead.style.height = `1px`
        } else {
            if (idx < this.rowHeads.children.length) {
                // console.log(`  split at existing row`)
                let cell = this.rowHeads.children[idx] as HTMLSpanElement
                let height = 0
                const top = px2float(cell.style.top)
                while (idx < this.rowHeads.children.length) {
                    cell = this.rowHeads.children[idx] as HTMLSpanElement
                    // if (!cell.classList.contains("head")) {
                    //     continue
                    // }
                    const b = cell.getBoundingClientRect()
                    height += b.height - overlap
                    let y = px2float(cell.style.top)
                    cell.style.top = `${y - top}px`
                    this.splitHead.appendChild(cell)
                }
                if (this.adapter!.config.seamless) {
                    // FIXME: Why do I do this??? And only for the head?
                    height += overlap
                }
                this.splitHead.style.top = `${top}px`
                this.splitHead.style.height = `${height}px`
            } else {
                let cell = this.rowHeads.children[this.body.children.length - 1] as HTMLSpanElement
                let b = cell.getBoundingClientRect()
                let top = px2float(cell.style.top) + b.height - overlap
                this.splitHead.style.top = `${top}px`
                this.splitHead.style.height = `1px`
            }
        }
        this.rowHeads.appendChild(this.splitHead)
    }

    splitBodyHorizontal(splitRow: number) {
        this.logger.debug(`Table.splitBodyHorizontal(splitRow = ${splitRow})`)
        const overlap = this.adapter!.config.seamless ? 0 : 1
        this.splitBody = div()
        this.splitBody.className = "splitBody"
        this.splitBody.style.left = `0`
        this.splitBody.style.right = `0`
        this.splitBody.style.backgroundColor = Table.splitColor
        const idx = splitRow * this.adapter!.colCount
        if (this.body.children.length === 0) {
            // body is empty, nothing to split, just add a line to affect the scrollbars (?)
            this.splitBody.style.top = `0px`
            this.splitBody.style.height = `1px`
        } else {
            if (idx < this.body.children.length) {
                // console.log(`  split at existing row`)
                let cell = this.body.children[idx] as HTMLSpanElement
                let col = this.adapter!.colCount
                let height = 0
                const top = px2float(cell.style.top)
                while (idx < this.body.children.length) {
                    cell = this.body.children[idx] as HTMLSpanElement
                    --col
                    if (col === 0) {
                        const b = cell.getBoundingClientRect()
                        height += b.height - overlap
                        col = this.adapter!.colCount
                    }
                    let y = px2float(cell.style.top)
                    cell.style.top = `${y - top}px`
                    this.splitBody.appendChild(cell)
                }
                height += overlap
                this.splitBody.style.top = `${top}px`
                this.splitBody.style.height = `${height}px`
            } else {
                let cellAtBottom = this.body.children[this.body.children.length - 1] as HTMLSpanElement
                let b = cellAtBottom.getBoundingClientRect()
                let top = px2float(cellAtBottom.style.top) + b.height - overlap
                this.splitBody.style.top = `${top}px` // FIXME: the should rather be at the end of staging?
                this.splitBody.style.height = `1px`
            }
        }
        this.body.appendChild(this.splitBody)
    }

    splitHorizontal(splitRow: number) {
        this.logger.debug(`Table.splitHorizontal(splitRow = ${splitRow})`)
        // initialize splitHead
        if (this.rowHeads !== undefined) {
            this.splitHead = div()
            this.splitHead.className = "rows"
            this.splitHead.style.top = this.rowHeads!.style.top
            this.splitHead.style.width = this.rowHeads!.style.width
            this.root.appendChild(this.splitHead)
            setTimeout(() => {
                this.splitHead!.scrollTop = this.rowHeads!.scrollTop
                this.splitHead!.scrollLeft = this.rowHeads!.scrollLeft
            }, 0)
        }

        // initialize splitBody
        this.splitBody = div()
        this.splitBody.className = "splitBody"
        this.splitBody.style.backgroundColor = "rgba(255,128,0,0.5)"

        const b = this.body.getBoundingClientRect()
        this.splitBody.style.width = `${b.width}px`
        this.splitBody.style.height = `${b.height}px`

        this.body.appendChild(this.splitBody)

        const splitBodyRows = this.adapter!.rowCount - splitRow

        // move heads into splitHead
        if (this.splitHead !== undefined) {
            for (let i = 0; i < splitBodyRows; ++i) {
                this.splitHead.appendChild(this.rowHeads!.children[splitRow])
            }
            // clone the filler
            this.splitHead.appendChild(this.rowHeads!.children[this.rowHeads!.children.length - 1].cloneNode())
        }

        // move cells into splitBody
        let idx = this.adapter!.colCount * splitRow
        for (let row = 0; row < splitBodyRows; ++row) {
            for (let col = 0; col < this.adapter!.colCount; ++col) {
                this.splitBody.appendChild(this.body.children[idx])
            }
        }

        if (this.splitBody.children.length > 0) {
            // console.log("[0]")
            const first = this.splitBody.children[0] as HTMLElement
            const top = px2float(first.style.top)
            for (let i = 0; i < this.splitBody.children.length; ++i) {
                const c = this.splitBody.children[i] as HTMLElement
                const y = px2float(c.style.top)
                c.style.top = `${y - top}px`
            }
            this.splitBody.style.backgroundColor = "#1e1e1e"
            this.splitBody.style.top = `${top}px`
            this.splitBody.style.height = `${b.height - top}px`
        } else if (this.body.children.length > 0) {
            // console.log("[2]")
            const filler = span()
            idx = this.body.children.length - 2
            const last = this.body.children[idx] as HTMLElement
            const bf = this.body.children[idx].getBoundingClientRect()
            filler.style.border = "none"
            filler.style.backgroundColor = "#1e1e1e"
            // filler.style.backgroundColor = '#f80'
            const top = px2int(last.style.top) + bf.height
            // console.log(last)
            filler.style.top = `${top}px`
            filler.style.left = `0px`
            filler.style.width = `${b.width - 2}px`
            filler.style.height = `${b.height - top}px`
            this.splitBody.appendChild(filler)
        } else {
            // FIXME: handle case when that are no children, then top is 0
            // console.log("[3]")
        }
    }

    // move 'splitBody' back into 'body' to end animation
    joinHorizontal(splitRow: number, delta: number, extra: number = 0, colCount?: number, rowCount?: number) {
        this.logger.debug(
            `Table. joinHorizontal(splitRow = ${splitRow}, delta = ${delta}, extra = ${extra}, colCount = ${colCount}, rowCount = ${rowCount}`
        )
        if (colCount === undefined) {
            colCount = this.adapter!.colCount
        }
        if (rowCount === undefined) {
            rowCount = this.adapter!.rowCount
        }

        const splitBodyRows = rowCount - splitRow + extra

        // move row headers back and adjust their positions
        if (this.rowHeads !== undefined) {
            const filler = this.rowHeads!.children[this.rowHeads!.children.length - 1] as HTMLSpanElement
            for (let row = 0; row < splitBodyRows; ++row) {
                const cell = this.splitHead!.children[0] as HTMLSpanElement
                const top = px2float(cell.style.top)
                cell.style.top = `${top + delta}px`
                this.rowHeads!.insertBefore(cell, filler)
            }
            const fillerTop = filler.style.top
            const top = px2float(fillerTop)
            filler.style.top = `${top + delta}px`

            // adjust handles and filler on the right
            let idx = splitRow
            for (let row = idx; row <= rowCount; ++row) {
                const cell = this.rowResizeHandles!.children[row] as HTMLSpanElement
                const top = px2float(cell.style.top)
                cell.style.top = `${top + delta}px`
            }
        }

        for (let row = 0; row < splitBodyRows; ++row) {
            for (let col = 0; col < colCount; ++col) {
                const cell = this.splitBody!.children[0] as HTMLSpanElement
                const top = px2float(cell.style.top)
                cell.style.top = `${top + this.splitBodyOrigin + delta}px`
                // console.log(`[${col},${row}] adjusted top of ${cell.innerText}`)
                this.body.appendChild(cell)
            }
        }

        if (this.rowHeads !== undefined) {
            this.root.removeChild(this.splitHead!)
            this.splitHead = undefined
        }
        this.body.removeChild(this.splitBody!)
        this.splitBody = undefined
    }

    setHeadingFillerSizeToScrollbarSize() {
        this.logger.debug(`Table.setHeadingFillerSizeToScrollbarSize()`)
        const bounds = this.body.getBoundingClientRect()
        if (this.colHeads !== undefined) {
            const w = Math.ceil(bounds.width - this.body.clientWidth)
                ; (this.colHeads.children[this.colHeads.children.length - 1] as HTMLSpanElement).style.width = `${w}px`
            this.colHeads.style.right = `${w}px`
        }
        if (this.rowHeads !== undefined) {
            const h = Math.ceil(bounds.height - this.body.clientHeight)
                ; (this.rowHeads.children[this.rowHeads.children.length - 1] as HTMLSpanElement).style.height = `${h}px`
            this.rowHeads.style.bottom = `${h}px`
        }
    }

    protected clientPosToTablePos(x: number, y: number): TablePos | undefined {
        let col, row
        for (col = 0; col < this.adapter!.colCount; ++col) {
            const b = this.body.children[col]!.getBoundingClientRect()
            if (b.x <= x && x < b.x + b.width) break
        }
        if (col >= this.adapter!.colCount) {
            return undefined
        }
        let idx = 0
        for (row = 0; row < this.adapter!.rowCount; ++row) {
            const b = this.body.children[idx]!.getBoundingClientRect()
            if (b.y <= y && y < b.y + b.height) break
            idx += this.adapter!.colCount
        }
        if (row >= this.adapter!.rowCount) {
            return undefined
        }
        return new TablePos(col, row)
    }
}
Table.define("tx-table", Table)
