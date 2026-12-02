import { evaluate } from "../util/expressions/expression"
import { NumberModel } from "./NumberModel"
import { isSpecialValue, type SpecialValue } from "./ValueModel"

export class IntegerModel extends NumberModel {
    override set value(value: number | string | SpecialValue) {
        if (typeof value === "string") {
            let number: number
            try {
                const result = evaluate(value)
                if (result === undefined) {
                    this.error = `'${value}' is not a number`
                    return
                }
                number = result.toNumber()
            } catch (e) {
                this.error = e instanceof Error ? e.message : `${e}`
                return
            }
            super.value = Math.round(number)
            return
        }
        super.value = isSpecialValue(value) ? value : Math.round(value)
    }
    override get value(): number { return super.value }
}
