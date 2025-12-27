/**
 * LoomClone - App Module
 * Real-time functionality with localStorage persistence.
 */

class LoomApp {
    constructor() {
        this.initializeState();
        this.cacheElements();
        this.bindEvents();
        window.app = this; // Expose for inline handlers
        this.render();
    }

    initializeState() {
        // Load user profile
        const savedProfile = JSON.parse(localStorage.getItem('loom_profile')) || {
            username: 'Shahab Arshad',
            avatar: null,
            email: 'shahab@example.com'
        };

        // Load real video data (start empty if none exists)
        this.videos = JSON.parse(localStorage.getItem('loom_videos')) || [];

        // Load teammates/invites
        this.teammates = JSON.parse(localStorage.getItem('loom_teammates')) || [];

        // Load spaces
        this.spaces = JSON.parse(localStorage.getItem('loom_spaces')) || [];

        // Load notifications (reflecting real activity only)
        let savedNotifications = JSON.parse(localStorage.getItem('loom_notifications')) || [];

        // Purge old dummy data if it matches the previous hardcoded IDs
        savedNotifications = savedNotifications.filter(n => ![1, 2].includes(n.id) || n.tab !== 'overview');
        this.notifications = savedNotifications;

        this.state = {
            profile: savedProfile,
            activeNotifTab: 'overview',
            searchQuery: '',
            sidebarCollapsed: localStorage.getItem('loom_sidebar_collapsed') === 'true',
            activeView: 'library',
            ui: {
                notifMenuOpen: false,
                profileMenuOpen: false,
                workspaceMenuOpen: false,
                editModalOpen: false,
                inviteModalOpen: false,
                videoPlayerOpen: false,
                renamingFolderId: null,
                spaceModalOpen: false,
                addVideoModalOpen: false,
                settingsSubmenuOpen: false
            },
            folders: JSON.parse(localStorage.getItem('loom_folders')) || [],
            selectedVideos: [],
            openFolderId: null,
            activeSpaceId: null,
            selectedSpaceVideos: [] // Track which folder is currently open
        };
    }

    cacheElements() {
        // Sidebar & Toggle
        this.sidebar = document.querySelector('.sidebar');
        this.sidebarToggle = document.getElementById('sidebar-toggle');

        // Triggers
        this.notifTrigger = document.getElementById('notification-trigger');
        this.profileTrigger = document.getElementById('profile-trigger');

        // Menus
        this.notifMenu = document.getElementById('notifications-menu');
        this.profileMenu = document.getElementById('profile-menu');
        this.workspaceMenu = document.getElementById('workspace-menu');
        this.workspaceCard = document.getElementById('workspace-card');

        // Modals
        this.editModal = document.getElementById('edit-profile-modal');
        this.inviteModal = document.getElementById('invite-modal');
        this.closeModalBtn = this.editModal.querySelector('.close-modal');
        this.closeInviteModalBtn = this.inviteModal.querySelector('.close-modal');

        // Profile DOM
        this.displayName = document.getElementById('profile-display-name');
        this.workspaceName = document.getElementById('workspace-display-name');
        this.sidebarUserName = document.getElementById('sidebar-user-name');
        this.headerAvatar = document.getElementById('header-avatar');
        this.largeAvatar = document.getElementById('profile-avatar-large');
        this.modalAvatar = document.getElementById('modal-avatar-preview');
        this.sidebarAvatar = document.querySelector('.sidebar .avatar');
        this.usernameInput = document.getElementById('username-input');
        this.avatarInput = document.getElementById('avatar-input');

        // Counters
        this.videoCountEl = document.getElementById('video-count');
        this.profileVideoCountEl = document.getElementById('profile-total-videos');
        this.notifDot = document.querySelector('.notification-dot');

        // Lists/Grids
        this.notifList = document.getElementById('notification-list');
        this.videoGrid = document.getElementById('video-grid');
        this.tabBtns = document.querySelectorAll('.tab-btn');

        // Search
        this.searchInput = document.getElementById('global-search');

        // Sidebar Navigation Items
        this.navItems = document.querySelectorAll('.sidebar .nav-item');

        // Toast Container
        this.toastContainer = document.getElementById('toast-container');

        // View Switching
        this.viewTitle = document.getElementById('view-title');
        this.contentFilters = document.getElementById('content-filters');

        // Video Player
        this.videoModal = document.getElementById('video-player-modal');
        this.videoPlayer = document.getElementById('main-video-player');
        this.playPauseBtn = document.getElementById('play-pause-btn');
        this.videoProgress = document.getElementById('video-progress');
        this.videoProgressContainer = document.querySelector('.progress-bar-container');
        this.videoTimeDisplay = document.querySelector('.video-time-display');
        this.closeVideoBtn = document.querySelector('.close-video-modal');
        this.volumeBtn = document.getElementById('volume-btn');
        this.volumeSlider = document.getElementById('volume-slider');
        this.fullscreenBtn = document.getElementById('fullscreen-btn');

        // Library Elements
        this.foldersSection = document.getElementById('folders-section');
        this.foldersGrid = document.getElementById('folders-grid');
        this.newFolderBtn = document.getElementById('new-folder-btn');
        this.recordVideoBtn = document.getElementById('record-video-btn');

        // Recording Elements
        this.recordingOverlay = document.getElementById('recording-overlay');
        this.recordingTime = document.getElementById('recording-time');
        this.stopRecordingBtn = document.getElementById('stop-recording-btn');
        this.toggleCameraBtn = document.getElementById('toggle-camera-btn');
        this.cameraBubble = document.getElementById('camera-bubble');
        this.cameraFeed = document.getElementById('camera-feed');

        // Delete Modal Elements
        this.deleteModal = document.getElementById('delete-modal');
        this.confirmDeleteBtn = document.getElementById('confirm-delete-btn');
        this.cancelDeleteBtn = document.getElementById('cancel-delete-btn');

        // Bulk Action Elements
        this.bulkActionBar = document.getElementById('bulk-action-bar');
        this.bulkCount = document.getElementById('bulk-count');
        this.bulkMoveBtn = document.getElementById('bulk-move-btn');
        this.bulkDeleteBtn = document.getElementById('bulk-delete-btn');
        this.bulkCancelBtn = document.getElementById('bulk-cancel-btn');
        this.moveModal = document.getElementById('move-modal');
        this.moveFolderList = document.getElementById('move-folder-list');
        this.cancelMoveBtn = document.getElementById('cancel-move-btn');

        // Space Elements
        this.spacesList = document.getElementById('spaces-list');
        this.createSpaceBtn = document.getElementById('create-space-btn');
        this.spaceModal = document.getElementById('create-space-modal');
        this.cancelSpaceBtn = document.getElementById('cancel-space-btn');
        this.confirmSpaceBtn = document.getElementById('confirm-space-btn');
        this.closeSpaceModalBtn = this.spaceModal.querySelector('.close-modal');
        this.spaceNameInput = document.getElementById('space-name-input');
        this.spaceMembersInput = document.getElementById('space-members-input');

        this.spaceMembersInput = document.getElementById('space-members-input');

        // Space View Elements
        this.libraryViewContainer = document.getElementById('library-view-container');
        this.spaceViewContainer = document.getElementById('space-view-container');
        this.spaceTitleLarge = document.getElementById('space-title-large');
        this.spaceMemberCount = document.getElementById('space-member-count');
        this.spaceVideoCountHeader = document.getElementById('space-video-count-header');
        this.spaceAvatarSmall = document.getElementById('space-avatar-small');
        this.spaceFoldersGrid = document.getElementById('space-folders-grid');
        this.spaceVideoGrid = document.getElementById('space-video-grid');
        this.spaceEmptyState = document.getElementById('space-empty-state');

        // Space Actions
        this.spaceNewFolderBtn = document.getElementById('space-new-folder-btn');
        this.spaceAddVideoBtn = document.getElementById('space-add-video-btn');

        // Add Video Modal Elements
        this.addVideoModal = document.getElementById('add-video-to-space-modal');
        this.spaceVideoSelectionList = document.getElementById('space-video-selection-list');
        this.cancelAddVideoBtn = document.getElementById('cancel-add-video-btn');
        this.confirmAddVideoBtn = document.getElementById('confirm-add-video-btn');
        this.closeAddVideoModalBtn = this.addVideoModal.querySelector('.close-modal');

        // Settings Elements
        this.settingsTrigger = document.getElementById('settings-trigger');
        this.settingsChevron = document.getElementById('settings-chevron');
        this.settingsSubmenu = document.getElementById('settings-submenu');
        this.settingsViewContainer = document.getElementById('settings-view-container');
        this.settingsPersonalSection = document.getElementById('settings-personal-section');
        this.settingsWorkspaceSection = document.getElementById('settings-workspace-section');

        this.settingsAvatarInput = document.getElementById('settings-avatar-input');
        this.settingsAvatarPreview = document.getElementById('settings-avatar-preview');
        this.settingsUsernameInput = document.getElementById('settings-username-input');
        this.savePersonalSettingsBtn = document.getElementById('save-personal-settings-btn');

        this.settingsWorkspaceLogoInput = document.getElementById('settings-workspace-logo-input');
        this.settingsWorkspaceLogoPreview = document.getElementById('settings-workspace-logo-preview');
        this.settingsWorkspaceNameInput = document.getElementById('settings-workspace-name-input');
        this.saveWorkspaceSettingsBtn = document.getElementById('save-workspace-settings-btn');

        // Video Detail View Elements
        this.videoDetailView = document.getElementById('video-detail-view');
        this.detailVideoPlayer = document.getElementById('detail-video-player');
        this.detailVideoTitle = document.getElementById('detail-video-title');
        this.detailVideoAuthor = document.getElementById('detail-video-author');
        this.detailVideoDate = document.getElementById('detail-video-date');
        this.detailViewCount = document.getElementById('detail-view-count');
        this.detailCopyLinkBtn = document.getElementById('detail-copy-link');
        this.detailDownloadBtn = document.getElementById('detail-download-btn');
        this.detailSummaryInput = document.getElementById('detail-summary-input');

        // Custom Detail Controls
        this.detailPlayBtn = document.getElementById('detail-play-btn');
        this.detailProgressContainer = document.getElementById('detail-progress-container');
        this.detailProgressBar = document.getElementById('detail-progress-bar');
        this.detailTimeDisplay = document.getElementById('detail-time-display');
        this.detailVolumeSlider = document.getElementById('detail-volume-slider');
        this.detailFullscreenBtn = document.getElementById('detail-fullscreen-btn');
        this.detailControls = document.getElementById('detail-controls');

        // Recording Setup Modal
        this.recordingSetupModal = document.getElementById('recording-setup-modal');
        this.finalStartRecordingBtn = document.getElementById('final-start-recording-btn');
        this.sourceCards = document.querySelectorAll('.source-card');
        this.closeRecordingSetupBtn = this.recordingSetupModal ? this.recordingSetupModal.querySelector('.close-modal') : null;

        // Detail Sidebar Tabs
        this.detailTabLinks = document.querySelectorAll('.video-sidebar-column .tab-link');
        this.detailTabPanes = document.querySelectorAll('.video-sidebar-column .tab-pane');

        // Bind Detail Events
        if (this.detailTabLinks) {
            this.detailTabLinks.forEach(btn => {
                btn.addEventListener('click', () => {
                    this.detailTabLinks.forEach(b => b.classList.remove('active'));
                    this.detailTabPanes.forEach(p => p.classList.remove('active'));
                    btn.classList.add('active');
                    const tabId = btn.dataset.tab;
                    document.getElementById(`tab-${tabId}`).classList.add('active');
                });
            });
        }





        // Reactions & Comments




        // Trim Button


        // Initialize DB
        this.initDB();
    }

    async initDB() {
        return new Promise((resolve, reject) => {
            // Version 2 to ensure clean schema if needed or just robust init
            const request = indexedDB.open('LoomCloneDB', 2);
            request.onupgradeneeded = (e) => {
                const db = e.target.result;
                if (!db.objectStoreNames.contains('videos')) {
                    db.createObjectStore('videos', { keyPath: 'id' });
                }
            };
            request.onsuccess = (e) => {
                this.db = e.target.result;
                resolve(this.db);
            };
            request.onerror = (e) => reject(e);
        });
    }

