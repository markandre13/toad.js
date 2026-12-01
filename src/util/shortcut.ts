import { Lexer } from "./expressions/Lexer"

interface KeyInfo {
    /**
     * list of KeyboardEvent codes
     */
    code: string[]
    /**
     * symbol on the keyboard / to be used in menu window
     */
    symbol: {
        mac: string
        pc: string
    }
    /**
     * valid names when using it in a keyboard shortcut
     */
    names: string[]
}

const keydefinitions: KeyInfo[] = [
    {
        code: ["Escape"],
        symbol: { mac: "⎋", pc: "esc" },
        names: ["esc", "escape"]
    }, {
        code: ["CapsLock"],
        symbol: { mac: "", pc: "" },
        names: ["caps", "capslock"]
    }, {
        code: ["ShiftRight", "ShiftLeft"],
        symbol: { mac: "⇧", pc: "⇧" },
        names: ["shift"]
    }, {
        code: ["ControlLeft", "ControlRight"],
        symbol: { mac: "⌃", pc: "ctrl" },
        names: ["ctrl", "control"]
    }, {
        code: ["AltLeft", "AltRight"],
        symbol: { mac: "⌥", pc: "win" },
        names: ["opt", "option", "win", "windows"]
    }, {
        code: ["MetaLeft", "MetaRight"],
        symbol: { mac: "⌘", pc: "alt" },
        names: ["cmd", "command", "alt"]
    }, {
        code: ["Enter"],
        symbol: { mac: "⏎", pc: "⏎" },
        names: ["return"]
    }, {
        code: ["NumpadEnter"],
        symbol: { mac: "⌤", pc: "enter" },
        names: ["enter"]
    }, {
        code: ["Backspace"],
        symbol: { mac: "⌫", pc: "backspace" },
        names: ["bksp", "backspace"]
    }, {
        code: ["Delete"],
        symbol: { mac: "⌦", pc: "␡" },
        names: ["del", "delete"]
    }, {
        code: ["Home"],
        symbol: { mac: "↖", pc: "↖" },
        names: ["home"]
    }, {
        code: ["End"],
        symbol: { mac: "↘", pc: "↘" },
        names: ["end"]
    }, {
        code: ["PageUp"],
        symbol: { mac: "⇞", pc: "⇞" },
        names: ["pgup", "pageup"]
    }, {
        code: ["PageDown"],
        symbol: { mac: "⇟", pc: "⇟" },
        names: ["pgdn", "pagedown"]
    }, {
        code: ["Numlock"],
        symbol: { mac: "⌧", pc: "numlock" },
        names: ["clear", "num"]
    }, {
        code: ["ArrowLeft"],
        symbol: { mac: "←", pc: "←" },
        names: ["left"]
    }, {
        code: ["ArrowRight"],
        symbol: { mac: "→", pc: "→" },
        names: ["right"]
    }, {
        code: ["ArrowUp"],
        symbol: { mac: "↑", pc: "↑" },
        names: ["up"]
    }, {
        code: ["ArrowDown"],
        symbol: { mac: "↓", pc: "↓" },
        names: ["down"]
    }
]

export class ShortCutWrangler {
    private name2def = new Map<string, KeyInfo>()
    constructor() {
        for (let def of keydefinitions) {
            for (let name of def.names) {
                this.name2def.set(name, def)
            }
        }
    }
    asDisplayString(shortcut: string) {
        let text = ""
        const parts = shortcut.toLowerCase().split("+")
        for (const part of parts) {
            let def = this.def(part)
            if (def === undefined) {
                throw Error(`unknown key name '${part}' in shortcut '${shortcut}'`)
            }
            text += def.symbol.mac
        }
        return text
    }
    def(name: string): KeyInfo | undefined {
        if (name.length === 1 && Lexer.isalnum(name)) {
            name = name.toUpperCase()
            return {
                code: [name],
                symbol: { mac: name, pc: name },
                names: [name]
            }
        }
        return this.name2def.get(name)
    }

}
