/**
 * AcadPath Network & Social Features
 * Complete social networking functionality
 */

const NetworkApp = {
    currentUser: {
        id: 'user_1',
        name: 'John Doe',
        avatar: 'JD'
    },

    posts: [],
    connections: [],
    notifications: [],

    async init() {
        try {
            await this.loadNetworkData();
            this.setupEventListeners();
            this.renderAll();
        } catch (error) {
            console.error('Network init error:', error);
        }
    },

    async loadNetworkData() {
        try {
            // Load threads/posts
            const threads = await AcadPath.api.fetch('/threads');
            this.posts = threads || [];

            // Update stats
            document.getElementById('connectionsCount').textContent = '12';
            document.getElementById('pendingCount').textContent = '2';
            document.getElementById('groupsCount').textContent = '4';
            document.getElementById('messagesCount').textContent = '3';

            console.log('Network data loaded:', this.posts);
        } catch (error) {
            console.error('Failed to load network data:', error);
            this.posts = this.getMockPosts();
        }
    },

    setupEventListeners() {
        // Post button
        const postBtn = document.querySelector('.btn-post');
        if (postBtn) {
            postBtn.addEventListener('click', () => this.createPost());
        }

        // Tab switching
        const tabs = document.querySelectorAll('.filter-tabs .tab');
        tabs.forEach(tab => {
            tab.addEventListener('click', (e) => {
                tabs.forEach(t => t.classList.remove('active'));
                e.target.classList.add('active');
                this.handleTabSwitch(e.target.textContent.trim());
            });
        });

        // Notification bell
        const notifBtn = document.querySelector('.notification-btn');
        const notifDropdown = document.querySelector('.notification-dropdown');
        if (notifBtn && notifDropdown) {
            notifBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                notifDropdown.classList.toggle('show');
            });

            // Close on outside click
            document.addEventListener('click', () => {
                notifDropdown.classList.remove('show');
            });
        }

        // Search functionality
        const searchInput = document.querySelector('.search-box input');
        if (searchInput) {
            searchInput.addEventListener('input', (e) => {
                this.handleSearch(e.target.value);
            });
        }
    },

    handleTabSwitch(tabName) {
        const peopleGrid = document.getElementById('suggestedPeople');

        switch (tabName) {
            case 'Suggested':
                this.renderSuggestedPeople();
                break;
            case 'Connections':
                peopleGrid.innerHTML = `
                    <div style="grid-column: 1/-1; text-align: center; padding: 60px; color: var(--text-muted);">
                        <h3>Your Connections (12)</h3>
                        <p>Feature coming soon!</p>
                    </div>
                `;
                break;
            case 'Pending':
                peopleGrid.innerHTML = `
                    <div style="grid-column: 1/-1; text-align: center; padding: 60px; color: var(--text-muted);">
                        <h3>Pending Requests (2)</h3>
                        <p>Feature coming soon!</p>
                    </div>
                `;
                break;
            case 'Groups':
                this.renderGroups();
                break;
        }
    },

    handleSearch(query) {
        console.log('Searching for:', query);
        if (query.length < 2) {
            this.renderSuggestedPeople();
            return;
        }

        window.showNotification(`Searching for "${query}"...`, 'info');
    },

    createPost() {
        const textarea = document.querySelector('.post-composer textarea');
        const content = textarea.value.trim();

        if (!content) {
            window.showNotification('Please write something before posting!', 'error');
            return;
        }

        const newPost = {
            id: 'post_' + Date.now(),
            author_name: this.currentUser.name,
            author_avatar: this.currentUser.avatar,
            content: content,
            created_at: new Date().toISOString(),
            likes: 0,
            replies: [],
            reposts: 0
        };

        this.posts.unshift(newPost);
        this.renderPosts();
        textarea.value = '';

        window.showNotification('Post published successfully!', 'success');
    },

    renderAll() {
        this.renderSuggestedPeople();
        this.renderGroups();
        this.renderPosts();
        this.renderTrending();
        this.renderActiveMembers();
    },

    renderSuggestedPeople() {
        const grid = document.getElementById('suggestedPeople');
        const suggested = [
            {
                name: 'Alice Tran',
                role: 'AI Researcher',
                bio: 'Stanford CS PhD | Focus: NLP & Computer Vision',
                avatar: 'AT',
                mutualConnections: 5
            },
            {
                name: 'Bảo Nguyễn',
                role: 'Student',
                bio: 'IELTS 8.0 | VNU CS | Study Abroad Goal: CMU',
                avatar: 'BN',
                mutualConnections: 3
            },
            {
                name: 'Chen Li',
                role: 'Data Scientist',
                bio: 'ML Engineer @ Google | Kaggle Master',
                avatar: 'CL',
                mutualConnections: 7
            },
            {
                name: 'Đỗ Minh',
                role: 'Student',
                bio: 'Robotics enthusiast | ACM ICPC competitor',
                avatar: 'DM',
                mutualConnections: 2
            }
        ];

        grid.innerHTML = suggested.map(p => `
            <div class="person-card">
                <div class="person-avatar" style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);">${p.avatar}</div>
                <h3>${p.name}</h3>
                <p class="person-role">${p.role}</p>
                <p class="person-bio">${p.bio}</p>
                <div class="mutual-connections" style="font-size: 12px; color: var(--text-muted); margin: 8px 0;">
                    ${p.mutualConnections} mutual connections
                </div>
                <button class="btn-secondary w-full" onclick="NetworkApp.connect('${p.name}')">+ Connect</button>
            </div>
        `).join('');
    },

    renderGroups() {
        const grid = document.getElementById('studyGroups');
        const groups = [
            {
                name: 'IELTS 2025 Study Hub',
                members: 124,
                active: true,
                description: 'Daily practice & resources',
                icon: '📚'
            },
            {
                name: 'Machine Learning VNU',
                members: 89,
                active: true,
                description: 'Study group for ML course',
                icon: '🤖'
            },
            {
                name: 'Study Abroad Prep',
                members: 156,
                active: true,
                description: 'Application tips & mentorship',
                icon: '✈️'
            },
            {
                name: 'Research Paper Discussion',
                members: 67,
                active: false,
                description: 'Weekly paper readings',
                icon: '📄'
            }
        ];

        grid.innerHTML = groups.map(g => `
            <div class="group-card" style="position: relative;">
                ${g.active ? '<span style="position: absolute; top: 12px; right: 12px; width: 8px; height: 8px; background: #22c55e; border-radius: 50%; box-shadow: 0 0 0 2px var(--bg-secondary);"></span>' : ''}
                <div class="group-icon" style="font-size: 32px; margin-bottom: 12px;">${g.icon}</div>
                <h3 style="font-size: 15px; margin-bottom: 4px;">${g.name}</h3>
                <p style="font-size: 12px; color: var(--text-muted); margin-bottom: 8px;">${g.description}</p>
                <p style="font-size: 13px; color: var(--text-secondary); margin-bottom: 16px;">${g.members} members</p>
                <button class="btn-secondary" onclick="NetworkApp.joinGroup('${g.name}')">Join Group</button>
            </div>
        `).join('');
    },

    renderPosts() {
        const feed = document.getElementById('postsFeed');

        if (!this.posts || this.posts.length === 0) {
            const mockPosts = this.getMockPosts();
            this.posts = mockPosts;
        }

        feed.innerHTML = this.posts.map(post => `
            <div class="post-card">
                <div class="post-header">
                    <div class="post-avatar" style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);">
                        ${post.author_avatar || post.author_name[0]}
                    </div>
                    <div class="post-info">
                        <span class="post-author">${post.author_name || 'Anonymous'}</span>
                        <span class="post-time">${this.getTimeAgo(post.created_at)}</span>
                    </div>
                </div>
                <div class="post-content">
                    <p>${post.content}</p>
                </div>
                <div class="post-footer">
                    <button class="post-action" onclick="NetworkApp.likePost('${post.id}')">
                        ❤️ <span>${post.likes || 0}</span>
                    </button>
                    <button class="post-action" onclick="NetworkApp.commentPost('${post.id}')">
                        💬 <span>${post.replies ? post.replies.length : 0}</span>
                    </button>
                    <button class="post-action">
                        🔁 <span>${post.reposts || 0}</span>
                    </button>
                </div>
            </div>
        `).join('');
    },

    renderTrending() {
        const trending = document.getElementById('trendingTopics');
        const topics = [
            { tag: '#StudyAbroad2025', posts: 234 },
            { tag: '#MachineLearning', posts: 189 },
            { tag: '#IELTS', posts: 156 },
            { tag: '#Scholarships', posts: 142 },
            { tag: '#Research', posts: 98 }
        ];

        trending.innerHTML = topics.map((topic, idx) => `
            <div class="trending-item" style="padding: 12px; border-bottom: 1px solid var(--border-light); cursor: pointer; transition: background 0.2s;" onmouseover="this.style.background='var(--bg-hover)'" onmouseout="this.style.background=''">
                <div style="display: flex; align-items: center; gap: 8px; margin-bottom: 4px;">
                    <span style="color: var(--text-muted); font-size: 12px;">${idx + 1}</span>
                    <span style="color: var(--accent); font-weight: 600; font-size: 14px;">${topic.tag}</span>
                </div>
                <div style="font-size: 12px; color: var(--text-muted);">${topic.posts} posts</div>
            </div>
        `).join('');
    },

    renderActiveMembers() {
        const members = document.getElementById('activeMembers');
        const active = [
            { name: 'Alice Tran', posts: 24 },
            { name: 'Bảo Nguyễn', posts: 18 },
            { name: 'Chen Li', posts: 15 }
        ];

        members.innerHTML = active.map(m => `
            <div class="member-item" style="display: flex; align-items: center; gap: 10px; padding: 10px; border-bottom: 1px solid var(--border-light);">
                <div class="member-avatar" style="width: 32px; height: 32px; border-radius: 50%; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); display: flex; align-items: center; justify-content: center; color: white; font-size: 12px; font-weight: 600;">
                    ${m.name[0]}
                </div>
                <div style="flex: 1;">
                    <div style="font-size: 13px; font-weight: 500; color: var(--text-primary);">${m.name}</div>
                    <div style="font-size: 11px; color: var(--text-muted);">${m.posts} posts this week</div>
                </div>
            </div>
        `).join('');
    },

    // Helper functions
    getMockPosts() {
        return [
            {
                id: 'post_1',
                author_name: 'Alice Tran',
                author_avatar: 'AT',
                content: 'Just got accepted to Stanford CS PhD program! 🎉 Happy to share my journey and tips with anyone interested in grad school applications.',
                created_at: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
                likes: 45,
                replies: [{ id: 1 }, { id: 2 }],
                reposts: 8
            },
            {
                id: 'post_2',
                author_name: 'Bảo Nguyễn',
                author_avatar: 'BN',
                content: 'Looking for study partners for IELTS preparation. Target: 8.0+ in 3 months. Anyone interested?',
                created_at: new Date(Date.now() - 5 * 60 * 60 * 1000).toISOString(),
                likes: 12,
                replies: [{ id: 1 }, { id: 2 }, { id: 3 }],
                reposts: 2
            },
            {
                id: 'post_3',
                author_name: 'Chen Li',
                author_avatar: 'CL',
                content: 'Sharing my recent Kaggle competition experience. Ranked Top 5% using ensemble methods. Full writeup coming soon!',
                created_at: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
                likes: 67,
                replies: [{ id: 1 }],
                reposts: 15
            }
        ];
    },

    getTimeAgo(dateString) {
        const date = new Date(dateString);
        const now = new Date();
        const seconds = Math.floor((now - date) / 1000);

        if (seconds < 60) return 'Just now';
        if (seconds < 3600) return Math.floor(seconds / 60) + 'm ago';
        if (seconds < 86400) return Math.floor(seconds / 3600) + 'h ago';
        if (seconds < 604800) return Math.floor(seconds / 86400) + 'd ago';
        return date.toLocaleDateString();
    },

    // Action handlers
    connect(name) {
        window.showNotification(`Connection request sent to ${name}!`, 'success');
    },

    joinGroup(name) {
        window.showNotification(`You joined "${name}"!`, 'success');
    },

    likePost(postId) {
        const post = this.posts.find(p => p.id === postId);
        if (post) {
            post.likes = (post.likes || 0) + 1;
            this.renderPosts();
        }
    },

    commentPost(postId) {
        const comment = prompt('Write your comment:');
        if (comment) {
            window.showNotification('Comment posted!', 'success');
        }
    }
};

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    NetworkApp.init();
});

// Export for global use
window.NetworkApp = NetworkApp;
