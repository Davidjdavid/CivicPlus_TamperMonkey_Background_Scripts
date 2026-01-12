// ==UserScript==
// @name         prevent-timeout
// @namespace    http://tampermonkey.net/
// @version      1.0
// @description  Tools for CivicPlus administration
// @author       CivicPlus Team
// @match        https://*.civicplus.com/*
// @grant        none
// @run-at       document-end
// ==/UserScript==

(function() {
    'use strict';

        try {
          function checkForTimeoutAndPrevent() {
            console.log("[CP Toolkit](" + thisTool + ") Checking for login timeout...");
            if (
              $(".cp-UIMessage-text")
                .text()
                .startsWith("You will be signed out in")
            ) {
              $(".cp-UIMessage-text")
                .find(".cp-Btn")
                .click();
              console.log("[CP Toolkit](" + thisTool + ") Login timeout prevented!");
            }
          }
          // Check every two minutes
          setInterval(checkForTimeoutAndPrevent, 2 * 1000 * 60);
        } catch (err) {
          console.warn(err);
        }
})();