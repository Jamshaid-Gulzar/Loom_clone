// Simple direct fix for folder opening
console.log('Loading folder click fix...');

// Wait for DOM and app to be ready
setTimeout(function () {
    if (!window.app) {
        console.error('App not found after timeout!');
        return;
    }

    console.log('App found, setting up folder click handlers...');

    // Add a global helper that's guaranteed to work
    window.openFolder = function (id) {
        console.log('Global openFolder called with:', id);
        if (window.app && window.app.openFolder) {
            window.app.openFolder(id);
        } else {
            console.error('app.openFolder not available');
        }
    };

    window.closeFolder = function () {
        console.log('Global closeFolder called');
        if (window.app && window.app.closeFolder) {
            window.app.closeFolder();
        } else {
            console.error('app.closeFolder not available');
        }
    };

    console.log('Folder click handlers installed successfully');
}, 500);
