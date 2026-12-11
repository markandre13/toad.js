import type { NumericModel } from "@toad/appkit/NumericModel"
import { formItem } from "./Form"
import { TextField } from "./TextField"
import { Slider } from "./Slider"

export function FormSlider<V>(props: { model: NumericModel<any> }) {
    return formItem(props.model, <>
        <TextField model={props.model} style={{ width: "5em" }} />
        <Slider model={props.model} />
    </>)
}
