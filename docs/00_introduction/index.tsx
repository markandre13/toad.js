//
// VIEW LAYER
//

export default () => (
    <>
        <style>{`dt { font-weight: bold}`}</style>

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
            <p>
                signals in toad.js do not have values as in the
                <a href="https://github.com/tc39/proposal-signals">tc39 signal proposal</a>.
                toad.js signals just emit messages to their attached observers. but those messages
                may carry additional information, e.g. which rows were added/removed in a table model
                so that the table view can render an appropiate animation.

                a toad.js model then combines signal and value, and various other information
                for the view like a label, description, enabled/disabled status, etc.
            </p>
            <p>
                <a href="https://github.com/markandre13/toad.js">see the source</a>
            </p>
        </div>
    </>
)
