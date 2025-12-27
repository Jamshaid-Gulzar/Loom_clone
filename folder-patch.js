// Updated patch for folder layout to perfectly match library header
LoomApp.prototype.renderFolderContents = function (folderId) {
    const folder = this.state.folders.find(f => f.id === folderId);
    if (!folder) {
        this.closeFolder();
        return;
    }

    const folderVideos = this.videos.filter(v => v.folderId === folderId);

    // Get the main content area
    const contentArea = document.querySelector('.content-area');
    if (!contentArea) return;

    // Hide folders section completely
    this.foldersSection.classList.add('hidden');

    // Build the complete folder view HTML
    const folderHTML = `
        <div class="library-header">
            <div class="header-left">
                <button onclick="window.app.closeFolder()" style="background:none;border:none;cursor:pointer;display:flex;align-items:center;gap:8px;color:var(--primary);font-size:0.95rem;font-weight:600;margin-bottom:12px;padding:0;">
                    <i class="ph ph-arrow-left"></i> Back to Library
                </button>
                <h1 style="margin:0;font-size:2rem;font-weight:700;color:var(--text-main);display:flex;align-items:center;gap:12px;">
                    <i class="ph ph-folder" style="color:var(--text-secondary);"></i>${folder.name}
                </h1>
                <div class="content-filters" style="margin-top:16px;">
                    <button class="filter-btn active">Videos</button>
                    <span style="color:var(--text-secondary);font-size:0.9rem;margin-left:12px;">${folderVideos.length} video(s)</span>
                </div>
            </div>
            <div style="display:flex;gap:12px;align-items:flex-start;">
                <button class="btn btn-primary" onclick="window.app.startRecording()">
                    <i class="ph ph-record"></i> Record Video
                </button>
            </div>
        </div>
        <div class="videos-section" style="margin-top:32px;">
            <h3 class="section-title">Videos</h3>
            <div class="video-grid">
    `;

    let videosHTML = '';

    if (folderVideos.length === 0) {
        videosHTML = `
            <div class="empty-state">
                <div class="empty-icon"><i class="ph ph-video-camera"></i></div>
                <h2>No videos in this folder</h2>
                <p>Move videos here or record new ones to organize your library.</p>
            </div>
        `;
    } else {
        videosHTML = folderVideos.map(video => {
            const isSelected = this.state.selectedVideos.includes(video.id);
            return `
            <div class="library-video-card ${isSelected ? 'selected' : ''}">
                <div class="library-video-thumbnail" onclick="window.app.openVideoPlayer(null, '${video.id}')">
                    <div class="video-checkbox-wrapper ${isSelected ? 'selected' : ''}" onclick="event.stopPropagation(); window.app.toggleVideoSelection(${video.id}, event)">
                        <div class="video-checkbox ${isSelected ? 'checked' : ''}"></div>
                    </div>
                    ${video.thumbnail ?
                    `<img src="${video.thumbnail}" alt="${video.title}">` :
                    `<div class="placeholder-thumbnail" style="width:100%;height:100%;background:#000;display:flex;align-items:center;justify-content:center;"><i class="ph ph-video-camera" style="color:#fff;font-size:32px;"></i></div>`
                }
                    <div class="hover-overlay">
                        <div class="hover-top-right">
                            <button class="video-action-btn" onclick="event.stopPropagation(); window.app.copyLink('${video.videoUrl || ''}', event)">
                                <i class="ph ph-link"></i>
                            </button>
                        </div>
                    </div>
                    <div class="video-duration-badge">${video.duration}</div>
                </div>
                <div class="library-video-details">
                    <div class="library-video-title" title="${video.title}">${video.title}</div>
                    <div class="library-video-meta">
                        <i class="ph ph-user-circle"></i> ${video.author} • ${this.timeAgo(video.timestamp)}
                    </div>
                    <div class="meta-stats">
                        <div class="stat-item"><i class="ph ph-eye"></i> ${video.views || 0}</div>
                        <div class="stat-item"><i class="ph ph-chat-circle"></i> ${video.comments || 0}</div>
                        <div class="stat-item"><i class="ph ph-smiley"></i> ${video.reactions || 0}</div>
                    </div>
                </div>
            </div>
        `}).join('');
    }

    // Replace the entire content area innerHTML
    contentArea.innerHTML = folderHTML + videosHTML + `</div></div>`;
};
