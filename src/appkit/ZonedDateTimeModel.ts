import { Temporal } from "temporal-polyfill"
import { ValueModel, type ValueModelOptions } from "./ValueModel"

export type ZonedDateTimeModelOptions = ValueModelOptions<Temporal.ZonedDateTime>

const isModelOption = (value: any): value is ZonedDateTimeModelOptions =>
    'enabled' in value ||
    'color' in value ||
    'label' in value ||
    'description' in value ||
    'error' in value ||
    'default' in value ||
    'local' in value ||
    'fragment' in value

const isZonedDateTimeLike = (value: any): value is Temporal.ZonedDateTimeLike =>
    'era' in value ||
    'eraYear' in value ||
    'year' in value ||
    'month' in value ||
    'monthCode' in value ||
    'day' in value ||
    'hour' in value ||
    'minute' in value ||
    'second' in value ||
    'millisecond' in value ||
    'microsecond' in value ||
    'nanosecond' in value ||
    'offset' in value ||
    'timeZone' in value ||
    'calendar' in value

/**
 * @category Application Model
 *
 * Wrapper for ECMAScript's ZonedDateTime objects from the Temporal API which is
 * going to replace the Date class.
 *
 * Unlike ZonedDateTime, methods like add, subtract or set actually change the state
 * instead of returning a modified copy. That's because in OOP we handle state by hiding
 * and mutating it while in FP we expose but never mutate it.
 */
export class ZonedDateTimeModel extends ValueModel<Temporal.ZonedDateTime, void, ZonedDateTimeModelOptions> {
    constructor(valueOrOptions?: Temporal.ZonedDateTimeLike | ZonedDateTimeModel | ZonedDateTimeModelOptions, options?: ZonedDateTimeModelOptions) {
        let value: Temporal.ZonedDateTime
        if (valueOrOptions === undefined) {
            value = Temporal.Now.zonedDateTimeISO()
        } else if (valueOrOptions instanceof ZonedDateTimeModel) {
            value = valueOrOptions.value
        } else if (isModelOption(valueOrOptions)) {
            options = valueOrOptions
            value = Temporal.Now.zonedDateTimeISO()
        } else if (valueOrOptions instanceof Temporal.ZonedDateTime) {
            value = valueOrOptions
        } else {
            value = Temporal.ZonedDateTime.from(valueOrOptions)
        }
        super(value, options)
    }
    add(item: Temporal.Duration | Temporal.DurationLike | string) {
        this.value = this.value.add(item)
    }
    subtract(item: Temporal.Duration | Temporal.DurationLike | string) {
        this.value = this.value.subtract(item)
    }
    set(zonedDateTimeLike: Parameters<Temporal.ZonedDateTime["with"]>[0], options?: Parameters<Temporal.ZonedDateTime["with"]>[1]) {
        this.value = this.value.with(zonedDateTimeLike, options)
    }
    compare(rhl: ZonedDateTimeModel): number {
        return Temporal.ZonedDateTime.compare(this.value, rhl.value)
    }
    get year() { return this.value.year }
    get month() { return this.value.month }
    get day() { return this.value.day }
    get dayOfWeek() { return this.value.dayOfWeek }
    get daysInMonth() { return this.value.daysInMonth }
    get hour(): number { return this.value.hour }
    set hour(hour: number) {
        this.value = this.value.with({ hour })
    }
    get minute(): number { return this.value.minute }
    set minute(minute: number) {
        this.value = this.value.with({ minute })
    }
    override toLocaleString(locales?: Intl.LocalesArgument, options?: Intl.DateTimeFormatOptions): string {
        return this.value.toLocaleString(locales, options)
    }
    toJSON() {
        return this.value.toInstant().toJSON()
    }

    protected override encodeUrl(): string {
        return this.value.toString()
    }
    protected override decodeUrl(raw: string) {
        this.value = Temporal.ZonedDateTime.from(raw)
    }
    protected override encodeLocal(): string {
        return this.value.toString()
    }
    protected override decodeLocal(raw: string) {
        this.value = Temporal.ZonedDateTime.from(raw)
    }
}
