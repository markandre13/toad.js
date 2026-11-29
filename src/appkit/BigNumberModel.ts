import BigNumber from "bignumber.js"
import { NumericModel, type NumericModelEvent, type NumericModelOptions } from "./NumericModel"
import type { Unit } from "./units/Unit"
import { VALUE } from "./ValueModel"
import { evaluate } from "../util/expressions/expression"

export type BigNumberModelEvent = NumericModelEvent
export type BigNumberModelOptions = NumericModelOptions<BigNumber>

export class BigNumberModel extends NumericModel<BigNumber> {
    constructor(n: number, options?: BigNumberModelOptions)
    constructor(n: string, options?: BigNumberModelOptions)
    constructor(n: BigNumber, options?: BigNumberModelOptions)
    constructor(n: number | string | BigNumber, options?: BigNumberModelOptions) {
        super(
            n instanceof BigNumber ? n : new BigNumber(n), options
        )
        this.increment = this.increment.bind(this)
        this.decrement = this.decrement.bind(this)
    }

    override increment() {
        if (this.step !== undefined) {
            this.value = this.clip(this.value.plus(this.step))
        }
    }

    decrement() {
        if (this.step !== undefined) {
            this.value = this.clip(this.value.minus(this.step))
        }
    }

    override toNumber(): number {
        return this.value.toNumber()
    }

    get unit(): Unit | undefined {
        return undefined
    }

    override set value(value: BigNumber | number | string) {
        let number: BigNumber
        if (value instanceof BigNumber) {
            number = value
        } else if (typeof value === "string") {
            try {
                number = evaluate(value, this.unit)!
            } catch (e) {
                if (e instanceof Error) {
                    this.error = e.message
                } else {
                    this.error = `${e}`
                }
                return
            }
        } else {
            number = BigNumber(value)
        }
        // let number = typeof value === "string" ? parseFloat(value) : value
        this.signal.withLock(() => {
            if (this.autocorrect) {
                number = this.clip(number)
                if (this.hasSpecialValue() || number.comparedTo(this.value) !== 0) {
                    this._value = number
                    this.signal.emit({type: VALUE})
                }
            } else {
                if (this.hasSpecialValue() || number.comparedTo(this.value) !== 0) {
                    this._value = number
                    this.error = this.check(number)
                    this.signal.emit({type: VALUE})
                }
            }
        })
    }
    override get value(): BigNumber {
        // console.log(`BigNumber.value -> ${super.value}`)
        return super.value
    }

    clip(value: BigNumber) {
        if (this.min !== undefined && value.comparedTo(this.min)! < 0) {
            value = BigNumber(this.min)
        }
        if (this.max !== undefined && value.comparedTo(this.max)! > 0) {
            value = BigNumber(this.max)
        }
        return value
    }

    protected check(value: BigNumber) {
        if (this.min !== undefined && value.comparedTo(this.min)! < 0) {
            return `The value must not be below ${this.min}.`
        }
        if (this.max !== undefined && value.comparedTo(this.max)! > 0) {
            if (this.autocorrect) {
                value = BigNumber(this.max)
            } else {
                return `The value must not be above ${this.max}.`
            }
        }
        return undefined
    }
}