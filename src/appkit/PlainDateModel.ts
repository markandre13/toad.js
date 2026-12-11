import { ValueModel, isSpecialValue, type SpecialValue, type ValueModelOptions } from "./ValueModel"
import { Temporal } from "temporal-polyfill"

export type PlainDateModelOptions = ValueModelOptions<Temporal.PlainDate>

function toPlainDate(value?: Temporal.PlainDate | Temporal.PlainDateLike | string): Temporal.PlainDate {
    if (value === undefined) {
        return Temporal.Now.plainDateISO()
    }
    return value instanceof Temporal.PlainDate ? value : Temporal.PlainDate.from(value)
}

/**
 * @category Application Model
 *
 * Application model for ECMAScript's Temporal.PlainDate.
 *
 * Unlike PlainDate, methods like add, subtract or set actually change the state
 * instead of returning a modified copy. That's because in OOP we handle state by hiding
 * and mutating it while in FP we expose but never mutate it.
 */
export class PlainDateModel extends ValueModel<Temporal.PlainDate, void, PlainDateModelOptions> {
    constructor(value?: Temporal.PlainDate | Temporal.PlainDateLike | string | SpecialValue, options?: PlainDateModelOptions) {
        super(isSpecialValue(value) ? value : toPlainDate(value), options)
    }

    // while the value is VALUE_UNKNOWN or VALUE_LOADING the methods do nothing and the getters return undefined
    add(item: Temporal.Duration | Temporal.DurationLike | string) {
        if (this.hasSpecialValue()) return
        this.value = this.value.add(item)
    }
    subtract(item: Temporal.Duration | Temporal.DurationLike | string) {
        if (this.hasSpecialValue()) return
        this.value = this.value.subtract(item)
    }
    set(dateLike: Parameters<Temporal.PlainDate["with"]>[0], options?: Parameters<Temporal.PlainDate["with"]>[1]) {
        if (this.hasSpecialValue()) return
        this.value = this.value.with(dateLike, options)
    }
    get year() { return this.value?.year }
    get month() { return this.value?.month }
    get day() { return this.value?.day }
    get dayOfWeek() { return this.value?.dayOfWeek }
    get daysInMonth() { return this.value?.daysInMonth }

    override toLocaleString(locales?: Intl.LocalesArgument, options?: Intl.DateTimeFormatOptions): string {
        return this.value?.toLocaleString(locales, options)
    }

    protected override encodeUrl(): string {
        return this.value.toString()
    }
    protected override decodeUrl(raw: string) {
        this.value = Temporal.PlainDate.from(raw)
    }
    protected override encodeLocal(): string {
        return this.value.toString()
    }
    protected override decodeLocal(raw: string) {
        this.value = Temporal.PlainDate.from(raw)
    }
}
