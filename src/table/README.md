# How the Table works

* animations are used to give visual feedback when rows and
  columns are added to or removed from the table
* during animations the cells are placed into two divs, which
  are then then animated via css transforms to move together or
  away from each other. at the end of the animation the cells are
  moved back into a single div
  the temporary divs have the class 'staging'.
* to edit a cell, its `contenteditable` attribute is set and the class
  `edit` is added. outside of editing, the attribute is kept only when the
  selection mode is `EDIT_CELL` (the default), where every cell is created
  `contenteditable`. see "Selection".
* table elements are positioned by the code as the requirements
  exceed what css is capable of doing
* the table is a shadow root with the stylesheets `txTable` and
  `txScrollbar`. the root gets the class `seamless` when the adapter
  config is seamless.

```
tx-table
  div.root
    div.body        : container for the table's cells
      span          : table cells
    div.cols        : container above of div.body for column headers
      span.head     : column head
    div.cols        : container overlaying column header container
      span.handle   : invisible handles to between column heads to
                      interact with the pointer to resize columns
    div.rows        : container left of div.body for row headers
      span.head     : row head
    div.rows        : container on top of column heads container
      span.handle   : invisible handles to between row headers to
                      interact with the pointer to resize rows
  div.measure       : invisble container to measure divs before moving
                      them into other containers
```

## Timing and measuring

The table measures elements with `getBoundingClientRect()`, which only
gives correct sizes after the browser has applied the DOM changes. The
table therefore splits its work into steps which run later, using timers
and animation frames.

* `prepareCells()` adds the measure cells and then calls
  `setTimeout(this.arrangeAllMeasuredInGrid, 0)`. The measuring happens in
  `arrangeAllMeasuredInGrid()`, so it runs one timer after the cells were
  added.
* `connectedCallback()` checks whether the table is visible. If it isn't,
  the check is repeated in a `setTimeout`. This is for tables created from
  HTML, whose parents aren't upgraded yet. A visible table is laid out
  synchronously, which keeps the layout timer ahead of any timer a caller
  queues after inserting the table.
* An insert or remove animation prepares its cells synchronously in
  `prepare()`. The measuring happens in `arrangeInStaging()`, which runs in
  `firstFrame()` after the next `requestAnimationFrame`. Each later frame is
  scheduled the same way, and `lastFrame()` joins the staging area back into
  the table.
* Scroll positions of the split head and split body are copied in a
  `setTimeout`, after the DOM is in place. This is not a measurement.

Consequences:

* Code which needs the layout must run after these steps. Waiting with a
  single `setTimeout` only works while the table's own timer runs before the
  waiting code's timer. Adding a timer hop in between moves the layout past
  that wait.
* Tests which check a layout after an insert or remove should wait for
  `animationDone` (set with `TableFriend.animationDone`), not for a fixed
  time.

## Elements during animations

Besides the elements in the tree above, an animation adds these to `div.root`
(the staging divs are inserted before `div.body`):

* `div.staging`: the staging area of the body (`bodyStaging`) and of the
  headers (`headStaging`), which hold the rows or columns being inserted or
  removed. the header staging gets `colHack` for column animations.
* `div.splitBody`: the part of the body which is moved away from the
  insertion point. its cells are per row for row animations and per column
  for column animations.
* `div.splitBody.colHack` (column animations) or `div.cols`/`div.rows`
  (headers): the part of the headers which is moved.
* `span` masks (`mask`, `headMask`): cover the gap while the cells move.

After the animation the staging area is removed and its cells are moved back
into `div.body`, `div.cols` and `div.rows`.

## Layout pipeline

A table which is visible and has a model is laid out in these steps:

1. `prepareCells()` aborts when there is no adapter, when the model has no
   columns or rows, or when the table is not visible. It sets `visible`
   from `isVisible()`. The flag only changes here, so do not rely on it to
   decide whether the table has been laid out.
2. `prepareMinCellSize()`, `prepareColumnHeads()`, `prepareRowHeads()` and
   `prepareBody()` create the cells and headers. The cells are placed in
   `div.measure`.
3. `arrangeAllMeasuredInGrid()` (one timer later, see above) measures the
   cells and moves them into the grid.

`modelChanged()` ignores events while the table is neither visible nor has
body cells, which is the case for tables on another tab. It checks
`isVisible(this)` directly, because the `visible` flag is not updated for an
empty table.

## Animations

Model events lead to animations (`modelChanged` in `Table.ts`):

* `INSERT_ROW`, `INSERT_COL`, `REMOVE_ROW` and `REMOVE_COL` start the matching
  animation with `animator.run(...)`. `Animator` runs one animation at a time.
* `CELL_CHANGED` updates a single cell.
* `ALL` removes all cells and headers and runs `prepareCells()` again.

An insert animation (`InsertAnimation`, `InsertRowAnimation`,
`InsertColumnAnimation`) runs in this order:

* `prepare()`: `prepareCellsToBeMeasured()` and `prepareStaging()`
  synchronously.
* `firstFrame()`: `arrangeInStaging()` measures and computes positions, then
  `split()` moves the right or bottom part into `splitBody` (and the matching
  header part).
