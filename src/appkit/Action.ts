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
import { View } from "../viewkit/View"

/**
 * An Action is a model which wraps a function and can be enabled/disabled like a model.
 * 
 * Button's for example takes Action as a model and invokes it's function
 * when the button is pressed.
 *
 * @category Application Model
 */
export class Action<T = void> extends Model {
    private callback: (data: T) => void

    constructor(callback: (data: T) => void, options?: ModelOptions) {
        super(options)
        this.callback = callback
    }

    trigger(data: T): void {
        if (!this.enabled) {
            return
        }
        this.callback(data)
    }
}

/**
 * The action registry decouples the application layer from the view layer.
 * 
 * The application layer can register an action with an id, e.g. "file|new"
 * and the view layer can locate that action using this id.
 * 
 * The main use at the moment is the menubar provided by <Menu>.
 */
class ActionRegistry {

    private actionId2Actions = new Map<string, Set<Action>>()
    private actionId2Views = new Map<string, Set<View>>()
    private view2ActionIds = new Map<View, Set<string>>()

    /**
     * Register an action by id to be looked up by views.
     * 
     * @param actionId An id under which views can locate the registered action.
     * @param callbackOrAction The action to be registered
     * @returns the Action being registered
     */
    registerAction(actionId: string, callbackOrAction: Action | ((data: any) => void)): Action {
        let action: Action
        if (typeof callbackOrAction === "function") {
            action = new Action(callbackOrAction)
        } else {
            action = callbackOrAction
        }

        let actionsForActionId = this.actionId2Actions.get(actionId)
        if (!actionsForActionId) {
            actionsForActionId = new Set<Action>()
            this.actionId2Actions.set(actionId, actionsForActionId)
        }

        actionsForActionId.add(action)

        let viewsForActionId = this.actionId2Views.get(actionId)
        if (!viewsForActionId) {
            return action
        }

        for (let view of viewsForActionId) {
            view.setModel(action)
        }
        return action
    }

    /**
     * views can register to have their setModel() method called with an
     * action, when that action is registered under the given actionId.
     * 
     * when the action is already registered, the view's setModel() method
     * will be called at once.
     */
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

    /**
     * Trigger the enabled actions registered under the actionId.
     *
     * @returns true when an action was triggered
     */
    trigger(actionId: string): boolean {
        let triggered = false
        for (const action of this.actionId2Actions.get(actionId) ?? []) {
            if (action.enabled) {
                action.trigger()
                triggered = true
            }
        }
        return triggered
    }

    /**
     * Unregister the view from the action registry.
     * 
     * Calls the view's setModel(undefined) method in case the view was previously
     * registered.
     * 
     * @param view 
     */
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

    /**
     * Unregister all views and actions.
     * 
     * Usually only needed for testing.
     */
    clear(): void {
        for (let entry of this.view2ActionIds) {
            entry[0].setModel(undefined)
        }
        this.actionId2Actions.clear()
        this.actionId2Views.clear()
        this.view2ActionIds.clear()
    }
}

export const actionRegistry = new ActionRegistry()

export function action<T = void>(actionId: string, action: (data: T) => void): Action {
    return actionRegistry.registerAction(actionId, action)
}
