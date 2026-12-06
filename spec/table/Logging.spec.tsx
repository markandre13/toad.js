import { expect } from "chai"
import { Table } from "@toad/table/Table"
import { Logger } from "@toad/util/logger/Logger"
import { LogLevel } from "@toad/util/logger/LogLevel"
import { MemoryLogger } from "@toad/util/logger/MemoryLogger"
import { replaceChildren } from "toad.jsx"
import { beforeEach, describe, it } from "vitest"

describe("table logging", function () {
    beforeEach(function () {
        document.body.replaceChildren()
    })
    it("writes its debug messages to the logger of util/logger", function () {
        const memory = new MemoryLogger()
        Logger.setLogLevel(Table, LogLevel.DEBUG)
        Logger.setDestination(Table, memory)
        replaceChildren(document.body, <Table />)
        expect(memory.logs.map((entry) => entry.message)).to.include("Table::constructor()")
    })
    it("does not write debug messages at the default level WARN", function () {
        const memory = new MemoryLogger()
        Logger.setLogLevel(Table, LogLevel.WARN)
        Logger.setDestination(Table, memory)
        replaceChildren(document.body, <Table />)
        expect(memory.logs).to.have.lengthOf(0)
    })
})
