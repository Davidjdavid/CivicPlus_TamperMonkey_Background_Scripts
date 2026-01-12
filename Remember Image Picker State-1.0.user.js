// ==UserScript==
// @name         Remember Image Picker State
// @namespace    http://tampermonkey.net/
// @version      1.0
// @description  Remember which folders were open in the image picker modal
// @author       CivicPlus Team
// @match        https://*.civicplus.com/*
// @grant        none
// @run-at       document-end
// ==/UserScript==

console.log("[CP Toolkit] Detecting if this site is a CivicPlus site. If not, a 404 error below this is normal.");
var thePromise = new Promise(function(resolve, reject) {
  var fileTestRequest = new XMLHttpRequest();
  fileTestRequest.open("Head", "/Assets/Mystique/Shared/Components/ModuleTiles/Templates/cp-Module-Tile.html");
  fileTestRequest.onload = function() {
    var hasTestFile = fileTestRequest.status == 200;
    resolve(hasTestFile);
  };
  fileTestRequest.onerror = reject;
  fileTestRequest.send();
});

async function detect_if_cp_site(callback) {
  var isCPsite = await thePromise;
  if (isCPsite) {
    callback();
  }
}

// ============================================================================
// Remember Image Picker State (Ant Design Tree)
// ============================================================================

