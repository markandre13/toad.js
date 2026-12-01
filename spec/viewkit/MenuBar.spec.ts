import { expect } from 'chai'
import * as dom from "@toad/util/dom"
import { MenuButton } from '@toad/menu/MenuButton'
import { Menu } from '@toad/menu/Menu'
import { action, globalController } from '@toad/appkit/Action'
import { BrowserUser } from 'clickclick.js'
import { beforeEach, describe, it } from 'vitest'
import { sleep } from '../testlib'
void Menu

describe("view", function() {

    describe("menubar", function() {
        let testData = `
  <tx-menu>
    <tx-menuentry name="file" label="File">
      <tx-menuentry name="new" label="New"></tx-menuentry>
      <tx-menuentry name="open" label="Open"></tx-menuentry>
      <tx-menuentry name="close" label="Close"></tx-menuentry>
      <tx-menuentry name="quit" label="Quit"></tx-menuentry>
    </tx-menuentry>
    <tx-menuentry name="edit" label="Edit">
      <tx-menuentry name="undo" label="Undo" shortcut="Ctrl+Z"></tx-menuentry>
      <tx-menuentry name="redo" label="Redo" shortcut="Ctrl+Y"></tx-menuentry>
      <tx-menuentry name="cut" label="Cut" shortcut="Ctrl+X"></tx-menuentry>
      <tx-menuentry name="copy" label="Copy" shortcut="Ctrl+C"></tx-menuentry>
      <tx-menuentry name="paste" label="Paste" shortcut="Ctrl+V"></tx-menuentry>
      <tx-menuentry name="delete" label="Delete" shortcut="Del"></tx-menuentry>
      <tx-menuentry name="search" label="Search">
        <tx-menuentry name="searchDialog" label="Search..."></tx-menuentry>
        <tx-menuentry name="forward" label="Forward"></tx-menuentry>
        <tx-menuentry name="backward" label="Backward"></tx-menuentry>
      </tx-menuentry>
    </tx-menuentry>
  </tx-menu>
  <div id="outside" style="position: fixed; left: 0; top: 400px; width: 50px; height: 50px"></div>`

        let user: BrowserUser

        beforeEach(() => {
            user = new BrowserUser()
        })

        describe("release outside", function() {
            // runs first: earlier tests leave document mouseup listeners behind
            it("down, drag into submenu, drag outside and release closes the menu", async function() {
                document.body.innerHTML = testData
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
                document.body.innerHTML = testData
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
                document.body.innerHTML = testData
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
                document.body.innerHTML = testData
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
                document.body.innerHTML = testData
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
                document.body.innerHTML = testData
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
                document.body.innerHTML = testData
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
                document.body.innerHTML = testData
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
                document.body.innerHTML = testData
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
            
            it("element order", function() {
                document.body.innerHTML = `
                  <div>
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
                  </div>
                `
                let alfa = document.getElementById("alfa")
                let bravo = document.getElementById("bravo")
                
                if (alfa && bravo) {
                  expect(dom.isNodeBeforeNode(alfa, bravo)).to.equal(true)
                  expect(dom.isNodeBeforeNode(bravo, alfa)).to.equal(false)
                }
            })
        })
        
        // describe("actions", function() {
        //     it("create action before menubar", function() {
        //         globalController.clear()
                
        //         let actionTriggered = false
        //         action("file|new", () => {
        //           actionTriggered = true
        //         })
            
        //         document.body.innerHTML = testData
                
        //         let file = findMenuButton("file")
        //         sendMenuButton(file, "pointerover")
        //         sendMenuButton(file, "pointerdown")
        //         sendMenuButton(file, "pointerout")
        //         let newFile = findMenuButton("new")
        //         sendMenuButton(newFile, "pointerover")
        //         sendMenuButton(newFile, "pointerup")
                
        //         expect(actionTriggered).to.equal(true)
        //     })

        //     it("create action after menubar", function() {
        //         globalController.clear()

        //         document.body.innerHTML = testData
                
        //         let actionTriggered = false
        //         action("file|new", () => {
        //           actionTriggered = true
        //         })
            
        //         let file = findMenuButton("file")
        //         sendMenuButton(file, "pointerover")
        //         sendMenuButton(file, "pointerdown")
        //         sendMenuButton(file, "pointerout")
        //         let newFile = findMenuButton("new")
        //         sendMenuButton(newFile, "pointerover")
        //         sendMenuButton(newFile, "pointerup")
                
        //         expect(actionTriggered).to.equal(true)
        //     })
        // })
        
        describe("actions", function() {
            it("click Edit, click Undo triggers action", async function() {
                globalController.clear()
                let triggered = false
                action("edit|undo", () => {
                    triggered = true
                })
                document.body.innerHTML = testData

                user.move(findMenuButton("edit"))
                user.click()
                await sleep()

                user.move(findMenuButton("undo"))
                user.click()
                await sleep()

                expect(triggered).to.equal(true)
            })

            it("press Edit, drag to Undo, release triggers action", async function() {
                globalController.clear()
                let triggered = false
                action("edit|undo", () => {
                    triggered = true
                })
                document.body.innerHTML = testData

                user.move(findMenuButton("edit"))
                user.down()
                await sleep()

                user.move(findMenuButton("undo"))
                user.up()
                await sleep()

                expect(triggered).to.equal(true)
            })
        })

        function buttonHasPopup(button: MenuButton): boolean {
            if (!button.popup)
                return false
            return button.popup.style.display != "none"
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
