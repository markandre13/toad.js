import { input } from "../util/lsx"
import { TextModel } from "../appkit/TextModel"
import { OptionBase } from "./OptionBase"
import * as popups from "./popup"
import { type ModelViewProps } from "./ModelView"
import { OptionModelBase } from "../appkit/OptionModelBase"

export interface ComboBoxProps<V> extends ModelViewProps<OptionModelBase<V>> {
    text?: TextModel
}

function labelText(label: string | number | HTMLElement): string {
    return typeof label === "object" ? label.textContent ?? "" : `${label}`
}

/**
 * @category View
 *
 * A text field with a popup list. Typing filters the list. With a TextOptionModel any typed
 * text becomes the value, with an OptionModel only the text of one of the items does.
 */
export class ComboBox<V> extends OptionBase<string | number> {
    override displayElement: HTMLInputElement
    textModel?: TextModel
    /** index of the item the keyboard points at, -1 when there is none */
    protected caret = -1
    /** true while the user types, the popup then shows only the matching items */
    protected typing = false

    constructor(init?: ComboBoxProps<V>) {
        super(init as any)
        this.textModel = init?.text
        this.displayElement = input()
        this.displayElement.type = "text"
        this.displayElement.onkeydown = this.keydown
        this.displayElement.oninput = () => this.onInput()
        this.displayElement.onblur = (ev: FocusEvent) => {
            if (this.popup && !(ev.relatedTarget instanceof Node && this.popup.contains(ev.relatedTarget))) {
                this.closePopup()
            }
            this.revertText()
        }

        this.finalize()
    }

    //
    // KEYS
    //
    override keydown(ev: KeyboardEvent) {
        if (this.model === undefined || !this.model.enabled) {
            return
        }
        switch (ev.key) {
            case "ArrowDown":
            case "ArrowUp": {
                ev.preventDefault()
                const step = ev.key === "ArrowDown" ? 1 : -1
                if (this.popup === undefined) {
                    this.openPopup()
                } else if (!this.model.delayUpdate) {
                    if (step > 0) {
                        this.model.next()
                    } else {
                        this.model.prev()
                    }
                } else {
                    this.moveCaret(step)
                }
            } break
            case "Enter": {
                if (this.popup !== undefined) {
                    ev.preventDefault()
                    if (this.caret !== -1) {
                        this.select(this.caret)
                    } else {
                        this.commitText()
                    }
                    this.closePopup()
                } else if (this.model.isEditable) {
                    ev.preventDefault()
                    this.commitText()
                }
                this.revertText()
            } break
            case "Escape": {
                if (this.popup !== undefined) {
                    ev.preventDefault()
                    this.closePopup()
                    this.revertText()
                }
            } break
        }
    }

    protected moveCaret(step: number) {
        const items = this.popup!.children[0].children
        let idx = this.caret
        if (step > 0) {
            while (idx < items.length - 1) {
                ++idx
                if ((items[idx] as HTMLElement).style.display !== "none") {
                    this.caret = idx
                    break
                }
            }
        } else {
            if (idx < 0) {
                idx = items.length
            }
            while (idx > 0) {
                --idx
                if ((items[idx] as HTMLElement).style.display !== "none") {
                    this.caret = idx
                    break
                }
            }
        }
        this.updatePopup()
    }

    //
    // TEXT INPUT
    //
    protected onInput() {
        if (this.model === undefined) {
            return
        }
        this.typing = true
        this.updateModel()
        if (this.hasMatch()) {
            if (this.popup === undefined) {
                // while the typed text differs from the value, no item has the caret
                this.caret = this.displayElement.value === this.displayText() ? this.model.index ?? -1 : -1
                super.openPopup()
            }
            this.updatePopup()
        } else {
            this.closePopup()
        }
    }

    /**
     * applies the typed text to the model: a TextOptionModel takes any text, other
     * models only take the text when it is the label of one of their items
     */
    protected commitText() {
        if (!this.model) {
            return
        }
        const text = this.displayElement.value
        if (this.model.isEditable) {
            this.model.value = (typeof this.model.value === "number" ? Number.parseFloat(text) : text) as any
            return
        }
        const idx = this.indexOfText(text)
        if (idx !== undefined) {
            this.model.index = idx
        }
    }

    /**
     * shows the label of the model's value again, discarding text which is not a valid value
     */
    protected revertText() {
        if (this.model && !this.model.isEditable) {
            this.displayElement.value = this.displayText()
        }
    }

    protected indexOfText(text: string): number | undefined {
        let found: number | undefined
        this.model!.forEach((_value, label, idx) => {
            if (found === undefined && labelText(label) === text) {
                found = idx
            }
        })
        return found
    }

    /**
     * the text shown for the model's value: the label of the item, or the value itself
     */
    protected displayText(): string {
        const model = this.model!
        if (model.isUnknown() || model.isLoading()) {
            return ""
        }
        let text = `${model.value}`
        model.forEach((value, label) => {
            if (value === model.value) {
                text = labelText(label)
            }
        })
        return text
    }

    override updateModel() {
        if (this.textModel) {
            this.textModel.value = this.displayElement.value
        }
        if (!this.model?.delayUpdate) {
            this.commitText()
        }
    }

    //
    // POPUP
    //
    protected isShown(label: string | number | HTMLElement): boolean {
        if (!this.typing) {
            return true
        }
        const text = this.displayElement.value
        if (this.model!.delayUpdate && text === this.displayText()) {
            return true
        }
        return labelText(label).toLowerCase().includes(text.toLowerCase())
    }

    protected hasMatch(): boolean {
        let found = false
        this.model!.forEach((_value, label) => {
            if (this.isShown(label)) {
                found = true
            }
        })
        return found
    }

    protected updatePopup() {
        if (this.popup === undefined || this.model === undefined) {
            return
        }
        const items = this.popup.children[0].children
        const selected = this.model.index
        if (!this.model.delayUpdate) {
            this.caret = selected ?? -1
        }
        this.model.forEach((_value, label, idx) => {
            const item = items[idx] as HTMLElement
            item.style.display = this.isShown(label) ? "" : "none"
            item.classList.toggle("tx-selected", idx === selected)
            item.classList.toggle("tx-caret", idx === this.caret)
        })
    }

    override openPopup() {
        this.typing = false
        this.caret = this.model?.index ?? -1
        super.openPopup()
    }

    protected override closePopup() {
        this.hover = undefined
        this.caret = -1
        const popup = this.popup
        if (popup !== undefined) {
            // clear first: removing the popup may blur the input, which calls closePopup() again
            this.popup = undefined
            popups.closePopup(popup)
            this.shadowRoot!.removeChild(popup)
        }
    }

    override focusToItem() {
        this.updatePopup()
    }

    override updateView() {
        super.updateView()
        if (this.model !== undefined) {
            this.displayElement.value = this.displayText()
        }
        this.focusToItem()
    }
}

ComboBox.define("tx-combobox", ComboBox)
