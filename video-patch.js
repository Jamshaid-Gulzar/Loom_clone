// Patch file to override renderLibraryVideos - removed three dots menu
LoomApp.prototype.renderLibraryVideos = function () {
    const grid = document.getElementById('video-grid');

    // Filter out videos that are in folders - only show videos without a folderId
    const unfiledVideos = this.videos.filter(v => !v.folderId);

    if (unfiledVideos.length === 0) {
        grid.innerHTML = `
            <div class="empty-state">
                <div class="empty-icon"><i class="ph ph-video-camera"></i></div>
                <h2>No videos yet</h2>
                <p>Record your first video to start communicating faster.</p>
            </div>`;
        return;
    }

    grid.innerHTML = unfiledVideos.map(video => {
        const isSelected = this.state.selectedVideos.includes(video.id);
        return `
        <div class="library-video-card ${isSelected ? 'selected' : ''}">
            <div class="library-video-thumbnail" onclick="window.app.openVideoPlayer(null, '${video.id}')">
                <!-- Checkbox for multi-selection -->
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
                
                <div class="video-duration-badge">
                    ${video.duration}
                </div>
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
};
