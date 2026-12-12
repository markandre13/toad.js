![toad](docs/static/toad.gif)

toad.js is a lightweight, cross-platform, mvc toolkit for applications

[→ see it live](https://markandre13.github.io/toad.js/)

### Introduction

![apps written with toad.js](docs/static/toad-2026-12-04.png)

* **mvc** means<sup>1)</sup> toad.js provides ready-to-use collections of
  * [models](https://github.com/markandre13/toad.js/tree/master/src/appkit">models) to define your application's behaviour and
  * [view](https://github.com/markandre13/toad.js/tree/master/src/viewkit) components to let your users interact with the models.
  * no *controllers*. those were a technical detail of the Smalltalk system.
* **for applications** means toad.js is aimed at technical and
  business applications with complex user interactions rather than websites.
* **cross-platform** means toad.js runs in the web browser.
* **lightweight** means toad.js has almost no external dependencies
  and offers fine-grained reactivity based on typescript's native JSX support

signals in toad.js do not have values as in the [tc39 signal proposal](https://github.com/tc39/proposal-signals).
toad.js' signals just emit messages to their attached observers. but those messages may carry additional information,
e.g. which rows were added/removed in a table model so that the table view can render an appropiate animation.

a toad.js model then combines signal and value, and various other information
for the view like a label, description, enabled/disabled status, etc.

enjoy.

<hr/>

<sup>1)</sup> not convinced? it's all laid out here:

* Reenskaug, Trygve *[MVC, XEROX PARC 1978-79](https://wayback.archive-it.org/10370/20180425071111/http://folk.uio.no/trygver/themes/mvc/mvc-index.html)*
* Evans, E. (2004) *“Layered Architecture“* in <i>Domain Driven Design</i>. Boston, US: Edison Wesley, pp. 68–71. 
* Fowler, M. (2004) *[Presentation Model](https://martinfowler.com/eaaDev/PresentationModel.html)*
* Lewis, S. (1995) *“An Extension to MVC,”* in *[The Art and Science of Smalltalk](https://rmod-files.lille.inria.fr/FreeBooks/Art/artAdded174186187Final.pdf)*. London, UK: Prentice Hall, pp. 91–101. 
* Martin, Robert C. (2018) *“Business Rules,”* in *Clean Architecture*. Boston, US: Prentice Hall, pp. 190-193.
* Martin, Robert C. (2018) *“Presenters and Humble Objects,”* in *Clean Architecture*. Boston, US: Prentice Hall, pp. 212–215.
