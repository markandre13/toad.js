import { type JSX, type HTMLElementProps } from "toad.jsx"
import { View } from "./View"
import { slot } from '../util/lsx'

import { Model } from "../appkit/Model"
import { ModelView, type ModelViewProps } from "./ModelView"
import styleBaseCss from "../style/tx-form.css?inline"
import styleNarrowCss from "../style/tx-form-narrow.css?inline"
import type { HTMLLabelElementProps } from "toad.jsx/html"

const styleBase = new CSSStyleSheet()
styleBase.replaceSync(styleBaseCss)

const styleNarrow = new CSSStyleSheet()
styleNarrow.replaceSync(styleNarrowCss)

interface FormProps extends HTMLElementProps {
    variant?: "wide" | "narrow"
}

export class Form extends View {
    constructor(init?: FormProps) {
        super(init)
        this.attachShadow({ mode: 'open' })
        if (init?.variant === "narrow") {
            this.shadowRoot!.adoptedStyleSheets = [styleBase, styleNarrow]
        } else {
            this.shadowRoot!.adoptedStyleSheets = [styleBase]
        }
        this.shadowRoot!.appendChild(slot())
    }
}

export function FormLabel<T>({ model, ...rest }: ModelViewProps<Model<T>> & HTMLLabelElementProps) {
    return <label class="tx-formlabel" {...rest}>{() => model?.label}</label>
}

export class FormField extends View { }

export class FormHelp<T> extends ModelView<Model<T>> {
    constructor(init?: ModelViewProps<Model<T>>) {
        super(init)
    }
    override updateView(): void {
        if (this.model?.error) {
            this.classList.add("tx-error")
            let text = this.model.error
            if (this.model.description) {
                text += '<br/>' + this.model.description
            }
            this.innerHTML = text
            return
        } else {
            this.classList.remove("tx-error")
        }
        if (this.model?.description) {
            this.innerHTML = this.model.description
        } else {
            this.innerHTML = ""
        }
    }
}

/**
 * the label, the field and the help of a form item
 *
 * @param label set to false when the field shows its own label, e.g. a button
 */
export function formItem(model: Model<any>, field: JSX.Element, options?: { label?: boolean }) {
    if (options?.label === false) {
        return (
            <>
                <FormField>{field}</FormField>
                <FormHelp model={model} />
            </>
        )
    }
    return (
        <>
            <FormLabel model={model} />
            <FormField>{field}</FormField>
            <FormHelp model={model} />
        </>
    )
}

View.define("tx-form", Form)

// View.define("tx-formlabel", FormLabel)
View.define("tx-formfield", FormField)
View.define("tx-formhelp", FormHelp)
