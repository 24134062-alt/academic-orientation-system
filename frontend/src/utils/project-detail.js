/**
 * Project Detail Page - Comprehensive Management
 */

const ProjectDetail = {
    projectId: null,
    project: null,
    tasks: [],
    milestones: [],
    files: [],
    team: [],
    activity: [],

    async init() {
        // Get project ID from URL
        const params = new URLSearchParams(window.location.search);
        this.projectId = params.get('id');

        if (!this.projectId) {
            window.showNotification('No project specified', 'error');
            setTimeout(() => window.location.href = 'projects.html', 1500);
            return;
        }

        await this.loadProjectData();
        this.setupEventListeners();
        this.render();
    },

    async loadProjectData() {
        // Load from localStorage or API
        const projectsData = localStorage.getItem('acadpath_projects');
        const projects = projectsData ? JSON.parse(projectsData) : this.getMockProjects();

        this.project = projects.find(p => p.id === this.projectId);

        if (!this.project) {
            this.project = this.getMockProjects()[0]; // Fallback to first project
        }

        // Load related data
        this.tasks = this.getMockTasks();
        this.milestones = this.getMockMilestones();
        this.files = this.getMockFiles();
        this.team = this.getMockTeam();
        this.activity = this.getMockActivity();
    },

    setupEventListeners() {
        // Tab switching
        const tabs = document.querySelectorAll('.detail-tab');
        tabs.forEach(tab => {
            tab.addEventListener('click', (e) => {
                const tabName = e.target.dataset.tab;
                this.switchTab(tabName);
            });
        });

        // Action buttons
        document.getElementById('editProjectBtn').addEventListener('click', () => this.editProject());
        document.getElementById('shareProjectBtn').addEventListener('click', () => this.shareProject());
        document.getElementById('deleteProjectBtn').addEventListener('click', () => this.deleteProject());

        // Add buttons
        document.getElementById('addTaskBtn').addEventListener('click', () => this.addTask());
        document.getElementById('addMilestoneBtn').addEventListener('click', () => this.addMilestone());
        document.getElementById('uploadFileBtn').addEventListener('click', () => this.uploadFile());
        document.getElementById('addMemberBtn').addEventListener('click', () => this.addMember());
    },

    switchTab(tabName) {
        // Update tab buttons
        document.querySelectorAll('.detail-tab').forEach(t => t.classList.remove('active'));
        document.querySelector(`[data-tab="${tabName}"]`).classList.add('active');

        // Update panes
        document.querySelectorAll('.tab-pane').forEach(p => p.classList.remove('active'));
        document.getElementById(`${tabName}-pane`).classList.add('active');
    },

    render() {
        this.renderOverview();
        this.renderTasks();
        this.renderMilestones();
        this.renderTimeline();
        this.renderFiles();
        this.renderTeam();
        this.renderActivity();
    },

    renderOverview() {
        const container = document.getElementById('projectOverview');
        const completedTasks = this.tasks.filter(t => t.completed).length;
        const totalTasks = this.tasks.length;
        const daysActive = Math.floor((new Date() - new Date(this.project.created_at)) / (1000 * 60 * 60 * 24));

        container.innerHTML = `
            <div class="project-title-section">
                <div>
                    <h1>${this.project.title}</h1>
                    <div class="project-meta">
                        <span class="project-meta-item">
                            <span>${this.project.is_research ? '🔬' : '💻'}</span>
                            ${this.project.is_research ? 'Research' : 'Development'}
                        </span>
                        <span class="project-meta-item">
                            <span>📅</span>
                            Started ${new Date(this.project.created_at).toLocaleDateString()}
                        </span>
                        <span class="project-meta-item">
                            <span>⏱️</span>
                            ${daysActive} days active
                        </span>
                        <span class="project-meta-item">
                            <span>👤</span>
                            ${this.team.length} members
                        </span>
                    </div>
                </div>
                <div>
                    <span class="priority-badge ${this.project.status === 'completed' ? 'low' : 'medium'}" style="font-size: 14px; padding: 6px 16px;">
                        ${this.project.status === 'completed' ? '✓ Completed' : '⚡ Active'}
                    </span>
                </div>
            </div>
            
            <p class="project-description">
                ${this.project.description || 'No description provided.'}
            </p>
            
            <div style="margin-bottom: 20px;">
                <strong style="display: block; margin-bottom: 8px;">Technologies:</strong>
                <div style="display: flex; gap: 8px; flex-wrap: wrap;">
                    ${(this.project.technologies || []).map(tech => `
                        <span class="tag">${tech}</span>
                    `).join('')}
                </div>
            </div>
            
            <div class="project-stats-grid">
                <div class="stat-box">
                    <div class="stat-box-value">${this.project.progress}%</div>
                    <div class="stat-box-label">Progress</div>
                </div>
                <div class="stat-box">
                    <div class="stat-box-value">${completedTasks}/${totalTasks}</div>
                    <div class="stat-box-label">Tasks Done</div>
                </div>
                <div class="stat-box">
                    <div class="stat-box-value">${this.milestones.filter(m => m.completed).length}/${this.milestones.length}</div>
                    <div class="stat-box-label">Milestones</div>
                </div>
                <div class="stat-box">
                    <div class="stat-box-value">${this.files.length}</div>
                    <div class="stat-box-label">Files</div>
                </div>
            </div>
        `;
    },

    renderTasks() {
        const container = document.getElementById('tasksContainer');

        if (this.tasks.length === 0) {
            container.innerHTML = `
                <div style="text-align: center; padding: 60px; color: var(--text-muted);">
                    <div style="font-size: 48px; margin-bottom: 16px;">📋</div>
                    <h3>No tasks yet</h3>
                    <p>Break down your project into manageable tasks</p>
                </div>
            `;
            return;
        }

        container.innerHTML = `
            <div class="task-list">
                ${this.tasks.map(task => `
                    <div class="task-item ${task.completed ? 'completed' : ''}">
                        <div class="task-checkbox ${task.completed ? 'checked' : ''}" 
                             onclick="ProjectDetail.toggleTask('${task.id}')">
                        </div>
                        <div class="task-content">
                            <div class="task-title">${task.title}</div>
                            <div class="task-meta">
                                <span class="priority-badge ${task.priority}">${task.priority}</span>
                                ${task.assignee ? `<span>👤 ${task.assignee}</span>` : ''}
                                ${task.dueDate ? `<span>📅 ${new Date(task.dueDate).toLocaleDateString()}</span>` : ''}
                            </div>
                        </div>
                        <div class="task-actions">
                            <button class="task-action-btn" onclick="ProjectDetail.editTask('${task.id}')" title="Edit">✏️</button>
                            <button class="task-action-btn" onclick="ProjectDetail.deleteTask('${task.id}')" title="Delete">🗑️</button>
                        </div>
                    </div>
                `).join('')}
            </div>
        `;
    },

    renderMilestones() {
        const container = document.getElementById('milestonesContainer');

        if (this.milestones.length === 0) {
            container.innerHTML = `
                <div style="text-align: center; padding: 60px; color: var(--text-muted);">
                    <div style="font-size: 48px; margin-bottom: 16px;">🎯</div>
                    <h3>No milestones set</h3>
                    <p>Define key project milestones to track progress</p>
                </div>
            `;
            return;
        }

        container.innerHTML = `
            <div class="milestone-list">
                ${this.milestones.map(milestone => `
                    <div class="milestone-item">
                        <div class="milestone-header">
                            <div>
                                <div class="milestone-title">${milestone.title}</div>
                                <div class="milestone-date">
                                    ${milestone.completed ? '✓ Completed' : `Due: ${new Date(milestone.dueDate).toLocaleDateString()}`}
                                </div>
                            </div>
                            <span class="priority-badge ${milestone.completed ? 'low' : 'medium'}">
                                ${milestone.completed ? 'Done' : 'In Progress'}
                            </span>
                        </div>
                        <p style="color: var(--text-secondary); margin-bottom: 12px;">${milestone.description}</p>
                        <div class="milestone-progress">
                            <div class="milestone-progress-bar">
                                <div class="milestone-progress-fill" style="width: ${milestone.progress}%"></div>
                            </div>
                            <div class="milestone-tasks-count">${milestone.progress}% complete · ${milestone.tasksCompleted}/${milestone.tasksTotal} tasks done</div>
                        </div>
                    </div>
                `).join('')}
            </div>
        `;
    },

    renderTimeline() {
        const container = document.getElementById('timelineContainer');

        const events = [
            { date: this.project.created_at, icon: '🚀', title: 'Project Started', description: 'Project was created and initialized' },
            ...this.activity.slice(0, 5).map(a => ({
                date: a.timestamp,
                icon: a.icon,
                title: a.action,
                description: a.details
            }))
        ];

        container.innerHTML = `
            <div class="timeline">
                ${events.map(event => `
                    <div class="timeline-item">
                        <div class="timeline-marker">${event.icon}</div>
                        <div class="timeline-content">
                            <div class="timeline-date">${new Date(event.date).toLocaleString()}</div>
                            <div class="timeline-title">${event.title}</div>
                            <div class="timeline-description">${event.description}</div>
                        </div>
                    </div>
                `).join('')}
            </div>
        `;
    },

    renderFiles() {
        const container = document.getElementById('filesContainer');

        if (this.files.length === 0) {
            container.innerHTML = `
                <div style="text-align: center; padding: 60px; color: var(--text-muted);">
                    <div style="font-size: 48px; margin-bottom: 16px;">📁</div>
                    <h3>No files uploaded</h3>
                    <p>Upload project documentation, code, or resources</p>
                </div>
            `;
            return;
        }

        container.innerHTML = `
            <div class="files-grid">
                ${this.files.map(file => `
                    <div class="file-card" onclick="ProjectDetail.openFile('${file.id}')">
                        <div class="file-icon">${this.getFileIcon(file.type)}</div>
                        <div class="file-name">${file.name}</div>
                        <div class="file-size">${file.size}</div>
                    </div>
                `).join('')}
            </div>
        `;
    },

    renderTeam() {
        const container = document.getElementById('teamContainer');

        container.innerHTML = `
            <div class="team-grid">
                ${this.team.map(member => `
                    <div class="team-member-card">
                        <div class="member-avatar">${member.avatar}</div>
                        <div class="member-name">${member.name}</div>
                        <div class="member-role">${member.role}</div>
                        <div class="member-stats">
                            <div>
                                <div style="font-weight: 600; color: var(--text-primary);">${member.tasksCompleted}</div>
                                <div>Tasks Done</div>
                            </div>
                            <div>
                                <div style="font-weight: 600; color: var(--text-primary);">${member.contributions}</div>
                                <div>Contributions</div>
                            </div>
                        </div>
                    </div>
                `).join('')}
            </div>
        `;
    },

    renderActivity() {
        const container = document.getElementById('activityContainer');

        container.innerHTML = `
            <div class="activity-feed">
                ${this.activity.map(activity => `
                    <div class="activity-item">
                        <div class="activity-avatar">${activity.user[0]}</div>
                        <div class="activity-content">
                            <div class="activity-text">
                                <strong>${activity.user}</strong> ${activity.action}
                            </div>
                            <div class="activity-time">${this.getTimeAgo(activity.timestamp)}</div>
                        </div>
                    </div>
                `).join('')}
            </div>
        `;
    },

    // Action Handlers
    toggleTask(taskId) {
        const task = this.tasks.find(t => t.id === taskId);
        if (task) {
            task.completed = !task.completed;
            this.render();
            window.showNotification(`Task ${task.completed ? 'completed' : 'reopened'}!`, 'success');
        }
    },

    editTask(taskId) {
        window.showNotification('Edit task feature coming soon!', 'info');
    },

    deleteTask(taskId) {
        if (confirm('Delete this task?')) {
            this.tasks = this.tasks.filter(t => t.id !== taskId);
            this.renderTasks();
            window.showNotification('Task deleted', 'success');
        }
    },

    addTask() {
        const title = prompt('Task title:');
        if (!title) return;

        this.tasks.push({
            id: 'task_' + Date.now(),
            title: title,
            completed: false,
            priority: 'medium',
            assignee: 'John Doe',
            dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString()
        });

        this.renderTasks();
        this.renderOverview();
        window.showNotification('Task added!', 'success');
    },

    addMilestone() {
        const title = prompt('Milestone title:');
        if (!title) return;

        this.milestones.push({
            id: 'milestone_' + Date.now(),
            title: title,
            description: 'New milestone',
            progress: 0,
            tasksCompleted: 0,
            tasksTotal: 0,
            completed: false,
            dueDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString()
        });

        this.renderMilestones();
        window.showNotification('Milestone added!', 'success');
    },

    uploadFile() {
        window.showNotification('File upload feature coming soon!', 'info');
    },

    addMember() {
        window.showNotification('Add member feature coming soon!', 'info');
    },

    openFile(fileId) {
        window.showNotification('Opening file...', 'info');
    },

    editProject() {
        window.showNotification('Edit project feature coming soon!', 'info');
    },

    shareProject() {
        const url = window.location.href;
        navigator.clipboard.writeText(url);
        window.showNotification('Project link copied to clipboard!', 'success');
    },

    deleteProject() {
        if (confirm('Are you sure you want to delete this project? This action cannot be undone.')) {
            window.showNotification('Project deleted', 'success');
            setTimeout(() => window.location.href = 'projects.html', 1500);
        }
    },

    // Helper Methods
    getFileIcon(type) {
        const icons = {
            'pdf': '📄',
            'doc': '📝',
            'image': '🖼️',
            'code': '💻',
            'archive': '📦'
        };
        return icons[type] || '📄';
    },

    getTimeAgo(timestamp) {
        const seconds = Math.floor((new Date() - new Date(timestamp)) / 1000);
        if (seconds < 60) return 'Just now';
        if (seconds < 3600) return Math.floor(seconds / 60) + 'm ago';
        if (seconds < 86400) return Math.floor(seconds / 3600) + 'h ago';
        return Math.floor(seconds / 86400) + 'd ago';
    },

    // Mock Data
    getMockProjects() {
        return [
            {
                id: 'proj_1',
                title: 'Sorting Algorithm Visualizer',
                description: 'Interactive web application to visualize various sorting algorithms including Quick Sort, Merge Sort, Bubble Sort, and Heap Sort with real-time animations.',
                status: 'completed',
                progress: 100,
                technologies: ['JavaScript', 'HTML Canvas', 'CSS'],
                github_url: 'https://github.com/example/sorting-viz',
                is_research: false,
                created_at: '2024-09-15'
            }
        ];
    },

    getMockTasks() {
        return [
            {
                id: 'task_1',
                title: 'Setup project structure and dependencies',
                completed: true,
                priority: 'high',
                assignee: 'John Doe',
                dueDate: '2024-09-20'
            },
            {
                id: 'task_2',
                title: 'Implement Quick Sort algorithm',
                completed: true,
                priority: 'high',
                assignee: 'John Doe',
                dueDate: '2024-09-25'
            },
            {
                id: 'task_3',
                title: 'Create animation system',
                completed: true,
                priority: 'medium',
                assignee: 'Alice Chen',
                dueDate: '2024-10-01'
            },
            {
                id: 'task_4',
                title: 'Add user controls and customization',
                completed: false,
                priority: 'medium',
                assignee: 'Bob Wilson',
                dueDate: '2024-10-10'
            },
            {
                id: 'task_5',
                title: 'Write documentation and deploy',
                completed: false,
                priority: 'low',
                assignee: null,
                dueDate: '2024-10-15'
            }
        ];
    },

    getMockMilestones() {
        return [
            {
                id: 'milestone_1',
                title: 'MVP Release',
                description: 'Basic sorting algorithms with visualization',
                progress: 100,
                tasksCompleted: 5,
                tasksTotal: 5,
                completed: true,
                dueDate: '2024-10-01'
            },
            {
                id: 'milestone_2',
                title: 'Feature Complete',
                description: 'All algorithms implemented with controls',
                progress: 75,
                tasksCompleted: 3,
                tasksTotal: 4,
                completed: false,
                dueDate: '2024-10-15'
            },
            {
                id: 'milestone_3',
                title: 'Production Ready',
                description: 'Testing, documentation, and deployment',
                progress: 20,
                tasksCompleted: 1,
                tasksTotal: 5,
                completed: false,
                dueDate: '2024-10-30'
            }
        ];
    },

    getMockFiles() {
        return [
            { id: 'file_1', name: 'algorithm_notes.pdf', type: 'pdf', size: '2.4 MB' },
            { id: 'file_2', name: 'design_mockup.png', type: 'image', size: '1.8 MB' },
            { id: 'file_3', name: 'source_code.zip', type: 'archive', size: '5.2 MB' },
            { id: 'file_4', name: 'documentation.docx', type: 'doc', size: '890 KB' }
        ];
    },

    getMockTeam() {
        return [
            {
                id: 'member_1',
                name: 'John Doe',
                avatar: 'JD',
                role: 'Project Lead',
                tasksCompleted: 12,
                contributions: 45
            },
            {
                id: 'member_2',
                name: 'Alice Chen',
                avatar: 'AC',
                role: 'Developer',
                tasksCompleted: 8,
                contributions: 32
            },
            {
                id: 'member_3',
                name: 'Bob Wilson',
                avatar: 'BW',
                role: 'UI/UX Designer',
                tasksCompleted: 5,
                contributions: 18
            }
        ];
    },

    getMockActivity() {
        return [
            {
                user: 'John Doe',
                action: 'completed task "Implement Quick Sort"',
                icon: '✅',
                details: 'Quick Sort algorithm implemented with O(n log n) complexity',
                timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString()
            },
            {
                user: 'Alice Chen',
                action: 'uploaded file "design_mockup.png"',
                icon: '📤',
                details: 'New UI design mockup added to files',
                timestamp: new Date(Date.now() - 5 * 60 * 60 * 1000).toISOString()
            },
            {
                user: 'Bob Wilson',
                action: 'added milestone "Production Ready"',
                icon: '🎯',
                details: 'Final milestone added to track deployment',
                timestamp: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString()
            },
            {
                user: 'John Doe',
                action: 'updated project progress to 75%',
                icon: '📈',
                details: 'Project progress updated based on completed tasks',
                timestamp: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString()
            }
        ];
    }
};

// Initialize on page load
document.addEventListener('DOMContentLoaded', () => {
    ProjectDetail.init();
});

// Export for global use
window.ProjectDetail = ProjectDetail;
