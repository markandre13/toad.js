import { PlainDateModel } from "../appkit/PlainDateModel"
import { ZonedDateTimeModel } from "../appkit/ZonedDateTimeModel"
import { DatePicker } from "./DatePicker"
import { formItem } from "./Form"

export function FormDatePicker(props: { model: PlainDateModel | ZonedDateTimeModel }) {
    return formItem(props.model, <DatePicker model={props.model} />)
}
