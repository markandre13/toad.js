import type { Temporal } from "temporal-polyfill"
import type { LogDestination } from "./LogDestination"
import { LogLevel } from "./LogLevel"

export class SysLogger implements LogDestination {
    private static _singleton: SysLogger | undefined
    static get() {
        if (this._singleton === undefined) {
            this._singleton = new SysLogger()
        }
        return this._singleton
    }
    log(time: Temporal.ZonedDateTime, level: LogLevel, facility: string, message?: any, ...optionalParams: any[]): void {
        switch (level) {
            case LogLevel.ERROR:
                console.error(`${time.toPlainDateTime()} ${LogLevel[level]} [${facility}] ${message}`, ...optionalParams)
                break
            case LogLevel.WARN:
                console.warn(`${time.toPlainDateTime()} ${LogLevel[level]} [${facility}] ${message}`, ...optionalParams)
                break
            case LogLevel.INFO:
                console.info(`${time.toPlainDateTime()} ${LogLevel[level]} [${facility}] ${message}`, ...optionalParams)
                break
            case LogLevel.DEBUG:
                console.debug(`${time.toPlainDateTime()} ${LogLevel[level]} [${facility}] ${message}`, ...optionalParams)
                break
        }
    }
}
