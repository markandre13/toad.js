import { expect } from 'chai'
import * as dom from "@toad/util/dom"
import { MenuButton } from '@toad/viewkit/detail/menu/MenuButton'
import { Menu } from '@toad/viewkit/Menu'
import { action, actionRegistry } from '@toad/appkit/Action'
import { BrowserUser } from 'clickclick.js'
import { isMac } from '@toad/util/shortcut'
import { replaceChildren } from 'toad.jsx'
import { afterEach, beforeEach, describe, it } from 'vitest'
import { sleep } from '../testlib'

describe("view", function() {

    describe("menubar", function() {
        const config = [
            {
                name: "file",
                label: "File",
                sub: [
                    { name: "new", label: "New" },
                    { name: "open", label: "Open" },
                    { name: "close", label: "Close" },
                    { name: "quit", label: "Quit" },
                ],
            },
            {
                name: "edit",
                label: "Edit",
                sub: [
                    { name: "undo", label: "Undo", shortcut: "cmd+z" },
                    { name: "redo", label: "Redo", shortcut: "cmd+y" },
                    { name: "cut", label: "Cut", shortcut: "cmd+x" },
                    { name: "copy", label: "Copy", shortcut: "cmd+c" },
                    { name: "paste", label: "Paste", shortcut: "cmd+v" },
                    { name: "delete", label: "Delete", shortcut: "del" },
                    {
                        name: "search",
                        label: "Search",
                        sub: [
                            { name: "searchDialog", label: "Search..." },
                            { name: "forward", label: "Forward" },
                            { name: "backward", label: "Backward" },
                        ],
                    },
                ],
            },
        ]

        function renderMenu() {
            replaceChildren(document.body, <>
                <Menu layout={config} />
                <div id="outside" style={{ position: "fixed", left: "0", top: "400px", width: "50px", height: "50px" }}></div>
            </>)
        }

        let user: BrowserUser

        beforeEach(() => {
            user = new BrowserUser()
        })

        describe("release outside", function() {
            // runs first: earlier tests leave document mouseup listeners behind
            it("down, drag into submenu, drag outside and release closes the menu", async function() {
                renderMenu()
                let edit = findMenuButton("edit")
                user.move(edit)
                user.down()
                expect(buttonIsActive(edit)).to.equal(true)
                expect(buttonHasPopup(edit)).to.equal(true)

                let search = findMenuButton("search")
                user.move(search)
                expect(buttonIsActive(search)).to.equal(true)
                expect(buttonHasPopup(search)).to.equal(true)

                let forward = findMenuButton("forward")
                user.move(forward)
                user.move(outside())

                user.up()
                await sleep()

                expect(buttonIsActive(edit)).to.equal(false)
                expect(buttonHasPopup(edit)).to.equal(false)
                expect(buttonIsActive(search)).to.equal(false)
                expect(buttonHasPopup(search)).to.equal(false)
            })

            it("down, drag to neighbouring button and entry, drag outside and release closes the menu", async function() {
                renderMenu()
                let file = findMenuButton("file")
                user.move(file)
                user.down()
                expect(buttonIsActive(file)).to.equal(true)
                expect(buttonHasPopup(file)).to.equal(true)

                let edit = findMenuButton("edit")
                user.move(edit)
                expect(buttonIsActive(edit)).to.equal(true)
                expect(buttonHasPopup(edit)).to.equal(true)

                let undo = findMenuButton("undo")
                user.move(undo)
                user.move(outside())

                user.up()
                await sleep()

                expect(buttonIsActive(file)).to.equal(false)
                expect(buttonHasPopup(file)).to.equal(false)
                expect(buttonIsActive(edit)).to.equal(false)
                expect(buttonHasPopup(edit)).to.equal(false)
            })
        })

        describe("click interaction", function() {
    
            it("menu opens after 1st click, closes after 2nd click", function() {
                renderMenu()
                let button = findMenuButton("edit")
                expect(buttonIsActive(button)).to.equal(false)
                expect(buttonHasPopup(button)).to.equal(false)

                user.move(button)
                expect(buttonIsActive(button)).to.equal(false)
                expect(buttonHasPopup(button)).to.equal(false)

                user.down()
                expect(buttonIsActive(button)).to.equal(true)
                expect(buttonHasPopup(button)).to.equal(true)

                user.up()
                expect(buttonIsActive(button)).to.equal(true)
                expect(buttonHasPopup(button)).to.equal(true)

                user.down()
                expect(buttonIsActive(button)).to.equal(true)
                expect(buttonHasPopup(button)).to.equal(true)

                user.up()
                expect(buttonIsActive(button)).to.equal(false)
                expect(buttonHasPopup(button)).to.equal(false)
            })

            it("menu closes after clicking neighbouring button", function() {
                renderMenu()
                let file = findMenuButton("file")
                let edit = findMenuButton("edit")

                user.move(file)
                expect(buttonIsActive(file)).to.equal(false)
                expect(buttonHasPopup(file)).to.equal(false)

                user.down()
                expect(buttonIsActive(file)).to.equal(true)
                expect(buttonHasPopup(file)).to.equal(true)

                user.up()
                expect(buttonIsActive(file)).to.equal(true)
                expect(buttonHasPopup(file)).to.equal(true)

                user.move(outside())
                expect(buttonIsActive(file)).to.equal(true)
                expect(buttonHasPopup(file)).to.equal(true)
                user.move(edit)
                expect(buttonIsActive(file)).to.equal(true)
                expect(buttonHasPopup(file)).to.equal(true)
                expect(buttonIsActive(edit)).to.equal(false)
                expect(buttonHasPopup(edit)).to.equal(false)

                user.down()
                expect(buttonIsActive(file)).to.equal(false)
                expect(buttonHasPopup(file)).to.equal(false)
                expect(buttonIsActive(edit)).to.equal(true)
                expect(buttonHasPopup(edit)).to.equal(true)

                user.up()
                expect(buttonIsActive(file)).to.equal(false)
                expect(buttonHasPopup(file)).to.equal(false)
                expect(buttonIsActive(edit)).to.equal(true)
                expect(buttonHasPopup(edit)).to.equal(true)
            })
            
            it("menu closes along with it's children after clicking neighbouring button", function() {
                renderMenu()
                let file = findMenuButton("file")
                let edit = findMenuButton("edit")

                user.move(edit)
                expect(buttonIsActive(edit)).to.equal(false)
                expect(buttonHasPopup(edit)).to.equal(false)

                user.down()
                expect(buttonIsActive(edit)).to.equal(true)
                expect(buttonHasPopup(edit)).to.equal(true)

                user.up()
                expect(buttonIsActive(edit)).to.equal(true)
                expect(buttonHasPopup(edit)).to.equal(true)

                user.move(outside())
                expect(buttonIsActive(edit)).to.equal(true)
                expect(buttonHasPopup(edit)).to.equal(true)
                
                let search = findMenuButton("search")
                user.move(search)
                expect(buttonIsActive(edit)).to.equal(true)
                expect(buttonHasPopup(edit)).to.equal(true)
                expect(buttonIsActive(search)).to.equal(false)
                expect(buttonHasPopup(search)).to.equal(false)

                user.down()
                expect(buttonIsActive(edit)).to.equal(true)
                expect(buttonHasPopup(edit)).to.equal(true)
                expect(buttonIsActive(search)).to.equal(true)
                expect(buttonHasPopup(search)).to.equal(true)

                user.up()
                expect(buttonIsActive(edit)).to.equal(true)
                expect(buttonHasPopup(edit)).to.equal(true)
                expect(buttonIsActive(search)).to.equal(true)
                expect(buttonHasPopup(search)).to.equal(true)
                
                user.move(outside())
                expect(buttonIsActive(edit)).to.equal(true)
                expect(buttonHasPopup(edit)).to.equal(true)
                expect(buttonIsActive(search)).to.equal(true)
                expect(buttonHasPopup(search)).to.equal(true)

                user.move(file)
                expect(buttonIsActive(file)).to.equal(false)
                expect(buttonHasPopup(file)).to.equal(false)
                expect(buttonIsActive(edit)).to.equal(true)
                expect(buttonHasPopup(edit)).to.equal(true)
                expect(buttonIsActive(search)).to.equal(true)
                expect(buttonHasPopup(search)).to.equal(true)

                user.down()
                expect(buttonIsActive(file)).to.equal(true)
                expect(buttonHasPopup(file)).to.equal(true)
                expect(buttonIsActive(edit)).to.equal(false)
                expect(buttonHasPopup(edit)).to.equal(false)
                expect(buttonIsActive(search)).to.equal(false)
                expect(buttonHasPopup(search)).to.equal(false)

                user.up()
            })

        })
        
        describe("drag interaction", function() {
            it("down, drag to entry and up", function() {
                renderMenu()
                let file = findMenuButton("file")
                expect(buttonIsActive(file)).to.equal(false)
                expect(buttonHasPopup(file)).to.equal(false)

                user.move(file)
                expect(buttonIsActive(file)).to.equal(false)
                expect(buttonHasPopup(file)).to.equal(false)

                user.down()
                expect(buttonIsActive(file)).to.equal(true)
                expect(buttonHasPopup(file)).to.equal(true)
                
                user.move(outside())
                expect(buttonIsActive(file)).to.equal(true)
                expect(buttonHasPopup(file)).to.equal(true)
                
                let newFile = findMenuButton("new")
                expect(buttonIsActive(newFile)).to.equal(false)
                expect(buttonHasPopup(newFile)).to.equal(false)

                user.move(newFile)
                expect(buttonIsActive(file)).to.equal(true)
                expect(buttonHasPopup(file)).to.equal(true)
                expect(buttonIsActive(newFile)).to.equal(true)
                expect(buttonHasPopup(newFile)).to.equal(false)
                
                user.move(outside())
                expect(buttonIsActive(file)).to.equal(true)
                expect(buttonHasPopup(file)).to.equal(true)
                expect(buttonIsActive(newFile)).to.equal(false)
                expect(buttonHasPopup(newFile)).to.equal(false)

                let open = findMenuButton("open")
                user.move(open)
                expect(buttonIsActive(file)).to.equal(true)
                expect(buttonHasPopup(file)).to.equal(true)
                expect(buttonIsActive(newFile)).to.equal(false)
                expect(buttonHasPopup(newFile)).to.equal(false)
                expect(buttonIsActive(open)).to.equal(true)
                expect(buttonHasPopup(open)).to.equal(false)
                
                user.up()
            })

            it("down, drag to entry, drag away and back again", function() {
                renderMenu()
                let file = findMenuButton("file")
                expect(buttonIsActive(file)).to.equal(false)
                expect(buttonHasPopup(file)).to.equal(false)

                user.move(file)
                expect(buttonIsActive(file)).to.equal(false)
                expect(buttonHasPopup(file)).to.equal(false)

                user.down()
                expect(buttonIsActive(file)).to.equal(true)
                expect(buttonHasPopup(file)).to.equal(true)
                
                user.move(outside())
                expect(buttonIsActive(file)).to.equal(true)
                expect(buttonHasPopup(file)).to.equal(true)
                
                let newFile = findMenuButton("new")
                expect(buttonIsActive(newFile)).to.equal(false)
                expect(buttonHasPopup(newFile)).to.equal(false)

                user.move(newFile)
                expect(buttonIsActive(file)).to.equal(true)
                expect(buttonHasPopup(file)).to.equal(true)
                expect(buttonIsActive(newFile)).to.equal(true)
                expect(buttonHasPopup(newFile)).to.equal(false)
                
                user.move(outside())
                expect(buttonIsActive(file)).to.equal(true)
                expect(buttonHasPopup(file)).to.equal(true)
                expect(buttonIsActive(newFile)).to.equal(false)
                expect(buttonHasPopup(newFile)).to.equal(false)

                user.move(newFile)
                expect(buttonIsActive(file)).to.equal(true)
                expect(buttonHasPopup(file)).to.equal(true)
                expect(buttonIsActive(newFile)).to.equal(true)
                expect(buttonHasPopup(newFile)).to.equal(false)

                user.up()
            })

            it("down, drag to entry, drag to parent button", function() {
                renderMenu()
                let file = findMenuButton("file")
                expect(buttonIsActive(file)).to.equal(false)
                expect(buttonHasPopup(file)).to.equal(false)

                user.move(file)
                expect(buttonIsActive(file)).to.equal(false)
                expect(buttonHasPopup(file)).to.equal(false)

                user.down()
                expect(buttonIsActive(file)).to.equal(true)
                expect(buttonHasPopup(file)).to.equal(true)
                
                user.move(outside())
                expect(buttonIsActive(file)).to.equal(true)
                expect(buttonHasPopup(file)).to.equal(true)
                
                let newFile = findMenuButton("new")
                expect(buttonIsActive(newFile)).to.equal(false)
                expect(buttonHasPopup(newFile)).to.equal(false)

                user.move(newFile)
                expect(buttonIsActive(file)).to.equal(true)
                expect(buttonHasPopup(file)).to.equal(true)
                expect(buttonIsActive(newFile)).to.equal(true)
                expect(buttonHasPopup(newFile)).to.equal(false)
                
                user.move(outside())
                expect(buttonIsActive(file)).to.equal(true)
                expect(buttonHasPopup(file)).to.equal(true)
                expect(buttonIsActive(newFile)).to.equal(false)
                expect(buttonHasPopup(newFile)).to.equal(false)

                let edit = findMenuButton("edit")
                user.move(edit)
                expect(buttonIsActive(file)).to.equal(false)
                expect(buttonHasPopup(file)).to.equal(false)
                expect(buttonIsActive(newFile)).to.equal(false)
                expect(buttonHasPopup(newFile)).to.equal(false)
                expect(buttonIsActive(edit)).to.equal(true)
                expect(buttonHasPopup(edit)).to.equal(true)

                user.up()
            })

        })
        
        describe("basics", function() {
            it("collapse", function() {
                renderMenu()
                let edit = findMenuButton("edit")
                user.move(edit)
                user.down()
                user.up()
                user.move(outside())
                
                let search = findMenuButton("search")
                user.move(search)
                user.down()
                user.up()
                user.move(outside())

                let forward = findMenuButton("forward")
                user.move(forward)
                user.down()
                user.up()
                
                expect(buttonIsActive(edit)).to.equal(false)
                expect(buttonHasPopup(edit)).to.equal(false)
                expect(buttonIsActive(search)).to.equal(false)
                expect(buttonHasPopup(search)).to.equal(false)
                expect(buttonIsActive(forward)).to.equal(false)
                expect(buttonHasPopup(forward)).to.equal(false)
            })
            
            it("shortcut is shown aligned to the right border", async function() {
                renderMenu()
                let edit = findMenuButton("edit")
                user.move(edit)
                user.down()
                await untilPopupIsPlaced(edit)

                let undo = findMenuButton("undo")
                let shortcut = undo.shadowRoot!.querySelector(".shortcut") as HTMLElement
                expect(shortcut.textContent).to.equal(isMac() ? "⌘Z" : "Ctrl+Z")

                let button = undo.getBoundingClientRect()
                let text = shortcut.getBoundingClientRect()
                let padding = parseFloat(getComputedStyle(undo).paddingRight)
                expect(text.right).to.be.closeTo(button.right - padding, 1)

                user.up()
            })

            it("removing the menubar while a popup is open releases the keyboard", async function() {
                renderMenu()
                let edit = findMenuButton("edit")
                user.move(edit)
                user.down()
                user.up()
                expect(buttonHasPopup(edit)).to.equal(true)
                expect(MenuButton.keyActive).to.equal(edit)

                replaceChildren(document.body, <div />)
                expect(MenuButton.keyActive).to.be.undefined
            })

            it("element order", function() {
                replaceChildren(document.body, <div>
                    <div id="first">
                      <div>
                        <div>
                        </div>
                      </div>
                      <div>
                        <div id="alfa">
                        </div>
                      </div>
                      <div>
                        <div>
                        </div>
                      </div>
                    </div>
                    <div id="second">
                      <div>
                        <div>
                        </div>
                      </div>
                      <div>
                        <div id="bravo">
                        </div>
                      </div>
                      <div>
                        <div>
                        </div>
                      </div>
                    </div>
                  </div>)
                let alfa = document.getElementById("alfa")
                let bravo = document.getElementById("bravo")
                
                if (alfa && bravo) {
                  expect(dom.isNodeBeforeNode(alfa, bravo)).to.equal(true)
                  expect(dom.isNodeBeforeNode(bravo, alfa)).to.equal(false)
                }
            })
        })
        
        describe("keyboard", function() {
            afterEach(() => {
                MenuButton.dropKeyboard()
            })

            it("ArrowLeft and ArrowRight move between menubar buttons and open their popup", function() {
                registerLeafActions()
                renderMenu()
                openMenu("edit")

                user.keyDown("ArrowLeft")
                expect(buttonIsActive(findMenuButton("file"))).to.equal(true)
                expect(buttonHasPopup(findMenuButton("file"))).to.equal(true)
                expect(buttonIsActive(findMenuButton("edit"))).to.equal(false)
                expect(buttonHasPopup(findMenuButton("edit"))).to.equal(false)

                user.keyDown("ArrowRight")
                expect(buttonIsActive(findMenuButton("edit"))).to.equal(true)
                expect(buttonHasPopup(findMenuButton("edit"))).to.equal(true)
                expect(buttonIsActive(findMenuButton("file"))).to.equal(false)
                expect(buttonHasPopup(findMenuButton("file"))).to.equal(false)
            })

            it("ArrowDown and ArrowUp move between items of a popup", function() {
                registerLeafActions()
                renderMenu()
                openMenu("edit")

                user.keyDown("ArrowDown")
                expect(buttonIsActive(findMenuButton("undo"))).to.equal(true)
                expect(buttonIsActive(findMenuButton("edit"))).to.equal(true)
                expect(buttonHasPopup(findMenuButton("edit"))).to.equal(true)

                user.keyDown("ArrowDown")
                expect(buttonIsActive(findMenuButton("redo"))).to.equal(true)
                expect(buttonIsActive(findMenuButton("undo"))).to.equal(false)

                user.keyDown("ArrowUp")
                expect(buttonIsActive(findMenuButton("undo"))).to.equal(true)
                expect(buttonIsActive(findMenuButton("redo"))).to.equal(false)
            })

            it("ArrowUp on the first item returns to the menubar button and closes its popup", function() {
                registerLeafActions()
                renderMenu()
                openMenu("edit")
                user.keyDown("ArrowDown")

                user.keyDown("ArrowUp")
                expect(buttonIsActive(findMenuButton("edit"))).to.equal(true)
                expect(buttonHasPopup(findMenuButton("edit"))).to.equal(false)
                expect(buttonIsActive(findMenuButton("undo"))).to.equal(false)
            })

            it("ArrowLeft on an item of a popup returns to the menubar button and closes its popup", function() {
                registerLeafActions()
                renderMenu()
                openMenu("edit")
                user.keyDown("ArrowDown")

                user.keyDown("ArrowLeft")
                expect(buttonIsActive(findMenuButton("edit"))).to.equal(true)
                expect(buttonHasPopup(findMenuButton("edit"))).to.equal(false)
                expect(buttonIsActive(findMenuButton("undo"))).to.equal(false)
            })

            it("ArrowRight opens a submenu, ArrowLeft returns to the item having it", function() {
                registerLeafActions()
                renderMenu()
                openMenu("edit")
                user.keyDown("ArrowDown")
                for (let i = 0; i < 6; i++) user.keyDown("ArrowDown")
                expect(buttonIsActive(findMenuButton("search"))).to.equal(true)
                expect(buttonHasPopup(findMenuButton("search"))).to.equal(true)

                user.keyDown("ArrowRight")
                expect(buttonHasPopup(findMenuButton("search"))).to.equal(true)
                expect(buttonIsActive(findMenuButton("searchDialog"))).to.equal(true)

                user.keyDown("ArrowLeft")
                expect(buttonIsActive(findMenuButton("search"))).to.equal(true)
                expect(buttonHasPopup(findMenuButton("search"))).to.equal(false)
                expect(buttonIsActive(findMenuButton("searchDialog"))).to.equal(false)
            })

            it("Enter triggers the active item and closes the menu", function() {
                const triggered: string[] = []
                registerLeafActions(triggered)
                renderMenu()
                openMenu("edit")
                user.keyDown("ArrowDown")

                user.keyDown("Enter")
                expect(triggered).to.deep.equal(["edit|undo"])
                expect(buttonIsActive(findMenuButton("edit"))).to.equal(false)
                expect(buttonHasPopup(findMenuButton("edit"))).to.equal(false)
            })

            it("Space triggers the active item", function() {
                const triggered: string[] = []
                registerLeafActions(triggered)
                renderMenu()
                openMenu("edit")
                user.keyDown("ArrowDown")
                user.keyDown("ArrowDown")

                user.keyDown("Space")
                expect(triggered).to.deep.equal(["edit|redo"])
            })

            it("Escape closes the menu and ignores further keys", function() {
                registerLeafActions()
                renderMenu()
                openMenu("edit")
                user.keyDown("ArrowDown")

                user.keyDown("Escape")
                expect(buttonIsActive(findMenuButton("edit"))).to.equal(false)
                expect(buttonHasPopup(findMenuButton("edit"))).to.equal(false)
                expect(buttonIsActive(findMenuButton("undo"))).to.equal(false)

                user.keyDown("ArrowDown")
                expect(buttonIsActive(findMenuButton("undo"))).to.equal(false)
                expect(buttonIsActive(findMenuButton("edit"))).to.equal(false)
            })

            it("items without an action are skipped", function() {
                registerLeafActions([], "edit|redo")
                renderMenu()
                openMenu("edit")

                user.keyDown("ArrowDown")
                expect(buttonIsActive(findMenuButton("undo"))).to.equal(true)
                user.keyDown("ArrowDown")
                expect(buttonIsActive(findMenuButton("redo"))).to.equal(false)
                expect(buttonIsActive(findMenuButton("cut"))).to.equal(true)
            })
        })

        describe("shortcuts", function() {
            afterEach(() => {
                user.reset()
            })

            it("a keyboard shortcut triggers the action of its menu entry", function() {
                const triggered: string[] = []
                registerLeafActions(triggered)
                renderMenu()

                user.keyDown(isMac() ? "MetaLeft" : "ControlLeft")
                user.keyDown("KeyZ")
                expect(triggered).to.deep.equal(["edit|undo"])
            })

            it("the modifier keys of the shortcut must be pressed", function() {
                const triggered: string[] = []
                registerLeafActions(triggered)
                renderMenu()

                user.keyDown("KeyZ")
                expect(triggered).to.deep.equal([])
            })
        })

        describe("actions", function() {
            it("create action before menubar", async function() {
                actionRegistry.clear()
                let actionTriggered = false
                action("file|new", () => {
                    actionTriggered = true
                })

                renderMenu()

                user.move(findMenuButton("file"))
                user.down()
                user.move(outside())
                user.move(findMenuButton("new"))
                user.up()
                await sleep()

                expect(actionTriggered).to.equal(true)
            })

            it("create action after menubar", async function() {
                actionRegistry.clear()

                renderMenu()

                let actionTriggered = false
                action("file|new", () => {
                    actionTriggered = true
                })

                user.move(findMenuButton("file"))
                user.down()
                user.move(outside())
                user.move(findMenuButton("new"))
                user.up()
                await sleep()

                expect(actionTriggered).to.equal(true)
            })

            it("click Edit, click Undo triggers action", async function() {
                actionRegistry.clear()
                let triggered = false
                action("edit|undo", () => {
                    triggered = true
                })
                renderMenu()

                user.move(findMenuButton("edit"))
                user.click()
                await sleep()

                user.move(findMenuButton("undo"))
                user.click()
                await sleep()

                expect(triggered).to.equal(true)
            })

            it("press Edit, drag to Undo, release triggers action", async function() {
                actionRegistry.clear()
                let triggered = false
                action("edit|undo", () => {
                    triggered = true
                })
                renderMenu()

                user.move(findMenuButton("edit"))
                user.down()
                await sleep()

                user.move(findMenuButton("undo"))
                user.up()
                await sleep()

                expect(triggered).to.equal(true)
            })
        })

        function registerLeafActions(triggered: string[] = [], without?: string) {
            actionRegistry.clear()
            for (const id of [
                "file|new", "file|open", "file|close", "file|quit",
                "edit|undo", "edit|redo", "edit|cut", "edit|copy", "edit|paste", "edit|delete",
                "edit|search|searchDialog", "edit|search|forward", "edit|search|backward",
            ]) {
                if (id !== without) action(id, () => { triggered.push(id) })
            }
        }

        function openMenu(title: string) {
            user.move(findMenuButton(title))
            user.down()
            user.up()
        }

        function buttonHasPopup(button: MenuButton): boolean {
            if (!button.popup)
                return false
            return button.popup.style.display != "none"
        }
        
        // the popup is placed by a timer after it is shown, it becomes visible (opacity 1) when placed
        async function untilPopupIsPlaced(button: MenuButton) {
            for (let i = 0; i < 100 && button.popup?.popup.style.opacity !== "1"; ++i) {
                await sleep(10)
            }
            expect(button.popup?.popup.style.opacity).to.equal("1")
        }

        function buttonIsActive(button: MenuButton): boolean {
            return button.classList.contains("active")
        }

        function outside(): HTMLElement {
            return document.getElementById("outside")!
        }
        
        function findMenuButton(title: string): MenuButton {
            let btn = findMenuButtonHelper(title, document.body)
            if (!btn)
              throw Error("findMenuButton('"+title+"'): failed to find button")
            return btn
        }
        
        function findMenuButtonHelper(title: string, node?: Element): MenuButton | undefined {
            if (!node)
                node = document.body
            
            if (node.nodeName === "TX-MENUBUTTON") {
                let btn = node as MenuButton
                if (btn.node && btn.node.title === title)
                    return btn
            }
            
            for(let child of node.shadowRoot ? node.shadowRoot.children : node.children) {
                let btn = findMenuButtonHelper(title, child as Element)
                if (btn)
                    return btn
            }
            return undefined
        }
        
    })
})
