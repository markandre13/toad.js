import { NumberModel } from "./NumberModel"
import { Converter } from "./Converter"
import { isSpecialValue, type SpecialValue, type ValueModelOptions } from "./ValueModel"

const TIMECODE = /^\d{0,2}:\d{0,2}:\d{0,2}:\d{0,2}$/

/**
 * @category Application Model
 *
 * presents a frame number as SMPTE timecode (hour:minute:second:frame)
 */
export class SMPTEConverter extends Converter<string, number> {
    private _frame: NumberModel
    private _fps: NumberModel

    constructor(frame: NumberModel, fps: NumberModel, options?: ValueModelOptions<string>) {
        super(frame, options)
        this._frame = frame
        this._fps = fps
    }
    override get value(): string {
        return super.value
    }
    override set value(value: string | SpecialValue) {
        if (!isSpecialValue(value) && value.match(TIMECODE) === null) {
            this.error = "The required format is hour:minute:second:frame."
            return
        }
        this.error = undefined
        super.value = value
    }
    convert(frame: number): string {
        return number2smpte(frame, this._fps.value)
    }
    revert(timecode: string): number {
        return smpte2number(timecode, this._fps.value)
    }
    increment() {
        this._frame.increment()
    }
    decrement() {
        this._frame.decrement()
    }
}

function pad(n: number) {
    return n.toString().padStart(2, "0")
}
function dap(n: string): number {
    return n.length === 0 ? 0 : parseInt(n)
}

export function number2smpte(frame: number, fps: number) {
    const f = frame % fps
    const s = Math.floor(frame / fps) % 60
    const m = Math.floor(frame / (fps * 60)) % 60
    const h = Math.floor(frame / (fps * 3600)) % 24
    return `${pad(h)}:${pad(m)}:${pad(s)}:${pad(f)}`
}

export function smpte2number(timecode: string, fps: number): number {
    const a = timecode.split(":")
    const h = dap(a[0])
    const m = dap(a[1])
    const s = dap(a[2])
    const f = dap(a[3])
    return f + s * fps + m * fps * 60 + h * fps * 3600
}
