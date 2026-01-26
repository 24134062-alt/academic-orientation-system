// AcadPath API Client
// Kết nối Frontend với Backend API

let API_BASE = 'http://localhost:8000/api';
window.API_BASE = API_BASE;

// ========================================
// API CLIENT
// ========================================

const api = {
    // Helper to get current user ID
    getUserId() {
        return localStorage.getItem('user_id') || sessionStorage.getItem('user_id');
    },

    // Generic fetch wrapper
    async fetch(endpoint, options = {}) {
        try {
            const response = await fetch(`${API_BASE}${endpoint}`, {
                headers: {
                    'Content-Type': 'application/json',
                    ...options.headers
                },
                ...options
            });

            if (!response.ok) {
                throw new Error(`API Error: ${response.status}`);
            }

            return await response.json();
        } catch (error) {
            console.error('API Error:', error);
            throw error;
        }
    },

    // --- Users ---
    async getUser(userId) {
        return this.fetch(`/users/${userId}`);
    },

    async getUserStats(userId) {
        return this.fetch(`/users/${userId}/stats`);
    },

    async getDashboard(userId) {
        const id = userId || this.getUserId();
        return this.fetch(`/users/${id}/dashboard`);
    },

    // --- Goals ---
    async getGoals(userId) {
        const id = userId || this.getUserId();
        return this.fetch(`/users/${id}/goals`);
    },

    async getGoal(goalId) {
        return this.fetch(`/goals/${goalId}`);
    },

    async createGoal(goal) {
        return this.fetch('/goals', {
            method: 'POST',
            body: JSON.stringify(goal)
        });
    },

    async updateGoalProgress(goalId, progress) {
        return this.fetch(`/goals/${goalId}/progress?progress=${progress}`, {
            method: 'PUT'
        });
    },

    // --- Courses ---
    async getCourses(params = {}) {
        const query = new URLSearchParams(params).toString();
        return this.fetch(`/courses${query ? '?' + query : ''}`);
    },

    async getCourse(courseId) {
        return this.fetch(`/courses/${courseId}`);
    },

    async getFeaturedCourses() {
        return this.fetch('/courses/featured');
    },

    async getEnrolledCourses(userId, status = null) {
        const query = status ? `?status=${status}` : '';
        return this.fetch(`/users/${userId}/enrolled${query}`);
    },

    // --- Competitions ---
    async getCompetitions(category = null) {
        const query = category ? `?category=${category}` : '';
        return this.fetch(`/competitions${query}`);
    },

    async getUserCompetitions(userId) {
        return this.fetch(`/users/${userId}/competitions`);
    },

    // --- Mentors ---
    async getMentors(expertise = null) {
        const query = expertise ? `?expertise=${expertise}` : '';
        return this.fetch(`/mentors${query}`);
    },

    async getUserMentors(userId) {
        return this.fetch(`/users/${userId}/mentors`);
    },

    // --- Threads ---
    async getThreads(tag = null) {
        const query = tag ? `?tag=${tag}` : '';
        return this.fetch(`/threads${query}`);
    },

    async createThread(thread) {
        return this.fetch('/threads', {
            method: 'POST',
            body: JSON.stringify(thread)
        });
    },

    // --- Course Creator ---
    async getCourses(category) {
        let url = '/courses';
        if (category) url += `?category=${encodeURIComponent(category)}`;
        return this.fetch(url);
    },

    async createCourse(courseData) {
        return this.fetch('/courses', {
            method: 'POST',
            body: JSON.stringify(courseData)
        });
    },

    async enrollCourse(courseId) {
        const userId = this.getUserId() || 'user_1';
        return this.fetch(`/courses/${courseId}/enroll?user_id=${userId}`, {
            method: 'POST'
        });
    },

    async createPlatformCourse(courseData) {
        return this.fetch('/platform-courses', {
            method: 'POST',
            body: JSON.stringify(courseData)
        });
    },

    async getCourseFull(courseId) {
        return this.fetch(`/courses/${courseId}/full`);
    },

    async updateLessonProgress(enrollmentId, lessonId, completed = true) {
        return this.fetch(`/enrollments/${enrollmentId}/lessons/${lessonId}/progress`, {
            method: 'PUT',
            body: JSON.stringify({ completed })
        });
    },

    async getEnrolledCourses(userId) {
        const id = userId || this.getUserId();
        return this.fetch(`/users/${id}/enrolled-courses`);
    },

    // --- Recommendations ---
    async getRecommendedCompetitions() {
        return this.fetch('/recommendations/competitions');
    },

    async getRecommendedCourses() {
        return this.fetch('/recommendations/courses');
    },

    // --- Profile ---
    async updateProfile(profileData) {
        return this.fetch('/auth/update', {
            method: 'PUT',
            body: JSON.stringify(profileData)
        });
    }
};

