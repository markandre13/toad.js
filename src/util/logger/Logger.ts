import { Temporal } from "temporal-polyfill"
import { LogLevel } from "./LogLevel"
import type { LogDestination } from "./LogDestination"
import { SysLogger } from "./SysLogger"

export class Logger {
    private static allLoggers = new Map<Function, Logger>()

    private maxLevel: LogLevel
    private facility: string
    private destination: LogDestination = SysLogger.get()

    private constructor(id: Function, maxLevel: LogLevel) {
        this.maxLevel = maxLevel
        this.facility = id.name
        Logger.allLoggers.set(id, this)
    }

    public static get(id: Function, maxLevel: LogLevel = LogLevel.WARN): Logger {
        let logger = Logger.allLoggers.get(id)
        if (logger !== undefined) {
            return logger
        }
        logger = new Logger(id, maxLevel)
        Logger.allLoggers.set(id, logger)
        return logger
    }
    static setLogLevel(id: Function, level: LogLevel): void {
        Logger.get(id).setLogLevel(level)
    }
    static setDestination(id: Function, destination: LogDestination): void {
        Logger.get(id).setDestination(destination)
    }
    setLogLevel(level: LogLevel): void {
        this.maxLevel = level
    }
    setDestination(destination: LogDestination) {
        this.destination = destination
    }

    error(message?: any, ...optionalParams: any[]): void {
        this.log(Temporal.Now.zonedDateTimeISO(), LogLevel.ERROR, message, ...optionalParams)
    }
    warn(message?: any, ...optionalParams: any[]): void {
        this.log(Temporal.Now.zonedDateTimeISO(), LogLevel.WARN, message, ...optionalParams)
    }
    info(message?: any, ...optionalParams: any[]): void {
        this.log(Temporal.Now.zonedDateTimeISO(), LogLevel.INFO, message, ...optionalParams)
    }
    debug(message?: any, ...optionalParams: any[]): void {
        this.log(Temporal.Now.zonedDateTimeISO(), LogLevel.DEBUG, message, ...optionalParams)
    }
    private log(time: Temporal.ZonedDateTime, level: LogLevel, message?: any, ...optionalParams: any[]): void {
        if (level > this.maxLevel) {
            return
        }
        this.destination.log(time, level, this.facility, message, ...optionalParams)
    }
}
