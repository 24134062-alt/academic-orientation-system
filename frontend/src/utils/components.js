// Charts and Notifications Component
// AcadPath Frontend

// ========================================
// CHARTS
// ========================================

const charts = {
    // Create progress ring chart
    createProgressRing(container, progress, label) {
        const radius = 52;
        const circumference = 2 * Math.PI * radius;
        const offset = circumference - (progress / 100) * circumference;

        container.innerHTML = `
            <div class="progress-ring">
                <svg width="120" height="120">
                    <circle class="progress-ring-circle progress-ring-bg" 
                            cx="60" cy="60" r="${radius}"/>
                    <circle class="progress-ring-circle progress-ring-progress" 
                            cx="60" cy="60" r="${radius}"
                            stroke-dasharray="${circumference}"
                            stroke-dashoffset="${offset}"/>
                </svg>
                <div class="progress-ring-text">
                    <div class="progress-ring-value">${progress}%</div>
                    <div class="progress-ring-label">${label}</div>
                </div>
            </div>
        `;
    },

    // Create bar chart
    createBarChart(container, data) {
        const maxValue = Math.max(...data.map(d => d.value));

        container.innerHTML = `
            <div class="bar-chart">
                ${data.map(d => `
                    <div class="bar-item">
                        <div class="bar ${d.secondary ? 'secondary' : ''}" 
                             style="height: ${(d.value / maxValue) * 100}%"></div>
                        <span class="bar-label">${d.label}</span>
                    </div>
                `).join('')}
            </div>
        `;
    },

    // Create stats mini cards
    createStatsMini(container, stats) {
        container.innerHTML = `
            <div class="stats-mini">
                ${stats.map(s => `
                    <div class="stat-mini-card">
                        <div class="stat-mini-value">${s.value}</div>
                        <div class="stat-mini-label">${s.label}</div>
                        ${s.change ? `
                            <div class="stat-mini-change ${s.change > 0 ? 'positive' : 'negative'}">
                                ${s.change > 0 ? '↑' : '↓'} ${Math.abs(s.change)}%
                            </div>
                        ` : ''}
                    </div>
                `).join('')}
            </div>
        `;
    }
};

// ========================================
// NOTIFICATIONS
// ========================================