// ========================================
// CONFIG
// ========================================

const ROOT = (
    window.location.hostname === 'localhost' ? 'http://localhost:8000' : window.location.origin
);
API_BASE = (window.ACADPATH_API_URL || (ROOT + '/api'));
window.API_ROOT = ROOT;
window.API_BASE = API_BASE;
window.api = api;

// ========================================
// UI HELPERS
// ========================================

const ui = {
    // Show loading state
    showLoading(element) {
        element.classList.add('loading');
        element.innerHTML = '<div class="loader"></div>';
    },

    // Hide loading
    hideLoading(element) {
        element.classList.remove('loading');
    },

    // Show error message
    showError(element, message) {
        element.innerHTML = `<div class="error-message">${message}</div>`;
    },

    // Render stat card
    renderStatCard(label, value) {
        return `
            <div class="stat-card">
                <div class="stat-label">${label}</div>
                <div class="stat-value">${value}</div>
            </div>
        `;
    },

    // Render course card
    renderCourseCard(course) {
        const priceDisplay = (course.price === 0 || course.price === 0.0) ? 'Free' : `$${course.price}`;
        const courseUrl = course.url || '#';
        // Use official thumbnail if available, otherwise fallback to placeholder
        const style = course.thumbnail ? `style="background-image: url('${course.thumbnail}'); background-size: cover; background-position: center;"` : '';

        return `
            <a href="${courseUrl}" target="_blank" class="course-card-link" style="text-decoration: none; color: inherit;">
                <div class="course-card" data-id="${course.id}">
                    <div class="course-thumbnail" ${style}>
                        ${!course.thumbnail ? `<div class="course-placeholder">${course.tags[0] || 'CR'}</div>` : ''}
                    </div>
                    <div class="course-body">
                        <span class="course-platform">${course.provider}</span>
                        <h3>${course.title}</h3>
                        <p class="course-instructor">${course.instructor || 'Various Experts'}</p>
                        <div class="course-meta">
                            <span>⏱ ${course.duration || 'Flexible'}</span>
                            <span>📊 ${course.level}</span>
                        </div>
                        <div class="course-footer">
                            <span class="course-price" style="color: var(--accent); font-weight: 600;">${priceDisplay}</span>
                            <button class="btn-enroll">View Course</button>
                        </div>
                    </div>
                </div>
            </a>
        `;
    },

    // Render goal card
    renderGoalCard(goal) {
        return `
            <div class="goal-card ${goal.is_primary ? 'primary' : ''}" data-id="${goal.id}">
                <div class="goal-card-header">
                    <span class="goal-icon">🎯</span>
                    <span class="priority-badge ${goal.priority}">${goal.priority}</span>
                </div>
                <h3>${goal.title}</h3>
                <p>${goal.description || ''}</p>
                <div class="goal-card-progress">
                    <div class="progress-bar">
                        <div class="progress-fill" style="width: ${goal.progress}%"></div>
                    </div>
                    <span>${goal.progress}%</span>
                </div>
            </div>
        `;
    },

    // Render thread
    renderThread(thread) {
        return `
            <div class="thread" data-id="${thread.id}">
                <div class="thread-main">
                    <div class="thread-avatar">${thread.author_name.charAt(0)}</div>
                    <div class="thread-content">
                        <div class="thread-header">
                            <span class="thread-author">${thread.author_name}</span>
                            <span class="thread-handle">${thread.author_handle}</span>
                        </div>
                        <div class="thread-body">
                            <p>${thread.content}</p>
                        </div>
                        <div class="thread-actions">
                            <button class="action-btn">💬 ${thread.replies_count}</button>
                            <button class="action-btn">🔄 ${thread.reposts}</button>
                            <button class="action-btn">❤️ ${thread.likes}</button>
                        </div>
                    </div>
                </div>
            </div>
        `;
    },

    // Render competition timeline item
    renderCompetitionItem(comp) {
        const date = new Date(comp.deadline);
        const day = date.getDate();
        const month = date.toLocaleString('default', { month: 'short' });

        return `
            <div class="comp-timeline-item" data-id="${comp.id}">
                <div class="timeline-date">
                    <span class="date-day">${day}</span>
                    <span class="date-month">${month}</span>
                </div>
                <div class="timeline-content">
                    <h3>${comp.title}</h3>
                    <p>${comp.description}</p>
                    <div class="comp-meta">
                        <span>🏆 ${comp.prize}</span>
                        <span>👥 ${comp.team_size}</span>
                        <span>📍 ${comp.category}</span>
                    </div>
                </div>
                <button class="btn-register">Register</button>
            </div>
        `;
    },

    // Render competition card (recommended)
    renderCompetitionCard(comp) {
        const matchScore = comp.match_score || 0;
        const isInternal = comp.course_type === 'platform' || comp.id.includes('internal');

        return `
            <div class="comp-card" data-id="${comp.id}">
                <div class="comp-banner-60" style="background: ${this.getBrandingGradient(comp.category)}">
                    <span class="comp-logo">${this.getCategoryIcon(comp.category)}</span>
                    ${isInternal ? '<span class="platform-badge">Internal</span>' : ''}
                    ${matchScore > 0 ? `<span class="match-badge" style="position: absolute; bottom: 12px; right:12px; background: rgba(0,0,0,0.3); color: white; border: 1px solid rgba(255,255,255,0.2);">${matchScore}% match</span>` : ''}
                </div>
                <div class="comp-info-40">
                    <h3>${comp.title}</h3>
                    <p>${comp.description}</p>
                    <div class="comp-card-meta">
                        <span>📅 ${new Date(comp.deadline).toLocaleDateString()}</span>
                        <span>🏆 ${comp.prize}</span>
                    </div>
                </div>
            </div>
        `;
    },

    getBrandingGradient(category) {
        const gradients = {
            'AI': 'linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%)',
            'Programming': 'linear-gradient(135deg, #0ea5e9 0%, #2563eb 100%)',
            'Startup': 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)',
            'Data Science': 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
            'Research': 'linear-gradient(135deg, #6366f1 0%, #4338ca 100%)'
        };
        return gradients[category] || 'linear-gradient(135deg, #1e1b4b 0%, #312e81 100%)';
    },

    getCategoryIcon(category) {
        const icons = {
            'AI': '🤖',
            'Programming': '💻',
            'Startup': '🚀',
            'Data Science': '📊',
            'Research': '🔬'
        };
        return icons[category] || '🏆';
    }
};

