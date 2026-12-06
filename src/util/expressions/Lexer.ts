import BigNumber from 'bignumber.js'
import { ExpressionNode } from './ExpressionNode'

export class Lexer {
    i = 0;
    str: string
    stack: ExpressionNode[] = [];
    constructor(str: string) {
        this.str = str
    }
    static isspace(c: string) {
        return c == ' ' || c == '\n' || c == '\r' || c == '\t' || c == '\t'
    }
    static isnumber(c: string) {
        const code = c.charCodeAt(0)
        return code >= 0x30 && code <= 0x39
    }
    static isalpha(c: string) {
        // hack to handle units with special symbols
        if ("²³°%".includes(c)) {
            return true
        }
        const code = c.charCodeAt(0)
        // console.log(`isalpha ${c} 0x${code.toString(16).padStart(2, '0')} ${code >= 0x41 && code <= 0x5a || code >= 0x7a && code <= 0x91}`)
        return code >= 0x41 && code <= 0x5a || code >= 0x61 && code <= 0x7a
    }
    static islower(c: string) {
        return c >= "a" && c <= "z"
    }
    static isupper(text: string) {
        return /^[A-Z]+$/.test(text)
    }
    static isalnum(c: string) {
        return Lexer.isnumber(c) || Lexer.isalpha(c)
    }
    unlex(node: ExpressionNode | undefined) {
        if (node !== undefined) {
            this.stack.push(node)
        }
    }
    lex() {
        if (this.stack.length > 0) {
            return this.stack.pop()
        }
        let state = 0
        if (this.i >= this.str.length) {
            return undefined
        }
        let start = this.i
        while (true) {
            let c = this.str.at(this.i)
            // console.log(`state=${state}, i=${this.i}, c=${c}`)
            switch (state) {
                case 0:
                    if (c === undefined) {
                        return undefined
                    }
                    if (Lexer.isspace(c)) {
                        ++this.i
                        start = this.i
                        break
                    }
                    if (Lexer.isnumber(c)) {
                        ++this.i
                        state = 1
                        break
                    }
                    if (Lexer.isalpha(c)) {
                        state = 3
                        break
                    }
                    switch (c) {
                        case '+':
                        case '-':
                        case '*':
                        case '/':
                        case '(':
                        case ')':
                        case '=':
                        case ',':
                        case ':':
                            ++this.i
                            return new ExpressionNode(c)
                    }
                    return undefined
                case 1: // [0-9]?
                    if (c !== undefined && Lexer.isnumber(c)) {
                        ++this.i
                        break
                    }
                    if (c === '.' || c == 'e' || c == 'E') {
                        ++this.i
                        state = 2
                        break
                    }
                    return this.number(start)
                case 2: // [0-9]+[.eE]?
                    if (c !== undefined && Lexer.isnumber(c)) {
                        ++this.i
                        break
                    }
                    return this.number(start)
                case 3: // [a-zA-Z]+?
                    if (c !== undefined && Lexer.isalpha(c)) {
                        ++this.i
                        break
                    }
                    // lower case identifiers are unit symbols, e.g. 'm/s', 'm/s2', 'km/h'
                    if (Lexer.islower(this.str.charAt(start))) {
                        if (c !== undefined && Lexer.isnumber(c)) {
                            ++this.i
                            break
                        }
                        const next = this.str.at(this.i + 1)
                        if (c === '/' && next !== undefined && Lexer.isalpha(next)) {
                            ++this.i
                            break
                        }
                    }
                    // uppercase letters followed by digits are a cell reference like A1
                    if (c !== undefined && Lexer.isnumber(c) && Lexer.isupper(this.str.substring(start, this.i))) {
                        ++this.i
                        state = 4
                        break
                    }
                    return new ExpressionNode(this.str.substring(start, this.i))
                case 4: // [A-Z]+[0-9]+
                    if (c !== undefined && Lexer.isnumber(c)) {
                        ++this.i
                        break
                    }
                    return new ExpressionNode(this.cell(start))
            }
        }
    }

    /**
     * 'A1' => [0, 0], 'AA10' => [26, 9]
     */
    protected cell(start: number): number[] {
        const text = this.str.substring(start, this.i)
        const letters = text.match(/^[A-Z]+/)![0]
        const digits = text.substring(letters.length)
        let col = 0
        for (const c of letters) {
            col = col * 26 + (c.charCodeAt(0) - 0x40)
        }
        return [col - 1, parseInt(digits, 10) - 1]
    }

    protected number(start: number): ExpressionNode {
        const text = this.str.substring(start, this.i)
        let n: BigNumber
        try {
            n = BigNumber(text)
        } catch (e) {
            throw Error(`malformed number '${text}'`)
        }
        return new ExpressionNode(n)
    }
}
