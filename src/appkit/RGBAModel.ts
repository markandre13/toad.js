import { parseColor, type RGB, type RGBA } from "../util/color"
import { isSpecialValue, VALUE, ValueModel, type SpecialValue, type ValueModelOptions } from "./ValueModel"
import { type ModelOptions } from "./Model"

/**
 * normalizes the input to RGBA with alpha in [0,255]
 *
 * RGB values (without alpha) get an alpha of 255, parsed color strings
 * have their alpha scaled from [0,1] to [0,255].
 */
function toRGBA(value: RGB | RGBA | string | SpecialValue): RGBA | SpecialValue {
    if (isSpecialValue(value)) {
        return value
    }
    if (typeof value === "string") {
        const v = parseColor(value)
        if (v === undefined) {
            throw Error(`failed to parse color '${value}'`)
        }
        return { r: v.r, g: v.g, b: v.b, a: Math.round(v.a * 255) }
    }
    return { r: value.r, g: value.g, b: value.b, a: "a" in value ? value.a : 255 }
}

export class RGBAModel extends ValueModel<RGBA, void, ValueModelOptions<RGBA>> {
    constructor(value: RGBA | RGB | string | SpecialValue, options?: ModelOptions) {
        super(toRGBA(value), options)
    }
    override set value(value: RGBA | RGB | string | SpecialValue) {
        const rgba = toRGBA(value)
        if (isSpecialValue(rgba)) {
            super.value = rgba
            return
        }
        if (isSpecialValue(this._value)) {
            this._value = rgba
            this.signal.emit({ type: VALUE })
            return
        }
        if (this._value.r === rgba.r && this._value.g === rgba.g && this._value.b === rgba.b && this._value.a === rgba.a) return
        this._value.r = rgba.r
        this._value.g = rgba.g
        this._value.b = rgba.b
        this._value.a = rgba.a
        this.signal.emit({ type: VALUE })
    }
    override get value(): RGBA {
        return super.value
    }
}
