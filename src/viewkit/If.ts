import { type HTMLElementProps } from "toad.jsx"
import { ValueModel } from "../appkit/ValueModel"
import { ModelView } from "./ModelView"
import { BooleanModel } from "../appkit/BooleanModel"

interface IfPropsTrue extends HTMLElementProps {
    isTrue: BooleanModel
}
interface IfPropsFalse extends HTMLElementProps {
    isFalse: BooleanModel
}
interface IfPropsEqual<T> extends HTMLElementProps {
    model: ValueModel<T>
    isEqual: T
}
interface IfPropsModel<T> extends HTMLElementProps {
    model: ValueModel<T>
}

/**
 * @category View
 *
 * Conditionally views it's children by switching the display style between "" and "none"
 *
 * To keep the view layer free of application behaviour, more complex conditions
 * need to be handled with a Condition model.
 *
 * @example
 *     <If model={myModel} isEqual={"myValue"}>...</If>
 *     <If isTrue={myBoolModel}>...</If>
 *     <If isFalse={myBoolModel}>...</If>
 *
 * @example
 *     // application layer
 *     const myCondition = new Condition(() => {
 *         if myModelA.value < 50 {
 *             return true
 *         }
 *         return myModelB.value < 100
 *     }, [
 *         myModelA, myModelB // models to observe
 *     ])
 *     // view layer
 *     <If isTrue={myCondition}>...</If>
 */
export class If<T> extends ModelView<ValueModel<T>> {
    value: T
    constructor(props?: IfPropsTrue | IfPropsFalse | IfPropsEqual<T> | IfPropsModel<T>) {
        const { isTrue, isFalse, isEqual, ...init } = (props ?? {}) as Partial<IfPropsTrue & IfPropsFalse & IfPropsEqual<T>>
        let model: ValueModel<any> | undefined = init.model
        let value: any
        if (isTrue !== undefined) {
            value = true
            model = isTrue
        }
        if (isFalse !== undefined) {
            value = false
            model = isFalse
        }
        if (isEqual !== undefined) {
            value = isEqual
        }
        super({ ...init, model })
        this.value = value
    }

    override updateView() {
        if (this.model) {
            this.show(this.value === undefined ? !!this.model.value : this.model.value === this.value)
        }
    }
    private show(show: boolean) {
        this.style.display = show ? "" : "none"
    }
}
If.define("tx-if", If)