import { Model } from "../appkit/Model"
import { formItem } from "./Form"
import { TextField, type TextFieldModel } from "./TextField"

export function FormText(props: { model: TextFieldModel }) {
    return formItem(props.model as Model, <TextField model={props.model} />)
}
