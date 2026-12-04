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
    // /**
    //  * the character the key produces, used when the key is identified by its
    //  * character instead of its code, e.g. "+" which needs shift on a US keyboard
    //  */
    // char?: string
}

const keydefinitions: KeyInfo[] = [
    {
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
        code: ["Escape"],
        symbol: { mac: "⎋", pc: "esc" },
        names: ["esc", "escape"]
    }, {
        code: ["CapsLock"],
        symbol: { mac: "⇪", pc: "" },
        names: ["caps", "capslock"]
    }, {
        code: ["ShiftRight", "ShiftLeft"],
        symbol: { mac: "⇧", pc: "⇧" },
        names: ["shift"]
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
    }, {
        code: ["BracketLeft"],
        symbol: { mac: "[", pc: "[" },
        names: ["["]
    }, {
        code: ["BracketRight"],
        symbol: { mac: "]", pc: "]" },
        names: ["]"]
    }, {
        code: ["Semicolon"],
        symbol: { mac: ";", pc: ";" },
        names: [";"]
    }, {
        code: ["Quote"],
        symbol: { mac: "'", pc: "'" },
        names: ["'"]
    }, {
        code: ["Backslash"],
        symbol: { mac: "\\", pc: "\\" },
        names: ["\\"]
    }, {
        code: ["Comma"],
        symbol: { mac: ",", pc: "," },
        names: [","]
    }, {
        code: ["Period"],
        symbol: { mac: ".", pc: "." },
        names: ["."]
    }, {
        code: ["Slash"],
        symbol: { mac: "/", pc: "/" },
        names: ["/"]
    }, {
    //     code: ["Minus"],
    //     symbol: { mac: "-", pc: "-" },
    //     names: ["-"]
    // }, {
        code: ["Equal"],
        symbol: { mac: "=", pc: "=" },
        names: ["="]
    }, {
        code: ["Backquote"],
        symbol: { mac: "`", pc: "`" },
        names: ["`"]
    }, {
        code: ["Numpad0"],
        symbol: { mac: "0", pc: "0" },
        names: ["numpad0"]
    }, {
        code: ["Numpad1"],
        symbol: { mac: "1", pc: "1" },
        names: ["numpad1"]
    }, {
        code: ["Numpad2"],
        symbol: { mac: "2", pc: "2" },
        names: ["numpad2"]
    }, {
        code: ["Numpad3"],
        symbol: { mac: "3", pc: "3" },
        names: ["numpad3"]
    }, {
        code: ["Numpad4"],
        symbol: { mac: "4", pc: "4" },
        names: ["numpad4"]
    }, {
        code: ["Numpad5"],
        symbol: { mac: "5", pc: "5" },
        names: ["numpad5"]
    }, {
        code: ["Numpad6"],
        symbol: { mac: "6", pc: "6" },
        names: ["numpad6"]
    }, {
        code: ["Numpad7"],
        symbol: { mac: "7", pc: "7" },
        names: ["numpad7"]
    }, {
        code: ["Numpad8"],
        symbol: { mac: "8", pc: "8" },
        names: ["numpad8"]
    }, {
        code: ["Numpad9"],
        symbol: { mac: "9", pc: "9" },
        names: ["numpad9"]
    }, {
        code: ["NumpadAdd"],
        symbol: { mac: "+", pc: "+" },
        names: ["+", "numpad+"]
    }, {
        code: ["NumpadSubtract"],
        symbol: { mac: "-", pc: "-" },
        names: ["-"]
    }, {
        code: ["NumpadMultiply"],
        symbol: { mac: "*", pc: "*" },
        names: ["numpad*"]
    }, {
        code: ["NumpadDivide"],
        symbol: { mac: "/", pc: "/" },
        names: ["numpad/"]
    }, {
        code: ["NumpadDecimal"],
        symbol: { mac: ".", pc: "." },
        names: ["numpad."]
    }, {
        code: ["NumpadEqual"],
        symbol: { mac: "=", pc: "=" },
        names: ["numpad="]
    }
]

/**
 * true when running on an macOS
 */
