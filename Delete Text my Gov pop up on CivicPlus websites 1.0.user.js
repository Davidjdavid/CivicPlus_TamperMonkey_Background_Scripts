// ==UserScript==
// @name         Delete "Text my Gov" pop up on CivicPlus websites
// @namespace    http://tampermonkey.net/
// @version      2026-01-26
// @description  try to take over the world!
// @author       You
// @match        https://*/*
// @icon         data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==
// @grant        none
// ==/UserScript==

(function() {
    let popUpWidget = document.getElementById("tmg-widget-container");
    popUpWidget.remove();

})();