import { OptionModelBase } from "../appkit/OptionModelBase"
import { formItem } from "./Form"
import { Select } from "./Select"

export function FormSelect<V>(props: { model: OptionModelBase<V> }) {
    return formItem(props.model, <Select model={props.model} />)
}
