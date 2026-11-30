import { Temporal } from "temporal-polyfill"
import { PlainDateModel } from "../appkit/PlainDateModel"
import { ZonedDateTimeModel } from "../appkit/ZonedDateTimeModel"
import { button, div, span, table, tbody, td, text, th, thead, tr } from "../util/lsx"
import txCalendarCss from "../style/tx-calendar.css?inline"
import { chevron } from "./Icons"
import { ModelView, type ModelViewProps } from "./ModelView"

const txCalendar = new CSSStyleSheet()
txCalendar.replaceSync(txCalendarCss)

export type CalendarModel = PlainDateModel | ZonedDateTimeModel

function selectedDate(model?: CalendarModel): Temporal.PlainDate | undefined {
    if (model === undefined || model.isUnknown() || model.isLoading()) {
        return undefined
    }
    const value = model.value
    return value instanceof Temporal.ZonedDateTime ? value.toPlainDate() : value
}

const keySteps: Record<string, Temporal.DurationLike> = {
    ArrowUp: { weeks: -1 },
    ArrowDown: { weeks: 1 },
    ArrowLeft: { days: -1 },
    ArrowRight: { days: 1 },
}

function weekdayNames(): string[] {
    // 1970-01-04 was a Sunday
    const sunday = Temporal.PlainDate.from("1970-01-04")
    return Array.from({ length: 7 }, (_, i) =>
        sunday.add({ days: i }).toLocaleString(undefined, { weekday: "short" }).toLocaleUpperCase()
    )
}

/**
 * @category View
 *
 * Shows one month of a PlainDateModel or ZonedDateTimeModel. The caret marks the day the
 * keyboard is on and is only visible while the calendar has the focus. The cursor keys move
 * the caret, space or enter sets the model to the caret's day. Clicking a day sets the model.
 * The buttons next to the month name show the previous or next month.
 */
export class Calendar extends ModelView<CalendarModel> {
    private shown: Temporal.PlainDate = Temporal.Now.plainDateISO()
    private caret: Temporal.PlainDate = Temporal.Now.plainDateISO()
    private heading: HTMLDivElement
    private days: HTMLSpanElement[] = []

    constructor(init?: ModelViewProps<CalendarModel>) {
        super(init)

        const previous = button(chevron(90))
        previous.setAttribute("aria-label", "previous month")
        // the calendar is the only tab stop, the page keys change the month
        previous.tabIndex = -1
        previous.onclick = () => this.shift(-1)

        this.heading = div()
        this.heading.classList.add("tx-calendar-heading-text")

        const next = button(chevron(-90))
        next.setAttribute("aria-label", "next month")
        next.tabIndex = -1
        next.onclick = () => this.shift(1)

        const heading = div(previous, this.heading, next)
        heading.classList.add("tx-calendar-heading")

        const rows = Array.from({ length: 6 }, () =>
            tr(...Array.from({ length: 7 }, () => {
                const day = span()
                day.onclick = () => this.setDate(this.dateOf(day))
                this.days.push(day)
                return td(day)
            }))
        )
        const grid = table(
            thead(tr(...weekdayNames().map((name) => th(text(name))))),
            tbody(...rows)
        )

        const selected = selectedDate(this.model)
        if (selected !== undefined) {
            this.shown = selected
            this.caret = selected
        }
        this.tabIndex = 0
        this.onkeydown = (ev) => this.keyDown(ev)
        this.addEventListener("focusout", (ev) => this.focusOut(ev))
        this.attachShadow({ mode: "open" })
        this.shadowRoot!.adoptedStyleSheets = [txCalendar]
        this.shadowRoot!.replaceChildren(heading, grid)
        this.render()
    }

    override updateView() {
        const selected = selectedDate(this.model)
        if (selected !== undefined) {
            this.shown = selected
            this.caret = selected
        }
        this.render()
    }

    /**
     * when the focus leaves the calendar and the model's day is not visible, the caret and
     * the month return to the model's day
     */
    private focusOut(ev: FocusEvent) {
        const target = ev.relatedTarget
        if (target instanceof Node && (target === this || this.shadowRoot!.contains(target))) {
            return
        }
        const selected = selectedDate(this.model)
        if (selected === undefined || this.isVisible(selected)) {
            return
        }
        this.updateView()
    }

    private gridStart(): Temporal.PlainDate {
        const first = this.shown.with({ day: 1 })
        // the grid starts with the sunday on or before the first of the month
        return first.subtract({ days: first.dayOfWeek % 7 })
    }

    private isVisible(date: Temporal.PlainDate): boolean {
        const start = this.gridStart()
        const end = start.add({ days: this.days.length - 1 })
        return Temporal.PlainDate.compare(date, start) >= 0 && Temporal.PlainDate.compare(date, end) <= 0
    }

    private keyDown(ev: KeyboardEvent) {
        if (ev.key in keySteps) {
            ev.preventDefault()
            this.caret = this.caret.add(keySteps[ev.key])
            this.shown = this.caret.with({ day: 1 })
            this.render()
        } else if (ev.key === "PageUp" || ev.key === "PageDown") {
            ev.preventDefault()
            this.moveCaretByMonth(ev.key === "PageUp" ? -1 : 1)
        } else if (ev.key === " " || ev.key === "Enter") {
            ev.preventDefault()
            this.setDate(this.caret)
        }
    }

    /**
     * the caret keeps its position in the grid, e.g. the same row and column
     */
    private moveCaretByMonth(months: number) {
        const offset = this.gridStart().until(this.caret, { largestUnit: "days" }).days
        this.shown = this.caret.add({ months }).with({ day: 1 })
        this.caret = this.gridStart().add({ days: offset })
        this.render()
    }

    private shift(months: number) {
        this.shown = this.shown.add({ months })
        this.render()
    }

    private dateOf(day: HTMLSpanElement): Temporal.PlainDate {
        return Temporal.PlainDate.from({
            year: parseInt(day.dataset.year!),
            month: parseInt(day.dataset.month!),
            day: parseInt(day.dataset.day!)
        })
    }

    private setDate(date: Temporal.PlainDate) {
        this.caret = date
        if (this.model !== undefined) {
            this.model.set({ year: date.year, month: date.month, day: date.day })
        }
        this.render()
    }

    private render() {
        const first = this.shown.with({ day: 1 })
        this.heading.textContent = `${first.toLocaleString(undefined, { month: "long" })} ${first.year}`

        const start = this.gridStart()
        const today = Temporal.Now.plainDateISO()
        const selected = selectedDate(this.model)

        this.days.forEach((el, i) => {
            const date = start.add({ days: i })
            el.textContent = `${date.day}`
            el.dataset.year = `${date.year}`
            el.dataset.month = `${date.month}`
            el.dataset.day = `${date.day}`
            el.classList.toggle("tx-other-month", date.month !== first.month)
            el.classList.toggle("tx-today", date.equals(today))
            el.classList.toggle("tx-selected", selected !== undefined && date.equals(selected))
            el.classList.toggle("tx-caret", date.equals(this.caret))
        })
    }
}

Calendar.define("tx-calendar", Calendar)
