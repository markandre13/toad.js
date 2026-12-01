/*
 *  The TOAD JavaScript/TypeScript GUI Library
 *  Copyright (C) 2018-2021 Mark-André Hopf <mhopf@mark13.org>
 *
 *  This program is free software: you can redistribute it and/or modify
 *  it under the terms of the GNU Affero General Public License as published by
 *  the Free Software Foundation, either version 3 of the License, or
 *  (at your option) any later version.
 *
 *  This program is distributed in the hope that it will be useful,
 *  but WITHOUT ANY WARRANTY; without even the implied warranty of
 *  MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.  See the
 *  GNU Affero General Public License for more details.
 *
 *  You should have received a copy of the GNU Affero General Public License
 *  along with this program.  If not, see <https://www.gnu.org/licenses/>.
 */

import { Model, type ModelOptions } from "./Model"
import { Signal } from "../reactive/Signal"
import { View } from "../viewkit/View"

/**
 * @category Application Model
 */
export class Action extends Model {
    private action = new Signal<any>()

    constructor(callback: () => void, options?: ModelOptions) {
        super(options)
        this.action.add(callback)
    }

    set value(_: any) {
        throw Error("Action.value can not be assigned a value")
    }

    get value(): any {
        throw Error("Action.value can not return a value")
    }

    trigger(data?: any): void {
        if (!this.enabled) {
            return
        }
        this.action.emit(data)
    }
}

export class ActionRegistry {
    actionId2Actions: Map<string, Set<Action>>
    actionId2Views: Map<string, Set<View>>
    view2ActionIds: Map<View, Set<string>>

    sigChanged: Signal

    constructor() {
        this.actionId2Actions = new Map<string, Set<Action>>()
        this.actionId2Views = new Map<string, Set<View>>()
        this.view2ActionIds = new Map<View, Set<string>>()
        this.sigChanged = new Signal()
    }

    registerAction(actionId: string, callback: () => void): Action {
        let action = new Action(callback)
        this.addAction(actionId, action)
        return action
    }

    addAction(actionId: string, action: Action): void {
        let actionsForActionId = this.actionId2Actions.get(actionId)
        if (!actionsForActionId) {
            actionsForActionId = new Set<Action>()
            this.actionId2Actions.set(actionId, actionsForActionId)
        }

        actionsForActionId.add(action)

        let viewsForActionId = this.actionId2Views.get(actionId)
        if (!viewsForActionId)
            return

        for (let view of viewsForActionId) {
            view.setModel(action)
        }
    }

    registerView(actionId: string, view: View): void {
        let actionIdsForView = this.view2ActionIds.get(view)
        if (!actionIdsForView) {
            actionIdsForView = new Set<string>()
            this.view2ActionIds.set(view, actionIdsForView)
        }
        actionIdsForView.add(actionId)

        let viewsForActionId = this.actionId2Views.get(actionId)
        if (!viewsForActionId) {
            viewsForActionId = new Set<View>()
            this.actionId2Views.set(actionId, viewsForActionId)
        }
        viewsForActionId.add(view)

        let actionsForActionId = this.actionId2Actions.get(actionId)
        if (!actionsForActionId)
            return

        for (let action of actionsForActionId) {
            view.setModel(action)
        }
    }

    unregisterView(view: View): void {
        let actionIds = this.view2ActionIds.get(view)
        if (!actionIds)
            return

        for (let actionId of actionIds) {
            let views = this.actionId2Views.get(actionId)
            if (!views)
                continue
            views.delete(view)
            if (views.size === 0) {
                this.actionId2Views.delete(actionId)
            }
            view.setModel(undefined)
        }
    }

    clear(): void {
        for (let entry of this.view2ActionIds) {
            entry[0].setModel(undefined)
        }
        this.actionId2Actions.clear()
        this.actionId2Views.clear()
        this.view2ActionIds.clear()
    }
}

export let globalController = new ActionRegistry()

export function action(actionId: string, action: () => void): Action { // FIXME: deprecated
  return globalController.registerAction(actionId, action)
}
