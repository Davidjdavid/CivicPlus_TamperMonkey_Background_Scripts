// ==UserScript==
// @name         enforce-advanced-styles-text-limits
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
          if (isThemeManager) {
            // Override the initializePopovers function
            $("<script></script>")
              .html(
                `var originalInitializePopovers = initializePopovers;
                        initializePopovers = function() {
                            originalInitializePopovers();
                            var textAreas = $(".cpPopOver textarea");
                            textAreas.each(function() {
                                $(this).attr("maxlength", 1000);
                            });
                        }`
              )
              .appendTo("body");
          } else if (isWidgetManager) {
            // Widget Manager
            $("<script></script>")
              .html(
                `var oldInitOptionsModal = InitializeWidgetOptionsModal;
                        InitializeWidgetOptionsModal = function() {
                            oldInitOptionsModal();
                            $("#MiscAdvStyles").attr("maxlength", 255);
                        }`
              )
              .appendTo("body");
          }
        } catch (err) {
          console.warn(err);
        }
})();