// ========================================
// PAGE LOADERS
// ========================================

const pages = {
    // Load dashboard data
    async loadDashboard() {
        try {
            const data = await api.getDashboard();
            console.log('Dashboard loaded:', data);

            // Update stats
            if (data.stats) {
                const gpaEl = document.getElementById('userGPA');
                const gpaBar = document.getElementById('gpaBar');
                if (gpaEl) {
                    gpaEl.textContent = data.stats.gpa.toFixed(2);
                    if (gpaBar) gpaBar.style.width = `${(data.stats.gpa / 4.0) * 100}%`;
                }

                const researchEl = document.getElementById('researchStats');
                const researchBar = document.getElementById('researchBar');
                if (researchEl) {
                    researchEl.textContent = `${data.stats.research}/5`;
                    if (researchBar) researchBar.style.width = `${(data.stats.research / 5) * 100}%`;
                }

                const compsEl = document.getElementById('compsStats');
                const compsBar = document.getElementById('compsBar');
                if (compsEl) {
                    compsEl.textContent = data.stats.competitions;
                    if (compsBar) compsBar.style.width = `${Math.min(data.stats.competitions * 20, 100)}%`;
                }

                const projectsEl = document.getElementById('projectsStats');
                const projectsBar = document.getElementById('projectsBar');
                if (projectsEl) {
                    projectsEl.textContent = data.stats.projects || 0;
                    if (projectsBar) projectsBar.style.width = `${Math.min((data.stats.projects || 0) * 25, 100)}%`;
                }
            }

            // Update Roadmap Tree (Simplified for now)
            const treeContainer = document.getElementById('dashboardTreeContainer');
            if (treeContainer && data.primary_goal) {
                treeContainer.innerHTML = `
                    <div class="tree-node main" data-id="goal">
                        <div class="node-content">
                            <span class="node-icon">🎯</span>
                            <span class="node-label">${data.primary_goal.title}</span>
                            <span class="node-progress">${data.primary_goal.progress}%</span>
                        </div>
                    </div>
                    <div style="text-align: center; margin-top: 20px; color: var(--text-muted); font-size: 14px;">
                        Navigate to Roadmap for full view
                    </div>
                `;
            }

            // Load Recommendations
            this.loadRecommendations();

            return data;
        } catch (error) {
            console.error('Failed to load dashboard:', error);
        }
    },

    // Load recommendations
    async loadRecommendations() {
        try {
            const courses = await api.getRecommendedCourses();
            const grid = document.getElementById('recommendationsGrid');
            if (grid) {
                if (courses && courses.length > 0) {
                    grid.innerHTML = courses.map(c => ui.renderCourseCard(c)).join('');
                } else {
                    grid.innerHTML = '<div style="grid-column: 1/-1; text-align: center; padding: 20px; color: var(--text-muted);">No recommendations yet. Start by setting your goals!</div>';
                }
            }
        } catch (error) {
            console.error('Failed to load recommendations:', error);
        }
    },

    // Load courses page
    async loadCourses() {
        try {
            const courses = await api.getCourses();
            console.log('Courses loaded:', courses);

            const grid = document.querySelector('.courses-grid');
            if (grid && courses.length > 0) {
                grid.innerHTML = courses.map(c => ui.renderCourseCard(c)).join('');
            }
            return courses;
        } catch (error) {
            console.error('Failed to load courses:', error);
        }
    },

    // Load goals page
    async loadGoals() {
        try {
            const goals = await api.getGoals('user_1');
            console.log('Goals loaded:', goals);
            return goals;
        } catch (error) {
            console.error('Failed to load goals:', error);
        }
    },

    // Load threads
    async loadThreads() {
        try {
            const threads = await api.getThreads();
            console.log('Threads loaded:', threads);
            return threads;
        } catch (error) {
            console.error('Failed to load threads:', error);
        }
    },

    // Load competitions page
    async loadCompetitions() {
        try {
            const comps = await api.getCompetitions();
            const recommendations = await api.getRecommendedCompetitions();
            console.log('Competitions loaded:', comps);
            console.log('Recommendations loaded:', recommendations);

            // Update Timeline
            const timeline = document.querySelector('.comp-timeline');
            if (timeline) {
                timeline.innerHTML = comps.map(c => ui.renderCompetitionItem(c)).join('');
            }

            // Update recommended section with personalized data
            const cards = document.querySelector('.comp-cards');
            if (cards && recommendations.length > 0) {
                cards.innerHTML = recommendations.slice(0, 3).map(c => ui.renderCompetitionCard(c)).join('');
            } else if (cards) {
                // Fallback to regular competitions
                cards.innerHTML = comps.slice(0, 3).map(c => ui.renderCompetitionCard(c)).join('');
            }

            return comps;
        } catch (error) {
            console.error('Failed to load competitions:', error);
        }
    }
};

// ========================================
// INIT
// ========================================

// Auto-detect and load page data
document.addEventListener('DOMContentLoaded', async () => {
    const path = window.location.pathname;

    // Check API connection
    try {
        const response = await fetch(`${API_BASE.replace('/api', '')}/`);
        if (response.ok) {
            console.log('✅ API Connected');
        }
    } catch (error) {
        console.warn('⚠️ API not available, using static data');
    }

    // Load page-specific data
    if (path.includes('index.html') || path.endsWith('/')) {
        pages.loadDashboard();
    } else if (path.includes('courses.html')) {
        pages.loadCourses();
    } else if (path.includes('goals.html')) {
        pages.loadGoals();
    } else if (path.includes('competitions.html')) {
        pages.loadCompetitions();
    } else if (path.includes('network.html')) {
        pages.loadThreads();
    }
});

// Export for use in other scripts
window.AcadPath = { api, ui, pages };