const notifications = {
    container: null,
    toastContainer: null,

    init() {
        // Create toast container if not exists
        if (!this.toastContainer) {
            this.toastContainer = document.createElement('div');
            this.toastContainer.className = 'toast-container';
            document.body.appendChild(this.toastContainer);
        }
    },

    // Show toast notification
    showToast(title, message, type = 'info', duration = 5000) {
        this.init();

        const icons = {
            success: '',
            error: '',
            warning: '',
            info: ''
        };

        const toast = document.createElement('div');
        toast.className = `toast ${type}`;
        toast.innerHTML = `
            <span class="toast-icon">${icons[type]}</span>
            <div class="toast-content">
                <div class="toast-title">${title}</div>
                <div class="toast-message">${message}</div>
            </div>
            <button class="toast-close" onclick="this.parentElement.remove()">×</button>
        `;

        this.toastContainer.appendChild(toast);

        // Auto remove after duration
        setTimeout(() => {
            toast.style.animation = 'fadeIn 0.3s ease reverse';
            setTimeout(() => toast.remove(), 300);
        }, duration);
    },

    // Show success toast
    success(title, message) {
        this.showToast(title, message, 'success');
    },

    // Show error toast
    error(title, message) {
        this.showToast(title, message, 'error');
    },

    // Show warning toast
    warning(title, message) {
        this.showToast(title, message, 'warning');
    },

    // Show info toast
    info(title, message) {
        this.showToast(title, message, 'info');
    },

    // Render notification dropdown
    renderDropdown(container, notificationList) {
        container.innerHTML = `
            <div class="notification-header">
                <h4>Notifications</h4>
                <button class="btn-text" onclick="notifications.markAllRead()">Mark all read</button>
            </div>
            ${notificationList.length === 0 ? `
                <div style="padding: 40px; text-align: center; color: var(--text-muted);">
                    No notifications
                </div>
            ` : notificationList.map(n => `
                <div class="notification-item ${n.is_read ? '' : 'unread'}" 
                     data-id="${n.id}" onclick="notifications.handleClick('${n.id}')">
                    <div class="notification-icon">${this.getIcon(n.type)}</div>
                    <div class="notification-content">
                        <div class="notification-title">${n.title}</div>
                        <div class="notification-message">${n.message}</div>
                        <div class="notification-time">${this.formatTime(n.created_at)}</div>
                    </div>
                </div>
            `).join('')}
        `;
    },

    getIcon(type) {
        const icons = {
            success: '',
            warning: '',
            deadline: '',
            info: '',
            default: ''
        };
        return icons[type] || icons.default;
    },

    formatTime(isoString) {
        const date = new Date(isoString);
        const now = new Date();
        const diff = now - date;

        if (diff < 60000) return 'Just now';
        if (diff < 3600000) return `${Math.floor(diff / 60000)}m ago`;
        if (diff < 86400000) return `${Math.floor(diff / 3600000)}h ago`;
        return date.toLocaleDateString();
    },

    async handleClick(notificationId) {
        // Mark as read
        try {
            await fetch(`${window.API_BASE || 'http://localhost:8000/api'}/notifications/${notificationId}/read`, {
                method: 'PUT'
            });
        } catch (error) {
            console.error('Failed to mark notification as read:', error);
        }
    },

    async markAllRead() {
        this.info('Marked all as read', 'All notifications have been marked as read');
    },

    // Load notifications from API
    async load() {
        try {
            const token = localStorage.getItem('access_token'); // Fix token name consistency
            if (!token) return [];

            const response = await fetch(`${window.API_BASE || 'http://localhost:8000/api'}/notifications`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });

            if (response.ok) {
                return await response.json();
            }
        } catch (error) {
            console.error('Failed to load notifications:', error);
        }
        return [];
    },

    // Update notification count badge
    updateBadge(count) {
        const badge = document.querySelector('.notification-count');
        if (badge) {
            if (count > 0) {
                badge.textContent = count > 9 ? '9+' : count;
                badge.style.display = 'flex';
            } else {
                badge.style.display = 'none';
            }
        }
    }
};

// ========================================
// DEADLINE REMINDERS
// ========================================

const reminders = {
    check() {
        // Check for upcoming deadlines
        const deadlines = []; // Will be fetched from API or user data

        const now = new Date();

        deadlines.forEach(d => {
            const daysLeft = Math.ceil((d.date - now) / (1000 * 60 * 60 * 24));

            if (daysLeft <= 3 && daysLeft > 0) {
                notifications.warning(
                    `⏰ Deadline in ${daysLeft} day${daysLeft > 1 ? 's' : ''}`,
                    d.title
                );
            } else if (daysLeft === 0) {
                notifications.error('⚠️ Due Today!', d.title);
            }
        });
    },

    // Schedule daily check
    schedule() {
        // Check immediately
        this.check();

        // Then check every hour
        setInterval(() => this.check(), 3600000);
    }
};

// ========================================
// INIT ON PAGE LOAD
// ========================================

document.addEventListener('DOMContentLoaded', () => {
    notifications.init();

    // Welcome message for new visitors
    if (!localStorage.getItem('acadpath_visited')) {
        setTimeout(() => {
            notifications.success(
                'Welcome to AcadPath!',
                'Explore our features to plan your academic journey'
            );
            localStorage.setItem('acadpath_visited', 'true');
        }, 1000);
    }

    // Start deadline reminders
    reminders.schedule();
});

// Export to global
window.AcadPath = window.AcadPath || {};
window.AcadPath.charts = charts;
window.AcadPath.notifications = notifications;
window.AcadPath.reminders = reminders;
