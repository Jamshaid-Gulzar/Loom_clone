// Debug patch for folder opening
(function () {
    // Ensure the original methods exist
    if (!window.app) {
        console.error('window.app not found! Waiting for DOMContentLoaded...');
        return;
    }

    // Store original methods
    const originalOpenFolder = LoomApp.prototype.openFolder;
    const originalCloseFolder = LoomApp.prototype.closeFolder;

    // Override with debug logging
    LoomApp.prototype.openFolder = function (folderId) {
        console.log('openFolder called with ID:', folderId);
        try {
            this.state.openFolderId = folderId;
            console.log('Set openFolderId to:', folderId);
            this.render();
            console.log('Render completed');
        } catch (e) {
            console.error('Error in openFolder:', e);
        }
    };

    LoomApp.prototype.closeFolder = function () {
        console.log('closeFolder called');
        try {
            this.state.openFolderId = null;
            console.log('Set openFolderId to null');
            this.render();
            console.log('Render completed');
        } catch (e) {
            console.error('Error in closeFolder:', e);
        }
    };

    console.log('Folder debug patch loaded successfully');
})();
