import { OptionModelBase } from "../appkit/OptionModelBase"
import { formItem } from "./Form"
import { ComboBox } from "./ComboBox"
import { TextModel } from "../appkit/TextModel"

export function FormCombobox(props: { model: OptionModelBase<string | number>, text?: TextModel }) {
    return formItem(props.model, <ComboBox model={props.model} text={props.text} />)
}