* `animationFrame(n)`: `animate(pos)` moves the split part by one step.
* `lastFrame()`: moves the split part to its final position, then `join()`
  moves the staging cells back into the table and removes the staging divs.

`AnimationBase.animationFrameCount` sets the number of frames and
`Animator.halt` stops the animations (used by the tests).

## Adapters and models

* A table shows a `TableModel` through a `TableAdapter`. Adapters are
  registered with `TableAdapter.register(adapter, model [, data])` and found
  with `TableAdapter.lookup(model)`.
* The adapter provides the content: `getColumnHead()`, `getRowHead()`,
  `showCell()`, `editCell()` and `saveCell()`, plus the `config` object
  (`seamless`, `expandRow`, `expandColumn`, `editMode`). The config changes
  the geometry, so the same model can lay out differently with another
  adapter.
* The models are in `model/`: `GridTableModel`, `ArrayModel`, `TreeModel`,
  `SpreadsheetModel`, and `SelectionModel` for the selected `TablePos`.

## Selection

`Table.selection` is a `SelectionModel`. Its `value` is the selected `TablePos`
(column and row), and its `mode` is a `TableEditMode`, which decides what the
selection means:

* `EDIT_CELL`: one cell is selected, which becomes editable when selected. This
  is the default of `SelectionModel`.
* `SELECT_CELL`: one cell is selected. A table which has no selection gets this
  mode when it is connected.
* `SELECT_ROW`: one row is selected. The cells of the row get the classes
  `focus-row-head`, `focus-row-middle` and `focus-row-tail`.

Focusing a cell sets the selection to the cell's position, found by
`clientPosToTablePos()` from the cell's bounding box.

## Geometry constants

* `WIDTH_ADJUST` and `HEIGHT_ADJUST`: the horizontal and vertical padding and,
  unless the table is seamless, a 1px border of a body cell. `colHeadAdjust` and
  `rowHeadAdjust` (`{width, height}`) do the same for column heads and row heads.
  They are measured from the stylesheet in `prepareCells()`
  (`measureCellAdjust()`), so they follow the CSS. The measuring elements get
  the `seamless` class of the table, so they are measured like the cells are
  displayed. `setCellSize()` picks the adjustment from the cell's class
  (`col-head`, `row-head`, or neither for body cells) and stores
  `width - adjust.width` in the style.
* `overlap` is 1 pixel between neighbouring cells, or 0 when seamless. A cell
  occupies its measured size, and the next cell starts `size - overlap` further.

Most layout bugs come from mixing the measured size (which includes the
border and padding) with the size stored in the style. The row and column
code do not use the same offsets everywhere, see "Known issues".

### Customizing the cell padding

The padding is set by four custom properties, defined in `style/tx.css`:

* `--tx-table-cell-padding`: body cells
* `--tx-table-seamless-cell-padding`: body cells of a seamless table (`TableAdapterConfig.seamless`)
* `--tx-table-col-head-padding`: column heads
* `--tx-table-row-head-padding`: row heads

To change the layout of a table, set them on the table or on one of its
ancestors, for example:

```css
.my-table-layout {
    --tx-table-cell-padding: 2px 4px;
    --tx-table-row-head-padding: 0 8px;
}
```

```html
<tx-table class="my-table-layout"></tx-table>
```

The table measures the padding, so the layout follows it. Cells which are
created for the head containers get the class `col-head` or `row-head` (also
the measure cells and the fillers), which selects the head padding.

## Debugging

The table logs its steps with `Logger.get(Table)` at debug level. To see them:

```ts
Logger.setLogLevel(Table, LogLevel.DEBUG)
Logger.setDestination(Table, new MemoryLogger())
```

`Table.debugCellColors` (default `false`) gives every cell created by
`createCell()` a random background. This makes the cells moving during an
animation easier to follow, e.g. when checking the animation visually.

## Test hooks

* `Table.animationDone`: called after an insert or remove animation has been
  joined. Set it with `TableFriend.animationDone` to wait for an animation.
* Cell changes (`CELL_CHANGED`) which arrive while an insert or remove animation
  runs are applied when it has been joined, because the cells are still at their
  old place in the DOM until then.
* `TableFriend` (in `detail/`) gives tests access to the internals of a table.
* `spec/table/util.tsx` has the helpers used by the animation tests, for
  example `testTableLayout()`, which checks the header and cell positions.

## Known issues

* The new cells of an inserted column take their height from the stored height
  of the cells in their row, and the new cells of an inserted row take their width
  from the stored width of the cells in their column, plus the adjustments. The
  measured size of the new cells is not used for them.
* The column insert animation subtracts the overlap from `totalSize` when the
  table already has columns, like the row animation does for rows. As a result
  the mask and the cells after the inserted columns end up 1px to the left after
  the animation. The tests in `ColAnimation.spec.tsx` expect this; their helpers
  take a `shiftFrom` argument for the cells after the inserted columns.
* Two fixed corrections in the column animation were removed: the column heads
  had an extra `+ 2` on their offset, which moved them 2px to the right, and the
  measured width of new cells was reduced by 2 and increased by 4, which made the
  head of an inserted column too narrow for its text.
