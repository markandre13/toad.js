import type { Temporal } from "temporal-polyfill"
import type { LogLevel } from "./LogLevel"


export interface LogEntry {
    time: Temporal.ZonedDateTime
    level: LogLevel
    facility: string
    message?: any
    optionalParams: any[]
}
