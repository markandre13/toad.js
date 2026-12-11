![toad](docs/static/toad.gif)

toad.js is a lightweight, cross-platform, mvc toolkit for applications

[→ see it live](https://markandre13.github.io/toad.js/)

### Introduction

![apps written with toad.js](docs/static/toad-2026-12-04.png)

* **mvc** means[^1] toad.js provides ready-to-use collections of
  * [models](https://github.com/markandre13/toad.js/tree/master/src/appkit">models) to define your application's behaviour and
  * [view](https://github.com/markandre13/toad.js/tree/master/src/viewkit) components to let your users interact with the models.
  * no *controllers*. those were a technical detail of the Smalltalk system.
* **for applications** means toad.js is aimed at technical and
  business applications with complex user interactions rather than websites.
* **cross-platform** means toad.js runs in the web browser.
* **lightweight** means toad.js has almost no external dependencies
  and offers fine-grained reactivity based on typescript's native JSX support

### History

tl;dr: i know what i'm doing

my first experience prgramming with ui frameworks were in the late 80s/early 90ties
with dbase iv, digital research gem, borland owl and microsoft mfc.

in 1995 i had a job writing a user interface with osf/motif and noticed that
ugly ui frameworks result in ugly uis.

so i began writing toad in c++ for ms windows, considered javascript for a moment
in 1996, switched to x11, did a version on top of the x11 successor fresco, wrote
my diploma thesis on gui framework architectures, wrote a user interface management
system for an embedded firewall, continued toad on macos and then moved to
typescript. later i did some experiments on top of react and solid, finally got my hands
dirty on smalltalk and this is were we are now.

enjoy.

### Further Reading

[^1] no, really. that's mvc and toad.js implements it:
* Reenskaug, Trygve *[MVC, XEROX PARC 1978-79](https://wayback.archive-it.org/10370/20180425071111/http://folk.uio.no/trygver/themes/mvc/mvc-index.html)*
* Evans, E. (2004) *“Layered Architecture“* in <i>Domain Driven Design</i>. Boston, US: Edison Wesley, pp. 68–71. 
* Fowler, M. (2004) *[Presentation Model](https://martinfowler.com/eaaDev/PresentationModel.html)*
* Lewis, S. (1995) *“An Extension to MVC,”* in *[The Art and Science of Smalltalk](https://rmod-files.lille.inria.fr/FreeBooks/Art/artAdded174186187Final.pdf)*. London, UK: Prentice Hall, pp. 91–101. 
* Martin, Robert C. (2018) *“Business Rules,”* in *Clean Architecture*. Boston, US: Prentice Hall, pp. 190-193.
* Martin, Robert C. (2018) *“Presenters and Humble Objects,”* in *Clean Architecture*. Boston, US: Prentice Hall, pp. 212–215.
