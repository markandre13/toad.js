import { Temporal } from "temporal-polyfill"
import { type PlainDateModel } from "../appkit/PlainDateModel"
import { type ZonedDateTimeModel } from "../appkit/ZonedDateTimeModel"

export type DateModel = PlainDateModel | ZonedDateTimeModel

/**
 * @returns the date of the model, undefined when the model is unknown or loading
 */
export function selectedDate(model?: DateModel): Temporal.PlainDate | undefined {
    if (model === undefined || model.isUnknown() || model.isLoading()) {
        return undefined
    }
    const value = model.value
    return value instanceof Temporal.ZonedDateTime ? value.toPlainDate() : value
}

/**
 * @returns the first day of the calendar grid of the month, the sunday on or before the first of the month
 */
export function gridStart(shown: Temporal.PlainDate): Temporal.PlainDate {
    const first = shown.with({ day: 1 })
    return first.subtract({ days: first.dayOfWeek % 7 })
}

const steps: Record<string, Temporal.DurationLike> = {
    ArrowUp: { weeks: -1 },
    ArrowDown: { weeks: 1 },
    ArrowLeft: { days: -1 },
    ArrowRight: { days: 1 },
}

export interface DateNavigation {
    /** the new date */
    date: Temporal.PlainDate
    /** the month to display */
    shown: Temporal.PlainDate
}

/**
 * the cursor keys move the date, page up and down move it by a month and keep its position in the grid
 *
 * @param date the date the keyboard is on
 * @param shown the month which is displayed, the grid is the one of this month
 * @returns undefined when the key does not move the date
 */
export function navigate(date: Temporal.PlainDate, shown: Temporal.PlainDate, key: string): DateNavigation | undefined {
    if (key in steps) {
        const moved = date.add(steps[key])
        return { date: moved, shown: moved.with({ day: 1 }) }
    }
    if (key === "PageUp" || key === "PageDown") {
        const months = key === "PageUp" ? -1 : 1
        const offset = gridStart(shown).until(date, { largestUnit: "days" }).days
        const nextShown = date.add({ months }).with({ day: 1 })
        return { date: gridStart(nextShown).add({ days: offset }), shown: nextShown }
    }
    return undefined
}