    bindEvents() {
        // Sidebar Toggle
        this.sidebarToggle.addEventListener('click', () => {
            this.state.sidebarCollapsed = !this.state.sidebarCollapsed;
            localStorage.setItem('loom_sidebar_collapsed', this.state.sidebarCollapsed);
            this.render();
        });

        // Toggle Menus
        this.notifTrigger.addEventListener('click', (e) => {
            e.stopPropagation();
            this.state.ui.notifMenuOpen = !this.state.ui.notifMenuOpen;
            this.state.ui.profileMenuOpen = false;
            this.render();
        });

        this.workspaceCard.addEventListener('click', (e) => {
            e.stopPropagation();
            this.state.ui.workspaceMenuOpen = !this.state.ui.workspaceMenuOpen;
            this.state.ui.notifMenuOpen = false;
            this.state.ui.profileMenuOpen = false;
            this.render();
        });

        // Close menus on outside click
        document.addEventListener('click', () => {
            this.state.ui.notifMenuOpen = false;
            this.state.ui.profileMenuOpen = false;
            this.state.ui.workspaceMenuOpen = false;
            this.render();
        });

        // Prevention from closing when clicking inside
        this.notifMenu.addEventListener('click', (e) => e.stopPropagation());
        this.profileMenu.addEventListener('click', (e) => e.stopPropagation());
        this.workspaceMenu.addEventListener('click', (e) => e.stopPropagation());

        // Notifications Tabs
        this.tabBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                this.state.activeNotifTab = btn.getAttribute('data-tab');
                this.render();
            });
        });

        // Profile Actions
        document.getElementById('edit-profile-btn').addEventListener('click', () => {
            this.state.ui.editModalOpen = true;
            this.state.ui.profileMenuOpen = false;
            this.render();
        });

        document.getElementById('logout-btn').addEventListener('click', () => {
            if (confirm('Are you sure you want to log out?')) {
                localStorage.clear();
                window.location.reload();
            }
        });

        // Sidebar Navigation
        // Updated to handle sub-items and new views
        const allNavItems = document.querySelectorAll('.sidebar .nav-item, .sidebar .nav-sub-item');
        allNavItems.forEach(item => {
            item.addEventListener('click', (e) => {
                // If it's the settings trigger, we handled it separately above, but if it has data-view, proceed
                if (item.id === 'settings-trigger') {
                    // Do nothing here, let the toggle handler work
                    return;
                }

                e.preventDefault();

                // Don't modify active state for the main Settings trigger as it's a dropdown container now
                if (item.classList.contains('sub-item')) {
                    document.querySelectorAll('.sub-item').forEach(si => si.classList.remove('active'));
                    // Clear main nav actives if a sub-item is active
                    document.querySelectorAll('.sidebar .nav-item:not(.sub-item)').forEach(ni => ni.classList.remove('active'));
                } else {
                    document.querySelectorAll('.sidebar .nav-item, .sidebar .nav-sub-item').forEach(nav => nav.classList.remove('active'));
                }

                item.classList.add('active');

                const view = item.getAttribute('data-view');
                if (view) {
                    this.state.activeView = view;
                    // Reset IDs for space view if leaving it
                    if (view !== 'space') {
                        this.state.activeSpaceId = null;
                    }
                    this.render();
                }
            });
        });

        // Modal Events
        this.closeModalBtn.addEventListener('click', () => {
            this.state.ui.editModalOpen = false;
            this.render();
        });

        // Video Player Events
        this.closeVideoBtn.addEventListener('click', () => {
            this.videoPlayer.pause();
            this.state.ui.videoPlayerOpen = false;
            this.render();
        });

        this.playPauseBtn.addEventListener('click', () => this.togglePlay());

        // Time Updates
        this.videoPlayer.addEventListener('timeupdate', () => this.updateVideoProgress());
        this.videoPlayer.addEventListener('loadedmetadata', () => this.updateVideoProgress());
        this.videoPlayer.addEventListener('durationchange', () => this.updateVideoProgress());
        this.videoPlayer.addEventListener('loadeddata', () => this.updateVideoProgress());



        /* =========================================
           EVENT DELEGATION: Video Detail View
           ========================================= */
        document.addEventListener('click', (e) => {
            // Helper to find target
            const target = e.target;

            // 1. Copy Link Button
            if (target.closest('#detail-copy-link')) {
                let urlToCopy = '';
                if (this.state.currentVideo) {
                    urlToCopy = this.state.currentVideo.url || this.state.currentVideo.videoUrl;
                }

                // Fallback to player src if still empty
                if (!urlToCopy && this.detailVideoPlayer && this.detailVideoPlayer.src) {
                    urlToCopy = this.detailVideoPlayer.src;
                }

                if (urlToCopy) {
                    this.copyLink(urlToCopy, e);
                } else {
                    this.showToast('Error', 'No video link found', 'error');
                }
                return; // Stop processing
            }

            // 2. Download Button
            if (target.closest('#detail-download-btn')) {
                let downloadUrl = '';
                let fileName = 'video-download.mp4';

                if (this.state.currentVideo) {
                    downloadUrl = this.state.currentVideo.url || this.state.currentVideo.videoUrl;
                    fileName = `video-${this.state.currentVideo.id}.mp4`;
                }

                // Fallback
                if (!downloadUrl && this.detailVideoPlayer && this.detailVideoPlayer.src) {
                    downloadUrl = this.detailVideoPlayer.src;
                }

                if (downloadUrl) {
                    const a = document.createElement('a');
                    a.href = downloadUrl;
                    a.download = fileName;
                    a.target = '_blank'; // Helpful for some browser behaviors
                    document.body.appendChild(a);
                    a.click();
                    document.body.removeChild(a);
                    this.showToast('Success', 'Download started', 'success');
                } else {
                    this.showToast('Error', 'No video source to download', 'error');
                }
                return;
            }

            // 3. Reaction Buttons
            if (target.closest('.reaction-btn')) {
                const btn = target.closest('.reaction-btn');
                const emoji = btn.textContent || btn.title; // simple emoji extract
                // Simple animation
                btn.classList.add('bounce');
                setTimeout(() => btn.classList.remove('bounce'), 500);

                this.showToast('Reaction Sent', 'The creator will see this!', 'success');
                this.logActivity('reaction', emoji);
                return;
            }

            // 4. Comment Button
            if (target.closest('.btn-comment-trigger')) {
                // Determine layout: we now have a comment area in the sidebar
                // Switch to Activity Tab
                const tabs = document.querySelectorAll('.video-sidebar-column .tab-link');
                const panes = document.querySelectorAll('.video-sidebar-column .tab-pane');

                tabs.forEach(t => t.classList.remove('active'));
                panes.forEach(p => p.classList.remove('active'));

                // Activate Activity Tab
                const actTab = document.querySelector('[data-tab="activity"]');
                const actPane = document.getElementById('tab-activity');
                if (actTab) actTab.classList.add('active');
                if (actPane) actPane.classList.add('active');

                // Show and focus input
                const commentArea = document.getElementById('activity-comment-area');
                const commentInput = document.getElementById('activity-comment-input');
                if (commentArea) commentArea.style.display = 'block';
                if (commentInput) commentInput.focus();

                return;
            }

            // 5. Trim Button
            if (target.closest('#btn-trim-video')) {
                const overlay = document.getElementById('trim-ui-overlay');
                if (overlay) {
                    overlay.style.display = 'block';
                    this.showToast('Trim Video', 'Use the handles to trim your video', 'info');
                    this.initTrimUI();
                }
                return;
            }

            // 6. Trim Actions
            if (target.closest('#cancel-trim-btn')) {
                const overlay = document.getElementById('trim-ui-overlay');
                if (overlay) overlay.style.display = 'none';
                if (this.detailControls) this.detailControls.style.display = 'flex';
                return;
            }
            if (target.closest('#save-trim-btn')) {
                this.saveTrim();
                return;
            }
            if (target.closest('#save-trim-btn')) {
                this.saveTrim();
                return;
            }
        });

        // Detail Player Controls Events
        if (this.detailPlayBtn) {
            this.detailPlayBtn.addEventListener('click', () => {
                if (this.detailVideoPlayer.paused) {
                    this.detailVideoPlayer.play();
                    this.detailPlayBtn.innerHTML = '<i class="ph ph-pause-fill"></i>';
                } else {
                    this.detailVideoPlayer.pause();
                    this.detailPlayBtn.innerHTML = '<i class="ph ph-play-fill"></i>';
                }
            });
        }

        if (this.detailProgressContainer) {
            this.detailProgressContainer.addEventListener('click', (e) => {
                const rect = this.detailProgressContainer.getBoundingClientRect();
                const pos = (e.clientX - rect.left) / rect.width;
                const video = this.state.currentVideo;

                const start = (video && video.trimStart) || 0;
                const end = (video && video.trimEnd) || this.detailVideoPlayer.duration || 1;
                const duration = end - start;

                const targetTime = start + (pos * duration);
                this.detailVideoPlayer.currentTime = targetTime;
            });
        }

        if (this.detailFullscreenBtn) {
            this.detailFullscreenBtn.addEventListener('click', () => {
                if (this.detailVideoPlayer.requestFullscreen) this.detailVideoPlayer.requestFullscreen();
            });
        }

        if (this.detailVolumeSlider) {
            this.detailVolumeSlider.addEventListener('input', (e) => {
                this.detailVideoPlayer.volume = e.target.value;
            });
        }

        // Comment Input Handler
        const cInput = document.getElementById('activity-comment-input');
        if (cInput) {
            cInput.addEventListener('keydown', (e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    const text = cInput.value.trim();
                    if (text) {
                        this.logActivity('comment', text);
                        cInput.value = '';
                        this.showToast('Comment', 'Comment posted!', 'success');
                    }
                }
            });
        }

        // Fast Skip / Seeking
        this.videoProgressContainer.addEventListener('click', (e) => {
            const rect = this.videoProgressContainer.getBoundingClientRect();
            const pos = (e.clientX - rect.left) / rect.width;

            if (this.videoPlayer.duration) {
                this.videoPlayer.currentTime = pos * this.videoPlayer.duration;
            }
        });

        this.volumeSlider.addEventListener('input', (e) => {
            this.videoPlayer.volume = e.target.value;
        });
        this.fullscreenBtn.addEventListener('click', () => {
            if (this.videoPlayer.requestFullscreen) this.videoPlayer.requestFullscreen();
        });

        // Save Profile
        document.getElementById('save-profile-btn').addEventListener('click', () => {
            this.saveProfile();
        });

        // Avatar Upload
        this.avatarInput.addEventListener('change', (e) => {
            const file = e.target.files[0];
            if (file) {
                const reader = new FileReader();
                reader.onload = (event) => {
                    this.state.profile.avatar = event.target.result;
                    this.renderAvatars();
                };
                reader.readAsDataURL(file);
            }
        });

        // Invite Modal Triggers
        const inviteTriggers = ['open-invite-modal-sidebar', 'open-invite-modal-dropdown'];
        inviteTriggers.forEach(id => {
            document.getElementById(id).addEventListener('click', () => {
                this.state.ui.inviteModalOpen = true;
                this.state.ui.workspaceMenuOpen = false;
                this.render();
            });
        });

        this.closeInviteModalBtn.addEventListener('click', () => {
            this.state.ui.inviteModalOpen = false;
            this.render();
        });

        // Send Invite
        document.getElementById('send-invite-btn').addEventListener('click', () => {
            this.sendInvite();
        });

        // Search Functionality (Real-time Filtering)
        this.searchInput.addEventListener('input', (e) => {
            this.state.searchQuery = e.target.value.toLowerCase();
            this.render();
        });

        // Library Events
        if (this.newFolderBtn) {
            this.newFolderBtn.addEventListener('click', () => this.createFolder());
        }

        if (this.recordVideoBtn) {
            this.recordVideoBtn.addEventListener('click', () => this.openRecordingSetupModal());
        }

        // Recording Setup Modal Events
        if (this.sourceCards) {
            this.sourceCards.forEach(card => {
                card.addEventListener('click', () => {
                    // Update UI
                    this.sourceCards.forEach(c => c.classList.remove('active'));
                    card.classList.add('active');
                    // Check the radio input
                    const input = card.querySelector('input[type="radio"]');
                    if (input) input.checked = true;
                });
            });
        }

        if (this.finalStartRecordingBtn) {
            this.finalStartRecordingBtn.addEventListener('click', () => {
                this.closeRecordingSetupModal();
                this.startRecording();
            });
        }

        if (this.closeRecordingSetupBtn) {
            this.closeRecordingSetupBtn.addEventListener('click', () => this.closeRecordingSetupModal());
        }

        if (this.stopRecordingBtn) {
            this.stopRecordingBtn.addEventListener('click', () => this.stopRecording());
        }

        if (this.toggleCameraBtn) {
            this.toggleCameraBtn.addEventListener('click', () => this.toggleCamera());
        }

        // Modal Cancel
        if (this.cancelDeleteBtn) {
            this.cancelDeleteBtn.addEventListener('click', () => {
                this.deleteModal.classList.remove('active');
                // Clear any pending confirm action
                this.confirmDeleteBtn.onclick = null;
            });
        }

        // Bulk Actions
        if (this.bulkDeleteBtn) {
            this.bulkDeleteBtn.addEventListener('click', () => this.bulkDeleteVideos());
        }

        if (this.bulkMoveBtn) {
            this.bulkMoveBtn.addEventListener('click', () => this.openMoveModal());
        }

        if (this.bulkCancelBtn) {
            this.bulkCancelBtn.addEventListener('click', () => this.clearSelection());
        }

        if (this.cancelMoveBtn) {
            this.cancelMoveBtn.addEventListener('click', () => {
                this.moveModal.classList.remove('active');
            });
        }

        // Close context menus on click outside
        document.addEventListener('click', (e) => {
            if (!e.target.closest('.folder-options-btn') && !e.target.closest('.context-menu')) {
                document.querySelectorAll('.context-menu').forEach(menu => menu.classList.remove('active'));
            }
        });


        // Create Space Events
        if (this.createSpaceBtn) {
            this.createSpaceBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                this.state.ui.spaceModalOpen = true;
                this.render();
            });
        }

        const closeSpaceEvents = [this.cancelSpaceBtn, this.closeSpaceModalBtn];
        closeSpaceEvents.forEach(btn => {
            if (btn) {
                btn.addEventListener('click', () => {
                    this.state.ui.spaceModalOpen = false;
                    this.render();
                });
            }
        });

        if (this.confirmSpaceBtn) {
            this.confirmSpaceBtn.addEventListener('click', () => this.createSpace());
        }

        // Space View Action Events
        if (this.spaceNewFolderBtn) {
            this.spaceNewFolderBtn.addEventListener('click', () => this.createSpaceFolder());
        }

        if (this.spaceAddVideoBtn) {
            this.spaceAddVideoBtn.addEventListener('click', () => this.openAddVideoModal());
        }

        // Add Video Modal Events
        if (this.confirmAddVideoBtn) {
            this.confirmAddVideoBtn.addEventListener('click', () => this.addVideosToSpace());
        }

        const closeAddVideoEvents = [this.cancelAddVideoBtn, this.closeAddVideoModalBtn];
        closeAddVideoEvents.forEach(btn => {
            if (btn) {
                btn.addEventListener('click', () => {
                    this.state.ui.addVideoModalOpen = false;
                    this.render();
                });
            }
        });

        // Settings Events
        if (this.settingsTrigger) {
            this.settingsTrigger.addEventListener('click', (e) => {
                e.preventDefault();
                this.state.ui.settingsSubmenuOpen = !this.state.ui.settingsSubmenuOpen;
                this.render();
            });
        }

        if (this.settingsAvatarInput) {
            this.settingsAvatarInput.addEventListener('change', (e) => this.handleAvatarChange(e, 'personal'));
        }
        if (this.savePersonalSettingsBtn) {
            this.savePersonalSettingsBtn.addEventListener('click', () => this.savePersonalSettings());
        }

        if (this.settingsWorkspaceLogoInput) {
            this.settingsWorkspaceLogoInput.addEventListener('change', (e) => this.handleAvatarChange(e, 'workspace'));
        }
        if (this.saveWorkspaceSettingsBtn) {
            this.saveWorkspaceSettingsBtn.addEventListener('click', () => this.saveWorkspaceSettings());
        }
    }


    createFolder() {
        const newFolder = {
            id: Date.now(),
            name: 'Untitled Folder',
            videoCount: 0
        };
        this.state.folders.push(newFolder);
        this.saveFolders();
        this.render();
        this.showToast('Success', 'Folder created successfully!', 'success');
    }

    saveFolders() {
        localStorage.setItem('loom_folders', JSON.stringify(this.state.folders));
    }

    deleteFolder(id) {
        this.deleteModal.classList.add('active');
        // Clear previous click handler to prevent multiple deletions
        this.confirmDeleteBtn.onclick = null;
        this.confirmDeleteBtn.onclick = () => {
            this.state.folders = this.state.folders.filter(f => f.id !== id);
            this.saveFolders();
            this.render();
            this.deleteModal.classList.remove('active');
            this.showToast('Success', 'Folder deleted', 'success');
            this.confirmDeleteBtn.onclick = null; // Clean up after action
        };
    }

    renameFolder(id) {
        this.state.ui.renamingFolderId = id;
        this.render();
        // Focus input next tick
        setTimeout(() => {
            const input = document.getElementById(`rename-input-${id}`);
            if (input) {
                input.focus();
                input.select();
            }
        }, 0);
    }

    saveRename(id, newName) {
        const folder = this.state.folders.find(f => f.id === id);
        if (folder && newName && newName.trim()) {
            folder.name = newName.trim();
            this.saveFolders();
        }
        this.state.ui.renamingFolderId = null;
        this.render();
    }

    duplicateFolder(id) {
        const folder = this.state.folders.find(f => f.id === id);
        if (!folder) return;
        const duplicate = { ...folder, id: Date.now(), name: `${folder.name} (Copy)` };
        this.state.folders.push(duplicate);
        this.saveFolders();
        this.render();
        this.showToast('Success', 'Folder duplicated', 'success');
    }

    openRecordingSetupModal() {
        if (this.recordingSetupModal) {
            this.recordingSetupModal.classList.add('active');
        } else {
            // Fallback if modal missing for some reason
            this.startRecording();
        }
    }

    closeRecordingSetupModal() {
        if (this.recordingSetupModal) {
            this.recordingSetupModal.classList.remove('active');
        }
    }

    async startRecording() {
        try {
            // Request Screen + Audio
            const screenStream = await navigator.mediaDevices.getDisplayMedia({
                video: true,
                audio: true
            });

            // Try to get Microphone Audio as well for "Voice and Video"
            let micStream;
            try {
                micStream = await navigator.mediaDevices.getUserMedia({ audio: true });
            } catch (e) {
                console.log('Mic denied or unavailable');
            }

            // Combine tracks if mic available
            if (micStream && screenStream.getAudioTracks().length > 0) {
                // If system audio exists, we might need to mix. Simple fallback: just add mic track?
                // MediaStream doesn't simple-mix well without Web Audio API if multiple audio tracks.
                // Chrome will pick one. Let's prefer Mic if we are "Presenting".
                // Actually, usually users want Mic over System Audio for Loom.
                // Let's add the mic track.
                screenStream.addTrack(micStream.getAudioTracks()[0]);
            } else if (micStream) {
                screenStream.addTrack(micStream.getAudioTracks()[0]);
            }

            let mimeType = 'video/webm';
            if (MediaRecorder.isTypeSupported('video/mp4')) {
                mimeType = 'video/mp4';
            } else if (MediaRecorder.isTypeSupported('video/webm;codecs=vp9')) {
                mimeType = 'video/webm;codecs=vp9';
            }

            this.mediaRecorder = new MediaRecorder(screenStream, { mimeType });
            const chunks = [];

            this.mediaRecorder.ondataavailable = (e) => chunks.push(e.data);

            this.mediaRecorder.onstop = () => {
                const blob = new Blob(chunks, { type: mimeType });
                const url = URL.createObjectURL(blob);
                this.saveRecordedVideo(url, blob);

                screenStream.getTracks().forEach(track => track.stop());
                if (micStream) micStream.getTracks().forEach(track => track.stop());

                this.stopRecordingUI();
            };

            this.mediaRecorder.start();
            this.startRecordingUI();

            // Stop recording when user stops sharing via browser UI
            screenStream.getVideoTracks()[0].onended = () => {
                this.stopRecording();
            };

        } catch (err) {
            console.error("Error: " + err);
            this.showToast('Error', 'Failed to start recording', 'error');
        }
    }

    stopRecording() {
        if (this.mediaRecorder && this.mediaRecorder.state !== 'inactive') {
            this.mediaRecorder.stop();
        }
        // Also stop camera if active
        if (this.cameraStream) {
            this.cameraStream.getTracks().forEach(track => track.stop());
            this.cameraStream = null;
            this.cameraBubble.classList.add('hidden');
            this.toggleCameraBtn.classList.remove('active');
        }
    }

    async toggleCamera() {
        if (this.cameraStream) {
            // Turn off
            this.cameraStream.getTracks().forEach(track => track.stop());
            this.cameraStream = null;
            this.cameraBubble.classList.add('hidden');
            this.toggleCameraBtn.classList.remove('active');
        } else {
            // Turn on
            try {
                this.cameraStream = await navigator.mediaDevices.getUserMedia({ video: true });
                this.cameraFeed.srcObject = this.cameraStream;
                this.cameraBubble.classList.remove('hidden');
                this.toggleCameraBtn.classList.add('active');
            } catch (err) {
                console.error('Camera denied', err);
                this.showToast('Error', 'Camera access denied', 'error');
            }
        }
    }

    startRecordingUI() {
        this.recordingOverlay.classList.remove('hidden');
        let seconds = 0;
        this.recordingTime.textContent = "00:00";
        this.recordingInterval = setInterval(() => {
            seconds++;
            this.recordingTime.textContent = this.formatRecordingTime(seconds);
        }, 1000);
    }

    stopRecordingUI() {
        this.recordingOverlay.classList.add('hidden');
        clearInterval(this.recordingInterval);
    }

    formatRecordingTime(totalSeconds) {
        const m = Math.floor(totalSeconds / 60);
        const s = totalSeconds % 60;
        return `${m < 10 ? '0' : ''}${m}:${s < 10 ? '0' : ''}${s}`;
    }

    saveRecordedVideo(url, blob) {
        // Create a thumbnail from the video
        const video = document.createElement('video');
        video.src = url;
        video.currentTime = 1; // Seek to 1s to avoid black start frame if possible
        video.muted = true;

        video.onloadeddata = () => {
            // Basic frame capture attempt
            const canvas = document.createElement('canvas');
            canvas.width = 300;
            canvas.height = 169;
            const ctx = canvas.getContext('2d');

            // Wait a bit for seek
            setTimeout(() => {
                try {
                    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
                    const thumbnail = canvas.toDataURL('image/jpeg');
                    this.finalizeVideoSave(url, blob, thumbnail);
                } catch (e) {
                    console.error('Thumbnail capture error:', e);
                    // Fallback
                    this.finalizeVideoSave(url, blob, 'https://via.placeholder.com/300x169/331cbb/ffffff?text=Video');
                }
            }, 500);
        };
        // Error fallback
        video.onerror = () => this.finalizeVideoSave(url, blob, null);
    }

    async finalizeVideoSave(url, blob, thumbnail) {
        const newVideo = {
            id: Date.now(),
            title: `New Recording ${new Date().toLocaleDateString()}`,
            date: 'Just now',
            timestamp: Date.now(),
            duration: this.recordingTime.textContent || '0:10',
            views: 0,
            comments: 0,
            reactions: 0,
            thumbnail: thumbnail || null,
            author: this.state.profile.username,
            // We don't store blob in localStorage, handled via DB
            videoBlob: blob
        };

        // Save to IndexedDB
        try {
            await this.saveVideoToDB(newVideo);
            // We store the ID in localStorage to reference the DB item
            // For render purpose, we will generate objectURL on demand or load from DB
            // But for simple sync, let's keep metadata in localStorage and content in DB

            // Refine object for localStorage (remove blob)
            const storageVideo = { ...newVideo };
            delete storageVideo.videoBlob;

            this.videos.unshift(storageVideo);
            localStorage.setItem('loom_videos', JSON.stringify(this.videos));

            // We need a way to play it immediately.
            // The url passed here is valid for this session.
            // We attach it to the memory object for immediate playback
            this.videos[0].videoUrl = url;

            this.render();
            this.showToast('Success', 'Video recorded successfully!', 'success');
            this.stopRecordingUI();
        } catch (err) {
            console.error('Failed to save to DB', err);
            this.showToast('Error', 'Failed to save video', 'error');
        }
    }

    async saveVideoToDB(video) {
        if (!this.db) await this.initDB();
        return new Promise((resolve, reject) => {
            const tx = this.db.transaction('videos', 'readwrite');
            const store = tx.objectStore('videos');
            store.put(video);
            tx.oncomplete = () => resolve();
            tx.onerror = () => reject(tx.error);
        });
    }

    async loadVideoUrl(id) {
        if (!this.db) await this.initDB();
        return new Promise((resolve) => {
            const tx = this.db.transaction('videos', 'readonly');
            const store = tx.objectStore('videos');
            const req = store.get(Number(id)); // Ensure ID is number
            req.onsuccess = () => {
                if (req.result && req.result.videoBlob) {
                    resolve(URL.createObjectURL(req.result.videoBlob));
                } else {
                    resolve(null);
                }
            };
            req.onerror = () => resolve(null);
        });
    }

    sendInvite() {
        console.log('sendInvite triggered');
        const emailInput = document.getElementById('invite-email');
        const roleInput = document.getElementById('invite-role');

        if (!emailInput) {
            console.error('Email input not found');
            return;
        }

        const email = emailInput.value.trim();
        const role = roleInput ? roleInput.value : 'member';

        console.log('Sending invite to:', email);

        if (!email) {
            this.showToast('Error', 'Please enter an email address.', 'error');
            return;
        }

        if (!email.toLowerCase().endsWith('@gmail.com')) {
            this.showToast('Error', 'Please enter a valid @gmail.com address.', 'error');
            return;
        }

        const newTeammate = {
            id: Date.now(),
            email: email,
            role: role,
            status: 'Pending',
            workspace: this.state.profile.username.includes("'s")
                ? this.state.profile.username
                : this.state.profile.username + "'s Workspace"
        };

        this.teammates.push(newTeammate);
        localStorage.setItem('loom_teammates', JSON.stringify(this.teammates));

        // Create notification
        this.addRealNotification({
            title: `Invitation sent to ${email}`,
            user: 'System',
            tab: 'overview'
        });

        // Success feedback
        this.showToast('Success', `Invitation sent to ${email} successfully!`, 'success');

        // Reset input
        emailInput.value = '';

        // Close modal after success
        this.state.ui.inviteModalOpen = false;
        this.render();
    }

    /**
     * Show a premium toast notification
     */
    showToast(title, message, type = 'success') {
        const toast = document.createElement('div');
        toast.className = `toast ${type}`;

        const icon = type === 'success' ? 'ph ph-check-circle' : 'ph ph-warning-circle';

        toast.innerHTML = `
            <i class="${icon}"></i>
            <div class="toast-content">
                <div class="toast-title">${title}</div>
                <div class="toast-message">${message}</div>
            </div>
        `;

        this.toastContainer.appendChild(toast);

        // Auto remove
        setTimeout(() => {
            toast.classList.add('fadeOut');
            setTimeout(() => {
                toast.remove();
            }, 300);
        }, 3000);
    }

    saveProfile() {
        this.state.profile.username = this.usernameInput.value;
        localStorage.setItem('loom_profile', JSON.stringify(this.state.profile));
        this.state.ui.editModalOpen = false;
        this.render();
    }

    saveNotifications() {
        localStorage.setItem('loom_notifications', JSON.stringify(this.notifications));
    }

    render() {
        // Sidebar State
        if (this.state.sidebarCollapsed) this.sidebar.classList.add('collapsed');
        else this.sidebar.classList.remove('collapsed');

        // UI Menu States
        if (this.state.ui.notifMenuOpen) this.notifMenu.classList.add('active');
        else this.notifMenu.classList.remove('active');

        if (this.state.ui.workspaceMenuOpen) this.workspaceMenu.classList.add('active');
        else this.workspaceMenu.classList.remove('active');

        if (this.state.ui.editModalOpen) this.editModal.classList.add('active');
        else this.editModal.classList.remove('active');

        if (this.state.ui.inviteModalOpen) this.inviteModal.classList.add('active');
        else this.inviteModal.classList.remove('active');

        if (this.state.ui.videoPlayerOpen) this.videoModal.classList.add('active');
        else this.videoModal.classList.remove('active');

        if (this.state.ui.spaceModalOpen) this.spaceModal.classList.add('active');
        else this.spaceModal.classList.remove('active');

        if (this.state.ui.addVideoModalOpen) this.addVideoModal.classList.add('active');
        else this.addVideoModal.classList.remove('active');

        // View Switching Logic
        this.updateViewUI();

        // Text Content
        this.displayName.textContent = this.state.profile.username;
        this.sidebarUserName.textContent = this.state.profile.username;
        this.workspaceName.textContent = this.state.profile.workspaceName || (this.state.profile.username.includes("'s")
            ? this.state.profile.username.split(' ')[0] + " Workspace"
            : this.state.profile.username.split(' ')[0] + "'s Workspace");

        // Dropdown Workspace Name Update
        const dropdownWorkspaceName = document.getElementById('dropdown-workspace-name');
        if (dropdownWorkspaceName) {
            dropdownWorkspaceName.textContent = this.workspaceName.textContent;
        }

        // Dropdown Workspace Logo Update (Optional but consistent)
        // Dropdown Workspace Logo Update (Optional but consistent)
        const dropdownWorkspaceLogo = document.querySelector('.workspace-avatar-large');
        if (dropdownWorkspaceLogo) {
            const logoUrl = this.state.profile.workspaceLogo;
            if (logoUrl && logoUrl.length > 0) {
                dropdownWorkspaceLogo.textContent = ''; // Clear text first
                dropdownWorkspaceLogo.innerHTML = `<img src="${logoUrl}" style="width:100%;height:100%;border-radius:50%;object-fit:cover;">`;
                dropdownWorkspaceLogo.style.backgroundColor = 'transparent';
            } else {
                dropdownWorkspaceLogo.innerHTML = '';
                const nameTxt = this.workspaceName.textContent.trim();
                dropdownWorkspaceLogo.textContent = nameTxt.charAt(0).toUpperCase() || 'W';
                dropdownWorkspaceLogo.style.backgroundColor = '#e8f0fe';
                dropdownWorkspaceLogo.style.color = '#1a73e8';
            }
        }

        // Workspace Logo Update
        const logoContainer = document.querySelector('.workspace-header .logo-icon');
        if (logoContainer) {
            if (this.state.profile.workspaceLogo) {
                // If customized logo exists
                logoContainer.innerHTML = `<img src="${this.state.profile.workspaceLogo}" style="width:100%;height:100%;border-radius:8px;object-fit:cover;">`;
                logoContainer.style.background = 'transparent';
            } else {
                // Default icon
                logoContainer.innerHTML = `<i class="ph ph-squares-four"></i>`;
                logoContainer.style.background = 'var(--primary)';
            }
        }

        this.usernameInput.value = this.state.profile.username;
        this.videoCountEl.textContent = this.videos.length;
        this.profileVideoCountEl.textContent = this.videos.length;

        // Workspace Member Count Update
        const totalMembers = 1 + this.teammates.length; // Self + Invited
        document.getElementById('workspace-member-count').textContent = totalMembers;
        document.getElementById('dropdown-member-count').textContent = totalMembers;

        // Recently Invited List
        this.renderTeammates();

        // Avatars
        this.renderAvatars();

        // Notifications
        this.renderNotifications();

        // Content Area Rendering
        // Always reset grid mode first to avoid leaking 'For You' styles
        if (this.videoGrid) this.videoGrid.classList.remove('full-width-mode');

        if (this.state.activeView === 'for-you') {
            this.libraryViewContainer.style.display = 'block';
            this.spaceViewContainer.style.display = 'none';
            if (this.settingsViewContainer) this.settingsViewContainer.style.display = 'none';
            if (this.videoDetailView) this.videoDetailView.style.display = 'none';
            this.renderForYou();
        } else if (this.state.activeView === 'library') {
            this.libraryViewContainer.style.display = 'block';
            this.spaceViewContainer.style.display = 'none';
            if (this.settingsViewContainer) this.settingsViewContainer.style.display = 'none';
            if (this.videoDetailView) this.videoDetailView.style.display = 'none';
            this.renderLibrary();
        } else if (this.state.activeView === 'space') {
            this.libraryViewContainer.style.display = 'none';
            this.spaceViewContainer.style.display = 'block';
            if (this.settingsViewContainer) this.settingsViewContainer.style.display = 'none';
            if (this.videoDetailView) this.videoDetailView.style.display = 'none';
            this.renderSpaceView();
        } else if (this.state.activeView === 'video-detail') {
            this.libraryViewContainer.style.display = 'none';
            this.spaceViewContainer.style.display = 'none';
            if (this.settingsViewContainer) this.settingsViewContainer.style.display = 'none';
            if (this.videoDetailView) this.videoDetailView.style.display = 'block';
            this.renderVideoDetail();
        } else if (this.state.activeView === 'settings-personal') {
            this.libraryViewContainer.style.display = 'none';
            this.spaceViewContainer.style.display = 'none';
            this.settingsViewContainer.style.display = 'block';

            this.settingsPersonalSection.classList.remove('hidden');
            this.settingsWorkspaceSection.classList.add('hidden');

            // Populate Inputs
            if (this.settingsUsernameInput) this.settingsUsernameInput.value = this.state.profile.username || '';
            if (this.settingsAvatarPreview && this.state.profile.avatar) {
                // If avatar is text/initials or image
                this.settingsAvatarPreview.innerHTML = '';
                this.settingsAvatarPreview.style.backgroundImage = `url(${this.state.profile.avatar})`;
                this.settingsAvatarPreview.style.backgroundSize = 'cover';
                this.settingsAvatarPreview.style.backgroundPosition = 'center';
                this.settingsAvatarPreview.textContent = '';
            }

        } else if (this.state.activeView === 'settings-workspace') {
            this.libraryViewContainer.style.display = 'none';
            this.spaceViewContainer.style.display = 'none';
            this.settingsViewContainer.style.display = 'block';

            this.settingsPersonalSection.classList.add('hidden');
            this.settingsWorkspaceSection.classList.remove('hidden');

            // Populate Inputs
            if (this.settingsWorkspaceNameInput) {
                this.settingsWorkspaceNameInput.value = this.state.profile.workspaceName || (this.state.profile.username.split(' ')[0] + "'s Workspace");
            }
            if (this.settingsWorkspaceLogoPreview && this.state.profile.workspaceLogo) {
                this.settingsWorkspaceLogoPreview.innerHTML = `<img src="${this.state.profile.workspaceLogo}" style="width:100%;height:100%;object-fit:cover;">`;
            }
        }

        // Settings Submenu Visibility
        if (this.settingsSubmenu) {
            if (this.state.ui.settingsSubmenuOpen) {
                this.settingsSubmenu.classList.remove('hidden');
                this.settingsSubmenu.style.display = 'block';
                if (this.settingsChevron) this.settingsChevron.style.transform = 'rotate(180deg)';
                if (this.settingsTrigger) this.settingsTrigger.classList.add('active');
            } else {
                this.settingsSubmenu.classList.add('hidden');
                this.settingsSubmenu.style.display = 'none';
                if (this.settingsChevron) this.settingsChevron.style.transform = 'rotate(0deg)';
                if (this.state.activeView.startsWith('settings-')) {
                    // Keep trigger active if inside settings
                    if (this.settingsTrigger) this.settingsTrigger.classList.add('active');
                } else {
                    if (this.settingsTrigger) this.settingsTrigger.classList.remove('active');
                }
            }
        }

        // Notification Badge
        const unreadCount = this.notifications.filter(n => n.unread).length;
        if (unreadCount > 0) {
            this.notifDot.classList.add('active');
        } else {
            this.notifDot.classList.remove('active');
        }

        // Render Spaces
        this.renderSpaces();

        // Setup time updater if not already
        if (!this.timeUpdateInterval) {
            this.timeUpdateInterval = setInterval(() => this.updateRelativeTimes(), 60000);
        }
    }

    updateRelativeTimes() {
        // Re-render to update times if we are in library view
        if (this.state.activeView === 'library') {
            this.renderLibraryVideos();
        }
    }

    timeAgo(timestamp) {
        if (!timestamp) return 'Just now';
        const seconds = Math.floor((Date.now() - timestamp) / 1000);

        let interval = seconds / 31536000;
        if (interval > 1) return Math.floor(interval) + " years ago";
        interval = seconds / 2592000;
        if (interval > 1) return Math.floor(interval) + " months ago";
        interval = seconds / 86400;
        if (interval > 1) return Math.floor(interval) + " days ago";
        interval = seconds / 3600;
        if (interval > 1) return Math.floor(interval) + " hours ago";
        interval = seconds / 60;
        if (interval > 1) return Math.floor(interval) + " mins ago";
        return "Just now";
    }

    incrementViews(videoId) {
        const video = this.videos.find(v => v.id == videoId);
        if (video) {
            video.views = (video.views || 0) + 1;
            this.saveVideos();
            // Don't re-render entire list to avoid flicker, just let next render handle or simple DOM update if critical
            // But for simplicity in this architecture, re-render is safer
            this.renderLibraryVideos();
        }
    }

    saveVideos() {
        localStorage.setItem('loom_videos', JSON.stringify(this.videos));
    }

    async openVideoPlayer(url, videoId) {
        // If we have an ID, prefer loading fresh from DB to ensure validity across reloads
        if (videoId) {
            const dbUrl = await this.loadVideoUrl(videoId);
            if (dbUrl) {
                url = dbUrl;
            }
            this.incrementViews(videoId);
        }

        if (!url) {
            this.showToast('Error', 'Video content missing or expired', 'error');
            return;
        }

        // Search for full video object
        let videoObj = this.videos.find(v => v.id == videoId);

        if (videoObj) {
            // Normalize: Ensure 'url' property exists if 'videoUrl' is present
            if (!videoObj.url && videoObj.videoUrl) {
                videoObj.url = videoObj.videoUrl;
            }
            // Ensure the specific URL passed is the one used (if it was loaded from DB)
            if (url && videoObj.url !== url) {
                videoObj.url = url;
            }
        } else {
            videoObj = {
                id: videoId || Date.now(),
                title: 'Untitled Video',
                url: url,
                author: 'You',
                date: new Date().toLocaleDateString(),
                views: 0
            };
        }

        this.state.currentVideo = videoObj;
        this.state.activeView = 'video-detail';
        this.render();
    }

    deleteVideo(id) {
        // Show custom delete modal
        document.getElementById('delete-title').textContent = 'Delete Video?';
        document.getElementById('delete-message').textContent = 'Are you sure you want to delete this video? This action cannot be undone.';
        this.deleteModal.classList.add('active');

        // Clear previous handler and set new one
        this.confirmDeleteBtn.onclick = () => {
            // Remove from local state
            this.videos = this.videos.filter(v => v.id !== id);
            localStorage.setItem('loom_videos', JSON.stringify(this.videos));

            // Remove from IndexedDB
            this.deleteVideoFromDB(id);

            this.deleteModal.classList.remove('active');
            this.render();
            this.showToast('Success', 'Video deleted', 'success');
        };
    }

    async deleteVideoFromDB(id) {
        if (!this.db) await this.initDB();
        const tx = this.db.transaction('videos', 'readwrite');
        tx.objectStore('videos').delete(Number(id));
    }

    // Bulk Operations
    toggleVideoSelection(videoId, event) {
        event.stopPropagation();
        const index = this.state.selectedVideos.indexOf(videoId);

        if (index > -1) {
            this.state.selectedVideos.splice(index, 1);
        } else {
            this.state.selectedVideos.push(videoId);
        }

        this.updateBulkActionBar();
        this.render();
    }

    updateBulkActionBar() {
        const count = this.state.selectedVideos.length;

        if (count > 0) {
            this.bulkActionBar.classList.remove('hidden');
            this.bulkCount.textContent = count;
        } else {
            this.bulkActionBar.classList.add('hidden');
        }
    }

    clearSelection() {
        this.state.selectedVideos = [];
        this.updateBulkActionBar();
        this.render();
    }

    bulkDeleteVideos() {
        const count = this.state.selectedVideos.length;
        // Show custom delete modal
        document.getElementById('delete-title').textContent = `Delete ${count} Video${count > 1 ? 's' : ''}?`;
        document.getElementById('delete-message').textContent = `Are you sure you want to delete ${count} video${count > 1 ? 's' : ''}? This action cannot be undone.`;
        this.deleteModal.classList.add('active');

        // Clear previous handler and set new one
        this.confirmDeleteBtn.onclick = () => {
            // Delete all selected videos
            const deletedCount = this.state.selectedVideos.length;
            this.state.selectedVideos.forEach(id => {
                this.videos = this.videos.filter(v => v.id !== id);
                this.deleteVideoFromDB(id);
            });

            localStorage.setItem('loom_videos', JSON.stringify(this.videos));
            this.deleteModal.classList.remove('active');
            this.clearSelection();
            this.showToast('Success', `${deletedCount} video(s) deleted`, 'success');
        };
    }

    openMoveModal() {
        this.moveModal.classList.add('active');
        this.renderMoveModal();
    }

    renderMoveModal() {
        if (this.state.folders.length === 0) {
            this.moveFolderList.innerHTML = `
                <div style="text-align:center;padding:20px;color:var(--text-secondary);">
                    <i class="ph ph-folder" style="font-size:32px;margin-bottom:12px;"></i>
                    <p>No folders available. Create a folder first.</p>
                </div>`;
            return;
        }

        this.moveFolderList.innerHTML = this.state.folders.map(folder => `
            <div class="move-folder-item" onclick="window.app.moveVideosToFolder(${folder.id})">
                <i class="ph ph-folder"></i>
                <span>${folder.name}</span>
            </div>
        `).join('');
    }

    moveVideosToFolder(folderId) {
        // Actually move videos to folder by updating their folderId property
        const movedCount = this.state.selectedVideos.length;

        this.state.selectedVideos.forEach(videoId => {
            const video = this.videos.find(v => v.id === videoId);
            if (video) {
                video.folderId = folderId;
            }
        });

        // Update folder video count
        const folder = this.state.folders.find(f => f.id === folderId);
        if (folder) {
            // Count videos in this folder
            folder.videoCount = this.videos.filter(v => v.folderId === folderId).length;
        }

        // Save changes
        localStorage.setItem('loom_videos', JSON.stringify(this.videos));
        this.saveFolders();

        this.clearSelection();
        this.moveModal.classList.remove('active');
        this.render();
        this.showToast('Success', `${movedCount} video(s) moved to folder`, 'success');
    }
    updateViewUI() {
        const viewTitles = {
            'for-you': 'For You',
            'library': 'My Library',
            'meetings': 'Meetings',
            'watch-later': 'Watch Later',
            'recent': 'Recent',
            'earn': 'Earn Credits',
            'settings': 'Settings'
        };

        this.viewTitle.textContent = viewTitles[this.state.activeView] || 'Loom Clone';

        // Hide filters if not in Library
        if (this.state.activeView !== 'library') {
            this.contentFilters.style.display = 'none';
        } else {
            this.contentFilters.style.display = 'flex';
        }
    }

    renderForYou() {
        const guidanceVideos = [
            {
                id: 'guide-1',
                title: 'Getting Started',
                author: 'Lauren from Loom',
                duration: '0:10',
                thumbnail: 'https://images.unsplash.com/photo-1611162617213-7d7a39e9b1d7?w=800&q=80',
                videoUrl: 'https://www.w3schools.com/html/mov_bbb.mp4'
            },
            {
                id: 'guide-2',
                title: 'Replacing a meeting with Loom',
                author: 'Lauren from Loom',
                duration: '0:12',
                thumbnail: 'https://images.unsplash.com/photo-1557804506-669a67965ba0?w=800&q=80',
                videoUrl: 'https://www.w3schools.com/html/movie.mp4'
            },
            {
                id: 'guide-3',
                title: 'Giving feedback with Loom',
                author: 'Allie from Loom',
                duration: '0:10',
                thumbnail: 'https://images.unsplash.com/photo-1531403009284-440f080d1e12?w=800&q=80',
                videoUrl: 'https://www.w3schools.com/html/mov_bbb.mp4'
            },
            {
                id: 'guide-4',
                title: 'Recording a presentation with Loom',
                author: 'Destinie from Loom',
                duration: '0:12',
                thumbnail: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=800&q=80',
                videoUrl: 'https://www.w3schools.com/html/movie.mp4'
            }
        ];

        // Enable full-width mode for For You page
        this.videoGrid.classList.add('full-width-mode');

        this.videoGrid.innerHTML = `
            <div class="for-you-grid">
                ${guidanceVideos.map(video => `
                    <div class="guidance-card" onclick="window.app.openVideoPlayer('${video.videoUrl}')">
                        <div class="guidance-thumbnail">
                            <img src="${video.thumbnail}" alt="${video.title}">
                            
                            <div class="share-btn" onclick="window.app.copyLink('${video.videoUrl}', event)">
                                <i class="ph ph-link"></i>
                            </div>

                            <div class="play-overlay">
                                <div class="play-icon-large"><i class="ph ph-play-fill"></i></div>
                            </div>
                            <div class="guidance-card-badge">
                                <i class="ph ph-clock"></i> ${video.duration}
                            </div>
                        </div>
                        <div class="guidance-info">
                            <h3>${video.title}</h3>
                            <div class="guidance-author">
                                <i class="ph ph-user-circle"></i>
                                ${video.author}
                            </div>
                        </div>
                    </div>
                `).join('')}
            </div>
        `;
    }

    handleAvatarChange(event, type) {
        const file = event.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = (e) => {
                const result = e.target.result;
                if (type === 'personal') {
                    if (this.settingsAvatarPreview) {
                        this.settingsAvatarPreview.style.backgroundImage = `url(${result})`;
                        this.settingsAvatarPreview.style.backgroundSize = 'cover';
                        this.settingsAvatarPreview.textContent = '';
                        // Store temporarily in state or DOM until save
                        this.settingsAvatarPreview.dataset.tempAvatar = result;
                    }
                } else if (type === 'workspace') {
                    if (this.settingsWorkspaceLogoPreview) {
                        this.settingsWorkspaceLogoPreview.innerHTML = `<img src="${result}" style="width:100%;height:100%;object-fit:cover;">`;
                        this.settingsWorkspaceLogoPreview.dataset.tempLogo = result;
                    }
                }
            };
            reader.readAsDataURL(file);
        }
    }

    savePersonalSettings() {
        const newUsername = this.settingsUsernameInput.value.trim();
        const newAvatar = this.settingsAvatarPreview.dataset.tempAvatar;

        if (newUsername) {
            this.state.profile.username = newUsername;
        }
        if (newAvatar) {
            this.state.profile.avatar = newAvatar;
        }

        localStorage.setItem('loom_profile', JSON.stringify(this.state.profile));
        this.render(); // Refreshes header avatar etc
        this.showToast('Success', 'Profile updated successfully!', 'success');
    }

    saveWorkspaceSettings() {
        const newWorkspaceName = this.settingsWorkspaceNameInput.value.trim();
        const newLogo = this.settingsWorkspaceLogoPreview.dataset.tempLogo;

        if (newWorkspaceName) {
            this.state.profile.workspaceName = newWorkspaceName;
        }

        if (newLogo) {
            this.state.profile.workspaceLogo = newLogo;
        }

        localStorage.setItem('loom_profile', JSON.stringify(this.state.profile));
        this.render();
        this.showToast('Success', 'Workspace settings saved!', 'success');
    }

    copyLink(url, event) {
        if (event) event.stopPropagation();

        const successMsg = () => this.showToast('Link Copied', 'Share this video with your teammates!', 'success');
        const failMsg = (e) => {
            console.error('Copy failed:', e);
            this.showToast('Error', 'Failed to copy link', 'error');
        };

        // 1. Try modern API
        if (navigator.clipboard && window.isSecureContext) {
            navigator.clipboard.writeText(url).then(successMsg).catch(() => {
                // If modern API fails (e.g. permission), try fallback
                this.fallbackCopy(url, successMsg, failMsg);
            });
        } else {
            // 2. Fallback for older browsers or non-secure context
            this.fallbackCopy(url, successMsg, failMsg);
        }
    }

    fallbackCopy(text, onSuccess, onFail) {
        try {
            const textArea = document.createElement("textarea");
            textArea.value = text;

            // Avoid scrolling to bottom
            textArea.style.top = "0";
            textArea.style.left = "0";
            textArea.style.position = "fixed";
            textArea.style.opacity = "0"; // Invisible but present

            document.body.appendChild(textArea);
            textArea.focus();
            textArea.select();

            const successful = document.execCommand('copy');
            document.body.removeChild(textArea);

            if (successful) onSuccess();
            else onFail('execCommand failed');
        } catch (err) {
            onFail(err);
        }
    }

    togglePlay() {
        if (this.videoPlayer.paused) {
            this.videoPlayer.play();
            this.updatePlayPauseIcon(true);
        } else {
            this.videoPlayer.pause();
            this.updatePlayPauseIcon(false);
        }
    }

    updatePlayPauseIcon(isPlaying) {
        const icon = this.playPauseBtn.querySelector('i');
        icon.className = isPlaying ? 'ph ph-pause' : 'ph ph-play';
    }

    updateVideoProgress() {
        const current = this.videoPlayer.currentTime;
        const duration = this.videoPlayer.duration || 0;

        // Update bar
        const percent = (current / duration) * 100;
        this.videoProgress.style.width = percent + '%';

        // Update Text
        this.videoTimeDisplay.textContent = `${this.formatTime(current)} / ${this.formatTime(duration)}`;
    }

    formatTime(seconds) {
        if (!seconds || isNaN(seconds)) return "0:00";
        const m = Math.floor(seconds / 60);
        const s = Math.floor(seconds % 60);
        return `${m}:${s < 10 ? '0' : ''}${s}`;
    }

    renderSpaces() {
        if (!this.spacesList) return;

        if (this.spaces.length === 0) {
            this.spacesList.innerHTML = `
                <a href="#" class="nav-item">
                    <i class="ph ph-planet"></i>
                    <span>View all spaces</span>
                </a>
            `;
            return;
        }

        const spacesHTML = this.spaces.map(space => `
            <div class="nav-item-wrapper" style="position: relative; margin-bottom: 2px;">
                <a href="#" class="nav-item ${this.state.activeView === 'space' && this.state.activeSpaceId === space.id ? 'active' : ''}" data-space-id="${space.id}">
                    <span class="space-avatar">${space.name.charAt(0).toUpperCase()}</span>
                    <span>${space.name}</span>
                </a>
                <button class="delete-space-btn" onclick="window.app.deleteSpace(${space.id}, event)" title="Delete Space">
                    <i class="ph ph-trash"></i>
                </button>
            </div>
        `).join('');

        this.spacesList.innerHTML = `
            <a href="#" class="nav-item">
                <i class="ph ph-planet"></i>
                <span>View all spaces</span>
            </a>
            ${spacesHTML}
        `;

        // Add Click Handlers for Spaces
        const spaceItems = this.spacesList.querySelectorAll('.nav-item[data-space-id]');
        spaceItems.forEach(item => {
            item.addEventListener('click', (e) => {
                e.preventDefault();
                const spaceId = Number(item.getAttribute('data-space-id'));
                this.state.activeView = 'space';
                this.state.activeSpaceId = spaceId;

                // Update active state in sidebar
                this.navItems.forEach(nav => nav.classList.remove('active'));
                spaceItems.forEach(si => si.classList.remove('active'));
                item.classList.add('active');

                this.render();
            });
        });
    }

    createSpace() {
        const name = this.spaceNameInput.value.trim();
        const members = this.spaceMembersInput.value.trim();
        const privacy = document.querySelector('input[name="space-privacy"]:checked').value;

        if (!name) {
            this.showToast('Error', 'Space name is required', 'error');
            return;
        }

        const newSpace = {
            id: Date.now(),
            name: name,
            members: members,
            privacy: privacy,
            videoIds: [] // Track videos added to this space
        };

        this.spaces.push(newSpace);
        localStorage.setItem('loom_spaces', JSON.stringify(this.spaces));

        // Reset Form
        this.spaceNameInput.value = '';
        this.spaceMembersInput.value = '';

        this.state.ui.spaceModalOpen = false;
        this.render();
        this.showToast('Success', 'Space created successfully!', 'success');
    }

    renderSpaceView() {
        if (!this.state.activeSpaceId) return;
        const space = this.spaces.find(s => s.id === this.state.activeSpaceId);
        if (!space) return;

        // Update Header Info
        this.spaceTitleLarge.textContent = space.name;
        this.spaceMemberCount.textContent = space.members ? `${space.members.split(',').length + 1} members` : '1 member';
        this.spaceAvatarSmall.textContent = space.name.charAt(0).toUpperCase();

        // Check if a folder is open within the space
        if (this.state.openFolderId) {
            this.renderSpaceFolderContents(this.state.openFolderId);
            return;
        }

        // Show Space Root
        this.spaceVideoGrid.parentElement.querySelector('.section-title')?.remove(); // Cleanup title if added dynamically
        document.getElementById('space-folders-section').classList.remove('hidden');

        // Filter Space Videos (References)
        const spaceVideos = this.videos.filter(v => space.videoIds && space.videoIds.includes(v.id));
        this.spaceVideoCountHeader.textContent = `${spaceVideos.length} videos`;

        // Render Videos
        if (spaceVideos.length === 0) {
            this.spaceVideoGrid.innerHTML = '';
            this.spaceEmptyState.classList.remove('hidden');
        } else {
            this.spaceEmptyState.classList.add('hidden');
            this.spaceVideoGrid.innerHTML = spaceVideos.map(video => this.createVideoCard(video)).join('');
        }

        // Render Space Folders
        const spaceFolders = this.state.folders.filter(f => f.spaceId === this.state.activeSpaceId);
        if (spaceFolders.length > 0) {
            document.getElementById('space-folders-section').classList.remove('hidden');
            this.renderSpaceFolders(spaceFolders);
        } else {
            document.getElementById('space-folders-section').classList.add('hidden');
        }
    }

    createSpaceFolder() {
        const newFolder = {
            id: Date.now(),
            name: 'Untitled Folder',
            videoCount: 0,
            spaceId: this.state.activeSpaceId
        };
        this.state.folders.push(newFolder);
        this.saveFolders();
        this.render();
        this.showToast('Success', 'Folder created in Space!', 'success');
    }

    deleteSpace(id, event) {
        if (event) event.stopPropagation();

        const space = this.spaces.find(s => s.id === id);
        if (!space) return;

        // Use the existing generic delete modal
        const deleteTitle = document.getElementById('delete-title');
        const deleteMessage = document.getElementById('delete-message');

        deleteTitle.textContent = `Delete Space?`;
        deleteMessage.textContent = `Are you sure you want to delete the space "${space.name}"? This action cannot be undone.`;

        this.deleteModal.classList.add('active');

        // Override confirm button
        this.confirmDeleteBtn.onclick = () => {
            this.spaces = this.spaces.filter(s => s.id !== id);
            localStorage.setItem('loom_spaces', JSON.stringify(this.spaces));

            if (this.state.activeSpaceId === id) {
                this.state.activeView = 'library';
                this.state.activeSpaceId = null;
            }

            this.deleteModal.classList.remove('active');
            this.render();
            this.showToast('Success', 'Space deleted', 'success');

            // Cleanup: reset default behavior or nullify
            this.confirmDeleteBtn.onclick = null;
        };
    }

    renderSpaceFolders(folders) {
        this.spaceFoldersGrid.innerHTML = folders.map(folder => {
            if (this.state.ui.renamingFolderId === folder.id) {
                return `
                <div class="folder-card" onclick="event.stopPropagation()">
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
            <div class="folder-card" onclick="window.app.openFolder(${folder.id})" style="cursor: pointer;">
                <i class="ph ph-folder folder-icon"></i>
                <div class="folder-info">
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
                    <div class="context-item delete" onclick="window.app.deleteFolder(${folder.id})">
                        <i class="ph ph-trash"></i> Delete
                    </div>
                </div>
            </div>`;
        }).join('');
    }

    renderSpaceFolderContents(folderId) {
        const folder = this.state.folders.find(f => f.id === folderId);
        if (!folder) {
            this.closeFolder();
            return;
        }

        const folderVideos = this.videos.filter(v => v.folderId === folderId);

        // Hide folders section
        document.getElementById('space-folders-section').classList.add('hidden');
        this.spaceEmptyState.classList.add('hidden');

        const headerHTML = `
            <div class="folder-header-bar" style="grid-column: 1 / -1; margin-bottom: 24px;">
                <div class="breadcrumb" style="display:flex;align-items:center;gap:8px;font-size:0.95rem;color:var(--text-secondary);margin-bottom:8px;">
                     <span onclick="window.app.closeFolder()" style="cursor:pointer;display:flex;align-items:center;gap:4px;color:var(--text-secondary);">
                        <i class="ph ph-arrow-left"></i> Back
                    </span>
                    <span style="color:var(--border-color)">|</span>
                    <i class="ph ph-folder"></i>
                    <span style="font-weight:600;color:var(--text-main);">${folder.name}</span>
                </div>
                <h2 style="font-size:1.5rem;font-weight:700;color:var(--text-main);margin:0;">
                    ${folder.name}
                </h2>
                <p style="margin:8px 0 0 0;color:var(--text-secondary);">${folderVideos.length} video(s)</p>
            </div>
        `;

        if (folderVideos.length === 0) {
            this.spaceVideoGrid.innerHTML = headerHTML + `
                <div class="empty-state" style="grid-column: 1 / -1;">
                    <div class="empty-icon"><i class="ph ph-video-camera"></i></div>
                    <h2>No videos in this folder</h2>
                    <p>Move videos here to organize.</p>
                </div>`;
            return;
        }

        const videosHTML = folderVideos.map(video => this.createVideoCard(video)).join('');
        this.spaceVideoGrid.innerHTML = headerHTML + videosHTML;
    }

    openAddVideoModal() {
        this.state.ui.addVideoModalOpen = true;
        this.state.selectedSpaceVideos = []; // Reset selection

        // Filter out videos already in space
        const space = this.spaces.find(s => s.id === this.state.activeSpaceId);
        const availableVideos = this.videos.filter(v => !space.videoIds || !space.videoIds.includes(v.id));

        if (availableVideos.length === 0) {
            this.spaceVideoSelectionList.innerHTML = `<div style="padding:20px;text-align:center;color:var(--text-secondary)">No videos available to add.</div>`;
        } else {
            this.spaceVideoSelectionList.innerHTML = availableVideos.map(video => `
                <label class="video-select-item">
                    <input type="checkbox" value="${video.id}">
                    <img src="${video.thumbnail || 'https://via.placeholder.com/60x36'}" class="video-select-thumb">
                    <div class="video-select-info">
                        <span class="video-select-title">${video.title}</span>
                        <span class="video-select-date">${video.date}</span>
                    </div>
                </label>
            `).join('');

            // Bind checkbox events
            this.spaceVideoSelectionList.querySelectorAll('input[type="checkbox"]').forEach(cb => {
                cb.addEventListener('change', (e) => {
                    const vid = Number(e.target.value);
                    if (e.target.checked) {
                        this.state.selectedSpaceVideos.push(vid);
                    } else {
                        this.state.selectedSpaceVideos = this.state.selectedSpaceVideos.filter(id => id !== vid);
                    }
                });
            });
        }

        this.render();
    }

    addVideosToSpace() {
        if (this.state.selectedSpaceVideos.length === 0) {
            this.state.ui.addVideoModalOpen = false;
            this.render();
            return;
        }

        const space = this.spaces.find(s => s.id === this.state.activeSpaceId);
        if (space) {
            if (!space.videoIds) space.videoIds = [];
            space.videoIds.push(...this.state.selectedSpaceVideos);

            localStorage.setItem('loom_spaces', JSON.stringify(this.spaces));
            this.showToast('Success', `${this.state.selectedSpaceVideos.length} videos added to space`, 'success');
        }

        this.state.ui.addVideoModalOpen = false;
        this.render();
    }

    renderAvatars() {
        const getInitials = (name) => {
            if (!name) return '??';
            return name.split(' ').map(n => n[0]).join('').toUpperCase().substring(0, 2);
        };

        const avatarElements = [this.headerAvatar, this.largeAvatar, this.modalAvatar, this.sidebarAvatar];
        const initials = getInitials(this.state.profile.username);

        avatarElements.forEach(el => {
            if (!el) return;
            if (this.state.profile.avatar) {
                el.innerHTML = `<img src="${this.state.profile.avatar}" alt="Avatar">`;
            } else {
                el.innerHTML = initials;
            }
        });
    }

    renderNotifications() {
        const filtered = this.notifications.filter(n => n.tab === this.state.activeNotifTab);

        this.tabBtns.forEach(btn => {
            if (btn.getAttribute('data-tab') === this.state.activeNotifTab) {
                btn.classList.add('active');
            } else {
                btn.classList.remove('active');
            }
        });

        if (filtered.length === 0) {
            this.notifList.innerHTML = `<div class="empty-state-mini">
                <p>No new activity in ${this.state.activeNotifTab}</p>
            </div>`;
            return;
        }

        this.notifList.innerHTML = filtered.map(notif => `
            <div class="notification-item ${notif.unread ? 'unread' : ''}" data-id="${notif.id}">
                ${notif.unread ? '<div class="notif-dot"></div>' : ''}
                <div class="notif-content">
                    <div class="notif-title">${notif.title}</div>
                    <div class="notif-meta">
                        ${notif.avatar
                ? `<img src="${notif.avatar}" class="notif-avatar">`
                : `<div class="avatar-circle" style="width:24px; height:24px; font-size:0.6rem;">${notif.user[0]}</div>`
            }
                        <div class="notif-details">
                            <span class="notif-user">${notif.user}</span> • ${notif.time}
                        </div>
                    </div>
                </div>
            </div>
        `).join('');

        this.notifList.querySelectorAll('.notification-item').forEach(item => {
            item.addEventListener('click', () => {
                const id = parseInt(item.getAttribute('data-id'));
                const index = this.notifications.findIndex(n => n.id === id);
                if (index !== -1) {
                    this.notifications[index].unread = false;
                    this.saveNotifications();
                    this.render();
                }
            });
        });
    }

    renderLibrary() {
        // Check if a folder is open
        if (this.state.openFolderId) {
            this.renderFolderContents(this.state.openFolderId);
            return;
        }

        const libraryFolders = this.state.folders.filter(f => !f.spaceId);

        // Toggle folders view
        if (libraryFolders.length > 0) {
            this.foldersSection.classList.remove('hidden');
            this.foldersGrid.innerHTML = libraryFolders.map(folder => {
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
                <div class="folder-card" onclick="window.app.openFolder(${folder.id})" style="cursor: pointer;">
                    <i class="ph ph-folder folder-icon"></i>
                    <div class="folder-info">
                        <div class="folder-name">${folder.name}</div>
                        <div class="folder-count">${folder.videoCount || 0} videos</div>
                    </div>
                    <button class="folder-options-btn" onclick="event.stopPropagation(); window.app.toggleFolderMenu('${folder.id}', event)">
                        <i class="ph ph-dots-three-vertical"></i>
                    </button>
                    <div class="context-menu" id="folder-menu-${folder.id}">
                        <div class="context-item" onclick="event.stopPropagation(); window.app.renameFolder(${folder.id})">
                            <i class="ph ph-pencil-simple"></i> Rename
                        </div>
                        <div class="context-item" onclick="event.stopPropagation(); window.app.duplicateFolder(${folder.id})">
                            <i class="ph ph-copy"></i> Duplicate
                        </div>
                        <div class="context-item delete" onclick="event.stopPropagation(); window.app.deleteFolder(${folder.id})">
                            <i class="ph ph-trash"></i> Delete
                        </div>
                    </div>
                </div>`;
            }).join('');
        } else {
            this.foldersSection.classList.add('hidden');
        }

        // Render only videos that are NOT in any folder
        this.renderLibraryVideos();
    }

    renderFolderContents(folderId) {
        const folder = this.state.folders.find(f => f.id === folderId);
        if (!folder) {
            this.closeFolder();
            return;
        }

        const folderVideos = this.videos.filter(v => v.folderId === folderId);
        const grid = document.getElementById('video-grid');

        // Hide folders section when viewing folder contents
        this.foldersSection.classList.add('hidden');

        // Show back button and folder title
        const headerHTML = `
            <div style="margin-bottom: 24px;">
                <button onclick="window.app.closeFolder()" style="background:none;border:none;cursor:pointer;display:flex;align-items:center;gap:8px;color:var(--primary);font-size:1rem;font-weight:600;margin-bottom:16px;">
                    <i class="ph ph-arrow-left"></i> Back to Library
                </button>
                <h2 style="margin:0;font-size:1.5rem;color:var(--text-main);">
                    <i class="ph ph-folder" style="margin-right:8px;"></i>${folder.name}
                </h2>
                <p style="margin:8px 0 0 0;color:var(--text-secondary);">${folderVideos.length} video(s)</p>
            </div>
        `;

        if (folderVideos.length === 0) {
            grid.innerHTML = headerHTML + `
                <div class="empty-state">
                    <div class="empty-icon"><i class="ph ph-video-camera"></i></div>
                    <h2>No videos in this folder</h2>
                    <p>Move videos here to organize your library.</p>
                </div>`;
            return;
        }

        const videosHTML = folderVideos.map(video => {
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

        grid.innerHTML = headerHTML + `<div class="video-grid" style="display:grid;grid-template-columns:repeat(auto-fill,minmax(280px,1fr));gap:24px;width:100%;">${videosHTML}</div>`;
    }

    renderFolders() {
        this.foldersGrid.innerHTML = this.state.folders.map(folder => {
            if (this.state.ui.renamingFolderId === folder.id) {
                return `
                <div class="folder-card" onclick="event.stopPropagation()">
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
            <div class="folder-card" onclick="window.app.openFolder(${folder.id})" style="cursor: pointer;">
                <i class="ph ph-folder folder-icon"></i>
                <div class="folder-info">
                    <div class="folder-name">${folder.name}</div>
                    <div class="folder-count">${folder.videoCount || 0} videos</div>
                </div>
                <button class="folder-options-btn" onclick="event.stopPropagation(); window.app.toggleFolderMenu('${folder.id}', event)">
                    <i class="ph ph-dots-three-vertical"></i>
                </button>
                <div class="context-menu" id="folder-menu-${folder.id}">
                    <div class="context-item" onclick="event.stopPropagation(); window.app.renameFolder(${folder.id})">
                        <i class="ph ph-pencil-simple"></i> Rename
                    </div>
                    <div class="context-item" onclick="event.stopPropagation(); window.app.duplicateFolder(${folder.id})">
                        <i class="ph ph-copy"></i> Duplicate
                    </div>
                    <div class="context-item delete" onclick="event.stopPropagation(); window.app.deleteFolder(${folder.id})">
                        <i class="ph ph-trash"></i> Delete
                    </div>
                </div>
            </div>`;
        }).join('');
    }

    openFolder(folderId) {
        // Set the open folder ID
        this.state.openFolderId = folderId;
        this.render();
    }

    closeFolder() {
        this.state.openFolderId = null;
        this.render();
    }

    toggleFolderMenu(id, event) {
        if (event) event.stopPropagation();
        const menu = document.getElementById(`folder-menu-${id}`);
        // Close others
        document.querySelectorAll('.context-menu').forEach(m => {
            if (m.id !== `folder-menu-${id}`) m.classList.remove('active');
        });
        menu.classList.toggle('active');
    }

    createVideoCard(video) {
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
                             <div class="context-menu-wrapper" style="position:relative;">
                                <button class="video-action-btn" onclick="event.stopPropagation(); window.app.toggleVideoMenu('${video.id}')">
                                    <i class="ph ph-dots-three"></i>
                                </button>
                                <div class="context-menu" id="video-menu-${video.id}" style="right:0; top: 100%;">
                                    <button class="context-item delete" style="width:100%;text-align:left;background:none;border:none;cursor:pointer;padding:8px 12px;display:flex;align-items:center;gap:8px;" onclick="event.stopPropagation(); window.app.deleteVideo(${video.id})">
                                        <i class="ph ph-trash"></i> Delete
                                    </button>
                                </div>
                            </div>
                            <button class="video-action-btn" onclick="window.app.copyLink('${video.videoUrl || ''}', event)">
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
        `;
    }

    toggleVideoSelection(id, event) {
        if (event) event.stopPropagation();
        const index = this.state.selectedVideos.indexOf(id);
        if (index === -1) {
            this.state.selectedVideos.push(id);
        } else {
            this.state.selectedVideos.splice(index, 1);
        }
        this.render();
        this.updateBulkActionBar();
    }

    updateBulkActionBar() {
        if (this.bulkActionBar) {
            if (this.state.selectedVideos.length > 0) {
                this.bulkActionBar.classList.remove('hidden');
                this.bulkActionBar.classList.add('active');
                if (this.bulkCount) this.bulkCount.textContent = `${this.state.selectedVideos.length} Selected`;
            } else {
                this.bulkActionBar.classList.add('hidden');
                this.bulkActionBar.classList.remove('active');
            }
        }
    }

    clearSelection() {
        this.state.selectedVideos = [];
        this.render();
        this.updateBulkActionBar();
    }

    renderLibraryVideos() {
        const grid = document.getElementById('video-grid');
        if (grid) grid.classList.remove('full-width-mode'); // Reset layout

        if (this.videos.length === 0) {
            grid.innerHTML = `
                <div class="empty-state">
                    <div class="empty-icon"><i class="ph ph-video-camera"></i></div>
                    <h2>No videos yet</h2>
                    <p>Record your first video to start communicating faster.</p>
                </div>`;
            return;
        }

        grid.innerHTML = this.videos.map(video => this.createVideoCard(video)).join('');
    }

    toggleVideoMenu(id) {
        const menu = document.getElementById(`video-menu-${id}`);
        document.querySelectorAll('.context-menu').forEach(m => {
            if (m.id !== `video-menu-${id}`) m.classList.remove('active');
        });
        menu.classList.toggle('active');
    }

    deleteVideo(id) {
        if (confirm('Delete this video?')) {
            this.videos = this.videos.filter(v => v.id !== id);
            localStorage.setItem('loom_videos', JSON.stringify(this.videos));
            this.render();
            this.showToast('Success', 'Video deleted', 'success');
        }
    }

    renderTeammates() {
        const listEl = document.getElementById('invited-list');
        if (!listEl) return;

        if (this.teammates.length === 0) {
            listEl.innerHTML = '<p class="empty-list-text">No one invited yet.</p>';
            return;
        }

        listEl.innerHTML = this.teammates.slice(-3).reverse().map(member => `
            <div class="invited-item">
                <div class="invited-info">
                    <span class="invited-email">${member.email}</span>
                    <span class="invited-role">${member.role}</span>
                </div>
                <span class="invited-status">${member.status}</span>
            </div>
        `).join('');
    }

    renderAvatars() {
        if (!this.state.profile.avatar) return;

        const avatarUrl = this.state.profile.avatar;

        // Helper to update an element
        const updateEl = (el, sizeVal) => {
            if (!el) return;
            // Ensure container has no background color interference
            el.style.backgroundColor = 'transparent';
            el.textContent = ''; // Clear initials first
            el.innerHTML = `<img src="${avatarUrl}" style="width:100%;height:100%;object-fit:cover;border-radius:50%;">`;
        };

        // 1. Sidebar Avatar
        updateEl(this.sidebarAvatar);

        // 2. Header Avatar (Top Right)
        updateEl(this.headerAvatar);

        // 3. Settings Preview
        updateEl(this.settingsAvatarPreview);

        // 4. Any other .avatar elements
        document.querySelectorAll('.avatar').forEach(av => {
            // Avoid overwriting if it has specific ID we already handled, but harmless to redo
            if (av.id !== 'sidebar-avatar' && av.id !== 'header-avatar') {
                updateEl(av);
            }
        });
    }

    /**
     * Helper to add a real notification from an event
     * @param {Object} data 
     */
    addRealNotification(data) {
        const newNotif = {
            id: Date.now(),
            unread: true,
            tab: data.tab || 'overview',
            title: data.title,
            user: data.user || 'Guest',
            avatar: data.avatar || null,
            time: 'Just now'
        };
        this.notifications.unshift(newNotif);
        this.saveNotifications();
        this.render();
    }

    renderVideoDetail() {
        const video = this.state.currentVideo;
        if (!video) return;

        // Populate Header
        if (this.detailVideoTitle) this.detailVideoTitle.textContent = video.title || 'Untitled Video';
        if (this.detailVideoAuthor) this.detailVideoAuthor.textContent = video.author || 'You';
        if (this.detailVideoDate) this.detailVideoDate.textContent = video.date || 'Just now';

        // Handle view count safely
        const views = video.views !== undefined ? video.views : 0;
        if (this.detailViewCount) this.detailViewCount.textContent = views;

        // Update Analytics Tab
        const analyticsCount = document.getElementById('analytics-view-count');
        if (analyticsCount) analyticsCount.textContent = views;

        // Player
        if (this.detailVideoPlayer) {
            // Only update src if it changed to avoid reloading
            const fullUrl = video.url.startsWith('http') || video.url.startsWith('blob:')
                ? video.url
                : window.location.origin + '/' + video.url;

            if (this.detailVideoPlayer.src !== fullUrl) {
                this.detailVideoPlayer.src = fullUrl;
                if (video.thumbnail) {
                    this.detailVideoPlayer.poster = video.thumbnail;
                }
                this.detailVideoPlayer.muted = true; // Auto-play usually requires mute
                this.detailVideoPlayer.autoplay = true;

                // Attempt play
                const playPromise = this.detailVideoPlayer.play();
                if (playPromise !== undefined) {
                    playPromise.catch(error => {
                        console.log('Auto-play prevented:', error);
                    });
                }
            }

            // Apply Trim Bounds Monitoring
            if (video.trimStart !== undefined && video.trimEnd !== undefined) {
                this.detailVideoPlayer.currentTime = video.trimStart;
            }

            // Ensure we remove old listeners
            if (this._trimCheckListener) this.detailVideoPlayer.removeEventListener('timeupdate', this._trimCheckListener);
            if (this._detailProgressListener) this.detailVideoPlayer.removeEventListener('timeupdate', this._detailProgressListener);
            if (this._videoClickListener) this.detailVideoPlayer.removeEventListener('click', this._videoClickListener);

            this._trimCheckListener = () => this.checkTrimBounds(video);
            this._detailProgressListener = () => this.updateDetailUI(video);
            this._videoClickListener = () => {
                if (this.detailVideoPlayer.paused) this.detailVideoPlayer.play();
                else this.detailVideoPlayer.pause();
            };

            this.detailVideoPlayer.addEventListener('timeupdate', this._trimCheckListener);
            this.detailVideoPlayer.addEventListener('timeupdate', this._detailProgressListener);
            this.detailVideoPlayer.addEventListener('click', this._videoClickListener);

            // Initial UI update
            setTimeout(() => this.updateDetailUI(video), 100);
        }
    }

    updateDetailUI(video) {
        if (!this.detailVideoPlayer) return;
        const current = this.detailVideoPlayer.currentTime;
        const start = video.trimStart || 0;
        const end = video.trimEnd || this.detailVideoPlayer.duration || 0;
        const duration = Math.max(0, end - start);
        const relativeCurrent = Math.max(0, current - start);

        // Update Bar
        if (this.detailProgressBar) {
            const pct = (duration > 0) ? (relativeCurrent / duration) * 100 : 0;
            this.detailProgressBar.style.width = `${Math.min(100, Math.max(0, pct))}%`;
        }

        // Update Time Text
        if (this.detailTimeDisplay) {
            this.detailTimeDisplay.textContent = `${this.formatTime(relativeCurrent)} / ${this.formatTime(duration)}`;
        }

        // Update Play Btn Icon if needed (sync state)
        if (this.detailPlayBtn) {
            const icon = this.detailVideoPlayer.paused ? '<i class="ph ph-play-fill"></i>' : '<i class="ph ph-pause-fill"></i>';
            if (this.detailPlayBtn.innerHTML !== icon) this.detailPlayBtn.innerHTML = icon;
        }
    }

    checkTrimBounds(video) {
        if (!this.detailVideoPlayer) return;
        const v = this.detailVideoPlayer;

        let start = video.trimStart || 0;
        let end = video.trimEnd || v.duration;

        // Tolerance for floating point
        if (v.currentTime < start - 0.5) {
            v.currentTime = start;
        }
        if (v.currentTime >= end - 0.1) { // Stop slightly before to simulate end
            v.pause();
            v.currentTime = start; // Loop back or stop
            if (this.detailPlayBtn) this.detailPlayBtn.innerHTML = '<i class="ph ph-play-fill"></i>';
        }
    }

    initTrimUI() {
        if (!this.state.currentVideo || !this.detailVideoPlayer) return;

        // Hide standard controls to prevent overlap
        if (this.detailControls) this.detailControls.style.display = 'none';

        const video = this.state.currentVideo;
        const duration = this.detailVideoPlayer.duration || 10; // avoid div/0

        this.trimState = {
            dragging: null,
            start: video.trimStart || 0,
            end: video.trimEnd || duration,
            duration: duration
        };

        const track = document.getElementById('trim-track');
        const handleStart = document.getElementById('trim-handle-start');
        const handleEnd = document.getElementById('trim-handle-end');

        if (!track || !handleStart || !handleEnd) return;

        // Initial positions percentages
        const updateUI = () => {
            const startPct = (this.trimState.start / this.trimState.duration) * 100;
            const endPct = ((this.trimState.duration - this.trimState.end) / this.trimState.duration) * 100;

            handleStart.style.left = `${Math.min(startPct, 99)}%`;
            handleEnd.style.right = `${Math.min(endPct, 99)}%`;

            const fill = document.getElementById('trim-fill');
            if (fill) {
                fill.style.left = `${startPct}%`;
                fill.style.right = `${endPct}%`;
            }

            const timeDisplay = document.getElementById('trim-time-display');
            if (timeDisplay) {
                timeDisplay.textContent = `${this.formatTime(this.trimState.start)} - ${this.formatTime(this.trimState.end)}`;
            }
        };

        updateUI();

        // Mouse Events
        const onMouseMove = (e) => {
            if (!this.trimState.dragging) return;

            const rect = track.getBoundingClientRect();
            const x = e.clientX - rect.left;
            let pct = x / rect.width;
            pct = Math.max(0, Math.min(1, pct));

            const time = pct * this.trimState.duration;

            if (this.trimState.dragging === 'start') {
                if (time < this.trimState.end - 1) { // Min 1 sec duration
                    this.trimState.start = time;
                }
            } else {
                if (time > this.trimState.start + 1) {
                    this.trimState.end = time;
                }
            }

            // Preview
            this.detailVideoPlayer.currentTime = time;
            this.detailVideoPlayer.pause();

            updateUI();
        };

        const onMouseUp = () => {
            this.trimState.dragging = null;
            document.removeEventListener('mousemove', onMouseMove);
            document.removeEventListener('mouseup', onMouseUp);
        };

        const startDrag = (e, type) => {
            e.preventDefault();
            this.trimState.dragging = type;
            document.addEventListener('mousemove', onMouseMove);
            document.addEventListener('mouseup', onMouseUp);
        };

        handleStart.onmousedown = (e) => startDrag(e, 'start');
        handleEnd.onmousedown = (e) => startDrag(e, 'end');
    }

    saveTrim() {
        if (!this.state.currentVideo || !this.trimState) return;

        this.state.currentVideo.trimStart = this.trimState.start;
        this.state.currentVideo.trimEnd = this.trimState.end;

        // Update display duration for lists/grid
        const newDuration = Math.max(0, this.trimState.end - this.trimState.start);
        this.state.currentVideo.duration = this.formatTime(newDuration);

        // Save to DB
        this.saveVideoToDB(this.state.currentVideo);

        this.showToast('Success', 'Trim saved successfully!', 'success');
        document.getElementById('trim-ui-overlay').style.display = 'none';

        // Restore standard controls
        if (this.detailControls) this.detailControls.style.display = 'flex';

        // Force refresh of playback bounds
        this.renderVideoDetail();
    }

    logActivity(type, content, author = 'You') {
        const logContainer = document.getElementById('activity-log');
        if (!logContainer) return;

        // clear empty state if present
        const emptyState = logContainer.querySelector('.empty-tab-state');
        if (emptyState) emptyState.style.display = 'none';

        const item = document.createElement('div');
        item.style.padding = '12px 0';
        item.style.borderBottom = '1px solid var(--border-color)';
        item.style.display = 'flex';
        item.style.gap = '12px';
        item.style.fontSize = '0.9rem';

        // simple avatar
        const avatar = document.createElement('div');
        avatar.textContent = author.charAt(0).toUpperCase();
        avatar.style.width = '32px';
        avatar.style.height = '32px';
        avatar.style.borderRadius = '50%';
        avatar.style.backgroundColor = '#e8f0fe';
        avatar.style.color = 'var(--primary)';
        avatar.style.display = 'flex';
        avatar.style.alignItems = 'center';
        avatar.style.justifyContent = 'center';
        avatar.style.fontWeight = '600';
        avatar.style.flexShrink = '0';

        const textCol = document.createElement('div');

        const header = document.createElement('div');
        header.style.fontWeight = '600';
        header.style.marginBottom = '4px';
        header.textContent = author;

        const body = document.createElement('div');
        body.style.color = 'var(--text-secondary)';

        if (type === 'reaction') {
            body.innerHTML = `Reacted with <span style="font-size:1.2rem">${content}</span>`;
        } else {
            body.textContent = content;
        }

        textCol.appendChild(header);
        textCol.appendChild(body);
        item.appendChild(avatar);
        item.appendChild(textCol);

        logContainer.prepend(item);
    }
}

// Initialize the app
document.addEventListener('DOMContentLoaded', () => {
    window.app = new LoomApp();
});


