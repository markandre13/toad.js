import type { Temporal } from "temporal-polyfill"
import type { LogLevel } from "./LogLevel"


export abstract class LogDestination {
    abstract log(time: Temporal.ZonedDateTime, level: LogLevel, facility: string, message?: any, ...optionalParams: any[]): void
}
