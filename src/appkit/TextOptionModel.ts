import { OptionModel } from "./OptionModel"
import { type OptionModelOptions } from "./OptionModelBase"

/**
 * @category Application Model
 *
 * An OptionModel which also accepts values that are not in the list,
 * e.g. the user types a value into a ComboBox.
 */
export class TextOptionModel<O extends OptionModelOptions<string> = OptionModelOptions<string>> extends OptionModel<string, void, O> {
    constructor(value: string, list: ReadonlyArray<string>, options?: O) {
        super(value, list, options)
    }
    override get isEditable(): boolean {
        return true
    }
}
