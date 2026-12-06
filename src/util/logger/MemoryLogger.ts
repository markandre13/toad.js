import type { Temporal } from "temporal-polyfill"
import type { LogDestination } from "./LogDestination"
import type { LogEntry } from "./LogEntry"
import type { LogLevel } from "./LogLevel"
import { SysLogger } from "./SysLogger"


export class MemoryLogger implements LogDestination {
    readonly logs: LogEntry[] = [];
    log(time: Temporal.ZonedDateTime, level: LogLevel, facility: string, message?: any, ...optionalParams: any[]): void {
        this.logs.push({ time, level, facility, message, optionalParams })
    }
    dump() {
        const logger = SysLogger.get()
        for (const log of this.logs) {
            logger.log(log.time, log.level, log.facility, log.message, ...log.optionalParams)
        }
    }
}
