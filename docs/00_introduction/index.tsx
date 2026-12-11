//
// VIEW LAYER
//

export default () => (
    <>
        <style>{`dt { font-weight: bold}`}</style>

        <h4>Introduction</h4>

        <div style={{ textAlign: "center" }}>
            <img src="static/toad-2026-12-04.png" style={{ width: "100%", maxWidth: "683px" }} />
        </div>
        <div class="section">
            <p>
                toad.js is a lightweight, cross-platform, mvc toolkit for application development.
            </p>
            <p>
                <b>mvc</b> means toad.js provides ready-to-use collections of
                <ul>
                    <li><a href="https://github.com/markandre13/toad.js/tree/master/src/appkit">models</a> to
                        define your application's behaviour and
                    </li>
                    <li>
                        <a href="https://github.com/markandre13/toad.js/tree/master/src/viewkit">views</a> to
                        let your users interact with the models.
                    </li>
                    <li>
                        no controllers. those were a technical detail of the Smalltalk system.
                    </li>
                </ul>
            </p>
            <p>
                <b>for applications</b> means toad.js is aimed at technical and
                business applications with complex user interactions rather than websites.
            </p>
            <p>
                <b>cross-platform</b> means toad.js runs in the web browser.
            </p>
            <p>
                <b>lightweight</b> means toad.js has almost no external dependencies
                and offers fine-grained reactivity based on typescript's native JSX support
            </p>
        </div>

        <h4>History</h4>
        <div class="section">
            <p>
                tl;dr: i know what i'm doing
            </p>
            <p>
                my first experience prgramming with ui frameworks were in the late 80s/early 90ties
                with dbase iv, digital research gem, borland owl and microsoft mfc.
            </p>
            <p>
                in 1995 i had a job writing a user interface with osf/motif and noticed that
                ugly ui frameworks result in ugly uis.
            </p>
            <p>
                so i began writing toad in c++ for ms windows, considered javascript for a moment
                in 1996, switched to x11, did a version on top of the x11 successor fresco, wrote
                my diploma thesis on gui framework architectures, wrote a user interface management
                system for an embedded firewall, continued toad on macos and then moved to
                typescript. later i did some experiments on top of react and solid, finally got my hands
                dirty on smalltalk and this is were we are now.
            </p>
            <p>
                enjoy.
            </p>
        </div>
    </>
)
