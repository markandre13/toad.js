import { ZonedDateTimeModel } from "../appkit/ZonedDateTimeModel"
import { formItem } from "./Form"
import { TimePicker } from "./TimePicker"

export function FormTimePicker(props: { model: ZonedDateTimeModel }) {
    return formItem(props.model, <TimePicker model={props.model} />)
}
