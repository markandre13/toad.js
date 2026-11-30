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
    PageUp: { months: -1 },
    PageDown: { months: 1 },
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
 * Shows one month of a PlainDateModel or ZonedDateTimeModel. Clicking a day sets the
 * model's date, the buttons next to the month name show the previous or next month.
 */
export class Calendar extends ModelView<CalendarModel> {
    private shown: Temporal.PlainDate = Temporal.Now.plainDateISO()
    private heading: HTMLDivElement
    private days: HTMLSpanElement[] = []

    constructor(init?: ModelViewProps<CalendarModel>) {
        super(init)

        const previous = button(chevron(90))
        previous.setAttribute("aria-label", "previous month")
        previous.onclick = () => this.shift(-1)

        this.heading = div()
        this.heading.classList.add("tx-calendar-heading-text")

        const next = button(chevron(-90))
        next.setAttribute("aria-label", "next month")
        next.onclick = () => this.shift(1)

        const heading = div(previous, this.heading, next)
        heading.classList.add("tx-calendar-heading")

        const rows = Array.from({ length: 6 }, () =>
            tr(...Array.from({ length: 7 }, () => {
                const day = span()
                day.onclick = () => this.select(day)
                this.days.push(day)
                return td(day)
            }))
        )
        const grid = table(
            thead(tr(...weekdayNames().map((name) => th(text(name))))),
            tbody(...rows)
        )

        this.shown = selectedDate(this.model) ?? this.shown
        this.tabIndex = 0
        this.onkeydown = (ev) => this.keyDown(ev)
        this.attachShadow({ mode: "open" })
        this.shadowRoot!.adoptedStyleSheets = [txCalendar]
        this.shadowRoot!.replaceChildren(heading, grid)
        this.render()
    }

    override updateView() {
        const selected = selectedDate(this.model)
        if (selected !== undefined) {
            this.shown = selected
        }
        this.render()
    }

    private keyDown(ev: KeyboardEvent) {
        const selected = selectedDate(this.model)
        if (this.model === undefined || selected === undefined || !(ev.key in keySteps)) {
            return
        }
        ev.preventDefault()
        // Temporal constrains the day to the end of the month, e.g. Jan 31 + 1 month is Feb 28
        const date = selected.add(keySteps[ev.key])
        this.model.set({ year: date.year, month: date.month, day: date.day })
    }

    private shift(months: number) {
        this.shown = this.shown.add({ months })
        this.render()
    }

    private select(day: HTMLSpanElement) {
        if (this.model === undefined) {
            return
        }
        this.model.set({
            year: parseInt(day.dataset.year!),
            month: parseInt(day.dataset.month!),
            day: parseInt(day.dataset.day!)
        })
    }

    private render() {
        const first = this.shown.with({ day: 1 })
        this.heading.textContent = `${first.toLocaleString(undefined, { month: "long" })} ${first.year}`

        // the grid starts with the sunday on or before the first of the month
        const start = first.subtract({ days: first.dayOfWeek % 7 })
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
        })
    }
}

Calendar.define("tx-calendar", Calendar)
