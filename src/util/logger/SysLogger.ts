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
        const x = (new Error().stack?.split('\n')[3].split('/'))!
        facility = x[x.length - 1]
        switch (level) {
            case LogLevel.ERROR:
                console.error(`${time.toJSON()} ${LogLevel[level]} [${facility}] ${message}`, ...optionalParams)
                break
            case LogLevel.WARN:
                console.warn(`${time.toJSON()} ${LogLevel[level]} [${facility}] ${message}`, ...optionalParams)
                break
            case LogLevel.INFO:
                console.info(`${time.toJSON()} ${LogLevel[level]} [${facility}] ${message}`, ...optionalParams)
                break
            case LogLevel.DEBUG:
                console.debug(`${time.toJSON()} ${LogLevel[level]} [${facility}] ${message}`, ...optionalParams)
                break
        }
    }
}
