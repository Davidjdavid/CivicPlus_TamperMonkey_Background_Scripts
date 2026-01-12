// ==UserScript==
// @name         title-changer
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
          function setTitle(titleToSet) {
            var originalTitle = document.title;
            // If this page doesn't have a title, pull it from the CP menu
            if (originalTitle == "") {
              originalTitle = $(".cp-Toolbar-menu strong.ng-binding").text();
            }
            document.title = titleToSet + " | " + originalTitle;
          }

          $(document).ready(function() {
            if (window.location.pathname.toLowerCase().startsWith("/admin/")) {
              // Check if we are on an Admin page
              if (window.location.pathname.toLowerCase().startsWith("/admin/graphiclinks.aspx")) {
                $("#ctl00_ctl00_adminHeader_headerTitle").text("Graphic Links");
              }
              var breadcrumbText = jQuery(".wayfinder")
                .find("em")
                .text();
              if (breadcrumbText != "") {
                setTitle(breadcrumbText);
              } else {
                var breadcrumbLinkText = jQuery(".wayfinder")
                  .find("a")
                  .last()
                  .text()
                  .trim();
                if (breadcrumbLinkText != "") {
                  setTitle(breadcrumbLinkText);
                } else {
                  var headerText = jQuery(".header")
                    .find("h1")
                    .text();
                  if (headerText != "") {
                    setTitle(headerText);
                  } else {
                    // Give up
                    console.log("[CP Toolkit](" + thisTool + ") Couldn't find title to set.");
                  }
                }
              }
            } else if (window.location.pathname.toLowerCase().startsWith("/designcenter/")) {
              // Check if we are a Design Center page
              var currentlySelected = jQuery("#currentView option:selected").text();
              if (currentlySelected != "") {
                setTitle(currentlySelected);
              }
            } else {
              // Give up
              console.log("[CP Toolkit](" + thisTool + ") Not a recognized page.");
            }
          });
        } catch (err) {
          console.warn(err);
        }
})();