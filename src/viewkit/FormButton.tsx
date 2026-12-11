import { Action } from "../appkit/Action"
import { Button } from "./Button"
import { formItem } from "./Form"

export function FormButton(props: { action: Action }) {
    return formItem(props.action, <Button action={props.action} />, { label: false })
}
