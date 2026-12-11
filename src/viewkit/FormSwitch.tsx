import { BooleanModel } from "../appkit/BooleanModel"
import { formItem } from "./Form"
import { Switch } from "./Switch"

export function FormSwitch(props: { model: BooleanModel }) {
    return formItem(props.model, <Switch model={props.model} />)
}
