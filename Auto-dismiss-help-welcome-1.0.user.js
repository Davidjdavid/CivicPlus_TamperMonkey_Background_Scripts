// ==UserScript==
// @name         Auto-dismiss-help-welcome
// @namespace    http://tampermonkey.net/
// @version      1.0
// @description  Tools for CivicPlus administration - remember folder state and bulk quick links
// @author       CivicPlus Team
// @match        https://*.civicplus.com/*
// @grant        none
// @run-at       document-end
// ==/UserScript==

(function() {
    'use strict';
    try {
        var welcomeUrl = "?ShowWelcomeMessage=1";
        if (window.location.href.indexOf(welcomeUrl) !== -1) {
            window.location.href = window.location.href.replace(welcomeUrl, "");
        }
        $(` <style id="cp-toolkit_dismiss-help">
                            #widgetsTabTooltip, #workingCopyTooltip {
                                display: none !important;
                            }
                        </style>`).appendTo("body");
    } catch (err) {
        console.warn(err);
    }
})();