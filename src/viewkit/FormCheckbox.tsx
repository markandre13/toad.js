import { BooleanModel } from "../appkit/BooleanModel"
import { Checkbox } from "./Checkbox"
import { formItem } from "./Form"

export function FormCheckbox(props: { model: BooleanModel }) {
    return formItem(props.model, <Checkbox model={props.model} />)
}
