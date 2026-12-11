import { Model } from "../appkit/Model"
import { TextModel } from "../appkit/TextModel"
import { NumericModel } from "../appkit/NumericModel"
import { formItem } from "./Form"
import { Display } from "./Display"

export function FormDisplay(props: { model: TextModel | NumericModel<any> }) {
    return formItem(props.model as Model, <Display model={props.model} />)
}
