import { TextModel } from "../appkit/TextModel"
import { HtmlModel } from "../appkit/HtmlModel"
import { NumericModel } from "../appkit/NumericModel"
import { ModelView, type ModelViewProps } from "../viewkit/ModelView"

/**
 * @category View
 */
export class Display extends ModelView<TextModel|HtmlModel|NumericModel<any>> {

  constructor(init?: ModelViewProps<TextModel|HtmlModel|NumericModel<any>>) {
    super(init)
  }

  override updateView() {
    if (this.model === undefined) {
        this.innerText = ""
        return
    }
    this.model.applySpecialStyle(this)
    if (this.model.isUnknown() || this.model.isLoading()) {
        this.innerText = ""
        return
    }
    if (this.model instanceof TextModel) {
        this.innerText = this.model.value
        return
    }
    if (this.model instanceof HtmlModel) {
        this.innerHTML = this.model.value
        return
    }
    if (this.model instanceof NumericModel) {
        this.innerText = `${this.model.value}`
        return
    }
  }  
}

Display.define("tx-display", Display)
