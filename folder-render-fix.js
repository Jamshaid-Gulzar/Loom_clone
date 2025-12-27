// Direct fix - override renderFolders to use inline event handlers that work
LoomApp.prototype.renderFolders = function () {
    this.foldersGrid.innerHTML = this.state.folders.map(folder => {
        if (this.state.ui.renamingFolderId === folder.id) {
            return `
            <div class="folder-card">
                <i class="ph ph-folder folder-icon"></i>
                <div class="folder-info">
                    <input type="text" id="rename-input-${folder.id}" class="rename-input" 
                        value="${folder.name}" 
                        onblur="window.app.saveRename(${folder.id}, this.value)"
                        onkeydown="if(event.key === 'Enter') this.blur()">
                </div>
            </div>`;
        }
        return `
        <div class="folder-card" style="cursor: pointer;">
            <i class="ph ph-folder folder-icon"></i>
            <div class="folder-info" onclick="event.stopPropagation(); window.app.openFolder(${folder.id})">
                <div class="folder-name">${folder.name}</div>
                <div class="folder-count">${folder.videoCount || 0} videos</div>
            </div>
            <button class="folder-options-btn" onclick="event.stopPropagation(); window.app.toggleFolderMenu('${folder.id}', event)">
                <i class="ph ph-dots-three-vertical"></i>
            </button>
            <div class="context-menu" id="folder-menu-${folder.id}">
                <div class="context-item" onclick="window.app.renameFolder(${folder.id})">
                    <i class="ph ph-pencil-simple"></i> Rename
                </div>
                <div class="context-item" onclick="window.app.duplicateFolder(${folder.id})">
                    <i class="ph ph-copy"></i> Duplicate
                </div>
                <div class="context-item delete" onclick="window.app.deleteFolder(${folder.id})">
                    <i class="ph ph-trash"></i> Delete
                </div>
            </div>
        </div>`;
    }).join('');

    console.log('Folders rendered, click on folder-info to open');
};

console.log('Folder render patch loaded - click on folder name or icon to open');