(function loadRememberImagePickerState() {
  var thisTool = "remember-image-picker-state";

  detect_if_cp_site(function() {
    console.log("[CP Toolkit] Detected CivicPlus site, initializing " + thisTool);

    // Wait for the iframe to be available
    var lastRestoreTime = 0;
    var restoreDebounceMs = 3000;

    function checkForImagePickerFrame() {
      var iframe = document.getElementById('iframeModal');

      if (!iframe) {
        console.log("[CP Toolkit](" + thisTool + ") iframe#iframeModal not found yet");
        setTimeout(checkForImagePickerFrame, 500);
        return;
      }

      if (!iframe.contentDocument) {
        console.log("[CP Toolkit](" + thisTool + ") iframe found but contentDocument not accessible yet");
        setTimeout(checkForImagePickerFrame, 500);
        return;
      }

      var iframeDoc = iframe.contentDocument;
      var antTree = iframeDoc.querySelector('.ant-tree');

      if (!antTree) {
        console.log("[CP Toolkit](" + thisTool + ") Ant Design tree not found in iframe yet");
        setTimeout(checkForImagePickerFrame, 500);
        return;
      }

      console.log("[CP Toolkit] Loading " + thisTool);
      console.log("[CP Toolkit](" + thisTool + ") Found Ant Design tree in iframe");

      try {
        var storage = window.localStorage;

        // Get previously-opened folders from localStorage
        var savedFolders = storage.getItem("rememberedImagePickerFolders");
        var openedFolders = savedFolders ? JSON.parse(savedFolders) : [];
        console.log("[CP Toolkit](" + thisTool + ") DEBUG: Retrieved saved folders:", openedFolders);

        // Set up storage of opened folders when user navigates
        setupFolderTracking(iframeDoc, storage);

        // Restore previously opened folders (with debounce)
        var now = Date.now();
        if (openedFolders.length > 0 && (now - lastRestoreTime) > restoreDebounceMs) {
          lastRestoreTime = now;
          console.log("[CP Toolkit](" + thisTool + ") Restoring " + openedFolders.length + " previously opened folders");
          // Restore immediately, don't wait
          restoreFolders(iframeDoc, openedFolders, 0);
        } else if (openedFolders.length === 0) {
          console.log("[CP Toolkit](" + thisTool + ") No saved folders to restore");
        }

      } catch (err) {
        console.warn("[CP Toolkit](" + thisTool + ") Error:", err);
      }
    }

    function setupFolderTracking(iframeDoc, storage) {
      // Monitor when folders are selected
      var observer = new MutationObserver(function(mutations) {
        // Find the currently selected item
        var selectedWrapper = iframeDoc.querySelector('.ant-tree-node-selected');

        if (selectedWrapper) {
          var selectedTitle = selectedWrapper.querySelector('.ant-tree-title');
          if (selectedTitle) {
            // Get all currently open folders
            var openFolders = [];
            iframeDoc.querySelectorAll('.ant-tree-treenode-switcher-open').forEach(function(switcher) {
              var titleEl = switcher.closest('.ant-tree-treenode').querySelector('.ant-tree-title');
              if (titleEl) {
                openFolders.push(titleEl.textContent.trim());
              }
            });

            // Add the selected item at the end
            var selectedName = selectedTitle.textContent.trim();
            var fullPath = openFolders.concat([selectedName]);

            // Save just this one path
            var pathsToSave = [fullPath];
            storage.setItem("rememberedImagePickerFolders", JSON.stringify(pathsToSave));
          }
        }
      });

      // Watch for class changes on tree nodes (selection and open/close states)
      var treeContainer = iframeDoc.querySelector('.ant-tree');
      observer.observe(treeContainer, {
        attributes: true,
        attributeFilter: ['class'],
        subtree: true
      });
    }

    function restoreFolders(iframeDoc, folderPaths, pathIndex) {
      if (pathIndex >= folderPaths.length) {
        return;
      }

      var folderPath = folderPaths[pathIndex];
      navigateFolderPath(iframeDoc, folderPath, 0, function() {
        restoreFolders(iframeDoc, folderPaths, pathIndex + 1);
      });
    }

    function navigateFolderPath(iframeDoc, folderPath, folderIndex, callback) {
      if (folderIndex >= folderPath.length) {
        callback();
        return;
      }

      var folderName = folderPath[folderIndex];

      // Find the folder by title text
      var folderElement = null;
      var allTitles = iframeDoc.querySelectorAll('.ant-tree-title');

      allTitles.forEach(function(titleEl) {
        if (titleEl.textContent === folderName) {
          folderElement = titleEl;
        }
      });

      if (!folderElement) {
        callback();
        return;
      }

      // Get the tree node
      var treeNode = folderElement.closest('.ant-tree-treenode');
      var switcher = treeNode.querySelector('.ant-tree-switcher');
      var contentWrapper = treeNode.querySelector('.ant-tree-node-content-wrapper');

      // If it's the last folder in path, just select it
      if (folderIndex === folderPath.length - 1) {
        if (contentWrapper) {
          contentWrapper.click();
        }
        callback();
        return;
      }

      // Not the last folder, need to open it
      if (!switcher || treeNode.classList.contains('ant-tree-treenode-switcher-noop')) {
        // No switcher means it's a leaf node or already expanded
        if (contentWrapper) {
          contentWrapper.click();
        }
        setTimeout(function() {
          navigateFolderPath(iframeDoc, folderPath, folderIndex + 1, callback);
        }, 100);
        return;
      }

      // Check if folder is closed
      if (treeNode.classList.contains('ant-tree-treenode-switcher-close')) {
        switcher.click();

        // Wait for folder to open
        var waitForOpen = setInterval(function() {
          if (treeNode.classList.contains('ant-tree-treenode-switcher-open')) {
            clearInterval(waitForOpen);
            setTimeout(function() {
              navigateFolderPath(iframeDoc, folderPath, folderIndex + 1, callback);
            }, 100);
          }
        }, 50);

        // Timeout after 2 seconds
        setTimeout(function() {
          clearInterval(waitForOpen);
          callback();
        }, 2000);
      } else {
        // Folder already open, continue to next
        setTimeout(function() {
          navigateFolderPath(iframeDoc, folderPath, folderIndex + 1, callback);
        }, 100);
      }
    }

    // Track if we've already initialized the restore for the current modal
    var hasInitialized = false;

    function initializeIfNeeded() {
      var modal = document.getElementById('mvcModalDocuments');
      if (!modal || hasInitialized) return;

      // Only initialize if modal is visible
      if (modal.style.display !== 'none') {
        hasInitialized = true;
        // Reset the debounce timer so restoration can run immediately
        lastRestoreTime = 0;
        console.log("[CP Toolkit](" + thisTool + ") Modal opened, initializing image picker restoration");
        checkForImagePickerFrame();
      }
    }

    // Check on page load
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', function() {
        initializeIfNeeded();
      });
    } else {
      initializeIfNeeded();
    }

    // Fallback: poll for modal every 1 second (will stop once initialized)
    var pollInterval = setInterval(function() {
      var modal = document.getElementById('mvcModalDocuments');

      // Reset flag if modal is closed
      if (modal && modal.style.display === 'none') {
        hasInitialized = false;
      }

      // Try to initialize if not already done
      if (!hasInitialized) {
        initializeIfNeeded();
      }
    }, 1000);
  });
})();