export function isMac(): boolean {
    return navigator.platform.startsWith("Mac")
}

type Modifier = "ctrlKey" | "metaKey" | "shiftKey" | "altKey"

function modifierOf(def: KeyInfo): Modifier | undefined {
    const code = def.code[0]
    if (code.startsWith("Control")) return "ctrlKey"
    if (code.startsWith("Meta")) return "metaKey"
    if (code.startsWith("Shift")) return "shiftKey"
    if (code.startsWith("Alt")) return "altKey"
    return undefined
}

export class ShortCutWrangler {
    private name2def = new Map<string, KeyInfo>()
    private mac: boolean
    constructor(mac: boolean = isMac()) {
        this.mac = mac
        let kd = keydefinitions

        // TODO: ideally, we would need separate shortcut definitions for mac and pc
        //       as where mac usually uses CMD or menu shortcuts, pc uses CTRL and so on.
        //       for now we just map the names used in the shortcut definition to other
        //       keys
        if (!mac) {
            kd = structuredClone(kd)
            const CTRL = 0
            const OPT_WIN = 1
            const CMD_ALT = 2

            const ctrl = kd[CTRL].names
            const opt_win = kd[OPT_WIN].names
            const cmd_alt = kd[CMD_ALT].names

            kd[CMD_ALT].names = opt_win
            kd[OPT_WIN].names = ctrl
            kd[CTRL].names = cmd_alt
        }

        for (let def of kd) {
            for (let name of def.names) {
                this.name2def.set(name, def)
            }
        }
    }
    asDisplayString(shortcut: string) {
        const symbols: string[] = []
        const parts = this.parse(shortcut)
        for (const part of parts) {
            let def = this.def(part)
            if (def === undefined) {
                throw Error(`unknown key name '${part}' in shortcut '${shortcut}'`)
            }
            if (this.mac) {
                symbols.push(def.symbol.mac)
            } else {
                const pc = def.symbol.pc
                symbols.push(pc.charAt(0).toUpperCase() + pc.slice(1))
            }
        }
        return this.mac ? symbols.join("") : symbols.join("+")
    }
    /**
     * true when the keyboard event is the given shortcut, e.g. "cmd+z"
     *
     * the event's code must be the key's code and its modifier keys must be
     * exactly those of the shortcut
     */
    matches(shortcut: string, event: KeyboardEvent): boolean {
        const modifiers: Record<Modifier, boolean> = { ctrlKey: false, metaKey: false, shiftKey: false, altKey: false }
        let key: KeyInfo | undefined
        for (const part of this.parse(shortcut)) {
            const def = this.def(part)
            if (def === undefined) {
                throw Error(`unknown key name '${part}' in shortcut '${shortcut}'`)
            }
            const modifier = modifierOf(def)
            if (modifier) {
                modifiers[modifier] = true
            } else {
                key = def
            }
        }
        if (key === undefined || !key.code.includes(event.code)) {
            return false
        }
        return event.ctrlKey === modifiers.ctrlKey
            && event.metaKey === modifiers.metaKey
            && event.shiftKey === modifiers.shiftKey
            && event.altKey === modifiers.altKey
    }
    parse(shortcut: string): string[] {
        const out: string[] = []
        let state = 0
        let start = 0, i = 0
        for(const char of shortcut) {
            switch(state) {
                case 0:
                    start = i
                    state = 1
                    break
                case 1:
                    if (char === '+') {
                        out.push(shortcut.substring(start, i))
                        state = 0
                    }
            }
            ++i
        }
        if (state === 0) {
            console.log(`${start} ${i}`)
            throw Error(`syntax error in shortcut '${shortcut}'`)
        }
        out.push(shortcut.substring(start, i))
        return out
    }
    def(name: string): KeyInfo | undefined {
        if (name.length === 1 && Lexer.isalnum(name)) {
            const upper = name.toUpperCase()
            return {
                code: [Lexer.isnumber(name) ? `Digit${name}` : `Key${upper}`],
                symbol: { mac: upper, pc: upper },
                names: [name]
            }
        }
        return this.name2def.get(name)
    }

}
