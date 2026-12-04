//
// VIEW LAYER
//

export default () => (
    <>
        <style>{`dt { font-weight: bold}`}</style>
        <h3>toad.js — a reactionary approach for building user interfaces</h3>

        <img src="static/toad-2026-12-04.png" style={{ width: "100%", maxWidth: "683px" }} />

        <p>
            toad.js is a lightweight, cross-platform, state-of-the-art mvc framework for application development.
        </p>
        <p>
            <b>state-of-the-art mvc</b> means toad.js provides ready-to-use collections of
            <ul>
                <li><a href="https://github.com/markandre13/toad.js/tree/master/src/appkit">models</a> to
                    define your application's behaviour and
                </li><li>
                    <a href="https://github.com/markandre13/toad.js/tree/master/src/viewkit">views</a> to
                    let your users interact with the models.
                </li>
            </ul>
        </p>
        <p>
            <b>cross-platform</b> means it runs in the web browser.
        </p>
        <p>
            <b>lightweight</b> means toad.js has almost no external dependencies and uses typescript's JSX.
        </p>
    </>
)
