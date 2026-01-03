/**
 * AcadPath Projects Management
 * Complete project tracking and management system
 */

const ProjectsApp = {
    projects: [],
    currentFilter: 'All',

    async init() {
        try {
            await this.loadProjects();
            this.setupEventListeners();
            this.render();
        } catch (error) {
            console.error('Projects init error:', error);
        }
    },

    async loadProjects() {
        try {
            const projects = await AcadPath.api.fetch('/projects');
            this.projects = projects || this.getMockProjects();
            console.log('Projects loaded:', this.projects);
        } catch (error) {
            console.error('Failed to load projects:', error);
            this.projects = this.getMockProjects();
        }
    },

    setupEventListeners() {
        // Filter tabs
        const tabs = document.querySelectorAll('.filter-tabs .tab');
        tabs.forEach(tab => {
            tab.addEventListener('click', (e) => {
                tabs.forEach(t => t.classList.remove('active'));
                e.target.classList.add('active');
                this.currentFilter = e.target.textContent.trim();
                this.renderProjects();
            });
        });

        //Add new project card click
        const addNewCard = document.querySelector('.project-card.add-new');
        if (addNewCard) {
            addNewCard.addEventListener('click', () => this.openCreateModal());
        }
    },

    render() {
        this.renderStats();
        this.renderProjects();
        this.renderCoursesTree();
    },

    renderStats() {
        const total = this.projects.length;
        const inProgress = this.projects.filter(p => p.status === 'in-progress').length;
        const completed = this.projects.filter(p => p.status === 'completed').length;
        const linked = this.projects.filter(p => p.linked_goal_id).length;

        document.getElementById('totalProjectsCount').textContent = total;
        document.getElementById('inProgressProjectsCount').textContent = inProgress;
        document.getElementById('completedProjectsCount').textContent = completed;
        document.getElementById('linkedProjectsCount').textContent = linked;

        // Update progress bars
        const statBars = document.querySelectorAll('.stat-bar .stat-fill');
        if (statBars[0]) statBars[0].style.width = (total / 10 * 100) + '%';
        if (statBars[1]) statBars[1].style.width = (inProgress / total * 100) + '%';
        if (statBars[2]) statBars[2].style.width = (completed / total * 100) + '%';
        if (statBars[3]) statBars[3].style.width = (linked / total * 100) + '%';
    },

    renderProjects() {
        const grid = document.getElementById('projectsGrid');
        let filtered = this.projects;

        // Apply filter
        if (this.currentFilter === 'In Progress') {
            filtered = this.projects.filter(p => p.status === 'in-progress');
        } else if (this.currentFilter === 'Completed') {
            filtered = this.projects.filter(p => p.status === 'completed');
        }

        if (filtered.length === 0) {
            grid.innerHTML = `
                <div style="grid-column: 1/-1; text-align: center; padding: 60px; background: var(--bg-secondary); border-radius: var(--radius-lg); border: 2px dashed var(--border);">
                    <h3>No projects in "${this.currentFilter}"</h3>
                    <p style="color: var(--text-muted); margin-bottom: 24px;">Start documenting your technical projects to showcase your skills!</p>
                    <button class="btn-primary" onclick="ProjectsApp.openCreateModal()">+ Create Project</button>
                </div>
            `;
            return;
        }

        grid.innerHTML = filtered.map(p => `
            <div class="project-card" data-id="${p.id}" onclick="window.location.href='project-detail.html?id=${p.id}'">
                <div class="project-banner-60" style="background: ${this.getProjectGradient(p.status)}">
                    <span class="project-status ${p.status}"></span>
                    <span class="project-type">${p.is_research ? 'Research' : 'Development'}</span>
                </div>
                <div class="project-info-40">
                    <h3>${p.title}</h3>
                    <p class="project-desc">${p.description || 'No description provided'}</p>
                    <div class="project-tags" style="margin-top: 12px;">
                        ${(p.technologies || []).map(t => `<span class="tag">${t}</span>`).join('')}
                    </div>
                    <div class="project-progress" style="margin-top: 20px;">
                        <div class="progress-header">
                            <span>Completion</span>
                            <span>${p.progress}%</span>
                        </div>
                        <div class="progress-bar">
                            <div class="progress-fill ${p.status === 'completed' ? 'completed' : ''}" style="width: ${p.progress}%"></div>
                        </div>
                    </div>
                    ${p.github_url ? `
                        <div style="margin-top: 12px; padding-top: 12px; border-top: 1px solid var(--border-light);">
                            <a href="${p.github_url}" target="_blank" onclick="event.stopPropagation()" style="font-size: 12px; color: var(--accent); text-decoration: none; display: flex; align-items: center; gap: 6px;">
                                <span>🔗</span> View on GitHub
                            </a>
                        </div>
                    ` : ''}
                </div>
            </div>
        `).join('');
    },

    renderCoursesTree() {
        const container = document.getElementById('coursesTreeContainer');
        const tree = `
            <div class="tree-item" onclick="this.querySelector('.tree-children').classList.toggle('hidden')">
                <span class="tree-toggle">▼</span>
                <span class="tree-icon"></span>
                <span class="tree-label">Study Abroad - Computer Science</span>
                <span class="tree-badge progress">In Progress</span>
            </div>
            <div class="tree-children">
                <div class="tree-item" onclick="this.querySelector('.tree-children')?.classList.toggle('hidden')">
                    <span class="tree-toggle">▼</span>
                    <span class="tree-icon"></span>
                    <span class="tree-label">Core CS Courses</span>
                </div>
                <div class="tree-children">
                    <div class="tree-item">
                        <span class="tree-toggle-space"></span>
                        <span class="tree-icon"></span>
                        <span class="tree-label">Algorithms & Data Structures</span>
                        <span class="tree-status done"></span>
                    </div>
                    <div class="tree-item">
                        <span class="tree-toggle-space"></span>
                        <span class="tree-icon"></span>
                        <span class="tree-label">Sorting Algorithm Visualizer</span>
                        <span class="tree-badge done">Completed</span>
                    </div>
                    <div class="tree-item">
                        <span class="tree-toggle-space"></span>
                        <span class="tree-icon"></span>
                        <span class="tree-label">Machine Learning Fundamentals</span>
                        <span class="tree-status progress"></span>
                    </div>
                    <div class="tree-item">
                        <span class="tree-toggle-space"></span>
                        <span class="tree-icon"></span>
                        <span class="tree-label">Image Classification Model</span>
                        <span class="tree-badge progress">In Progress</span>
                    </div>
                </div>

                <div class="tree-item" onclick="this.querySelector('.tree-children')?.classList.toggle('hidden')">
                    <span class="tree-toggle">▼</span>
                    <span class="tree-icon"></span>
                    <span class="tree-label">Research Papers</span>
                </div>
                <div class="tree-children">
                    <div class="tree-item">
                        <span class="tree-toggle-space"></span>
                        <span class="tree-icon"></span>
                        <span class="tree-label">Neural Network Optimization Study</span>
                        <span class="tree-status progress"></span>
                    </div>
                </div>
            </div>
        `;

        container.innerHTML = tree;
    },

    getProjectGradient(status) {
        if (status === 'completed') return 'linear-gradient(135deg, #065f46 0%, #059669 100%)';
        if (status === 'in-progress') return 'linear-gradient(135deg, #1e1b4b 0%, #312e81 100%)';
        return 'linear-gradient(135deg, #374151 0%, #4b5563 100%)';
    },

    getMockProjects() {
        return [
            {
                id: 'proj_1',
                title: 'Sorting Algorithm Visualizer',
                description: 'Interactive web app to visualize sorting algorithms (Quick Sort, Merge Sort, Bubble Sort)',
                status: 'completed',
                progress: 100,
                technologies: ['JavaScript', 'HTML Canvas', 'CSS'],
                github_url: 'https://github.com/example/sorting-viz',
                is_research: false,
                linked_goal_id: 'goal_1',
                created_at: '2024-09-15'
            },
            {
                id: 'proj_2',
                title: 'Image Classification with CNN',
                description: 'Deep learning project using Convolutional Neural Networks for image classification on CIFAR-10 dataset',
                status: 'in-progress',
                progress: 65,
                technologies: ['Python', 'TensorFlow', 'Keras', 'NumPy'],
                github_url: 'https://github.com/example/cnn-classifier',
                is_research: false,
                linked_goal_id: 'goal_1',
                created_at: '2024-10-20'
            },
            {
                id: 'proj_3',
                title: 'Neural Network Optimization Research',
                description: 'Research paper on novel optimization techniques for training deep neural networks',
                status: 'in-progress',
                progress: 45,
                technologies: ['PyTorch', 'LaTeX', 'Matplotlib'],
                github_url: null,
                is_research: true,
                linked_goal_id: 'goal_1',
                created_at: '2024-11-01'
            },
            {
                id: 'proj_4',
                title: 'E-commerce Platform Backend',
                description: 'RESTful API for e-commerce platform with authentication, product management, and order processing',
                status: 'in-progress',
                progress: 78,
                technologies: ['Node.js', 'Express', 'MongoDB', 'JWT'],
                github_url: 'https://github.com/example/ecommerce-api',
                is_research: false,
                linked_goal_id: null,
                created_at: '2024-08-10'
            }
        ];
    },

    viewProject(projectId) {
        const project = this.projects.find(p => p.id === projectId);
        if (!project) return;

        window.showNotification(`Opening project: ${project.title}`, 'info');
        console.log('View project:', project);
        // Future: Open project detail modal/page
    },

    openCreateModal() {
        const modal = `
            <div id="projectModal" style="position: fixed; top: 0; left: 0; right: 0; bottom: 0; background: rgba(0,0,0,0.8); z-index: 9999; display: flex; align-items: center; justify-content: center; padding: 20px;" onclick="if(event.target.id==='projectModal') this.remove()">
                <div style="background: var(--bg-secondary); border-radius: var(--radius-lg); width: 100%; max-width: 800px; max-height: 90vh; overflow-y: auto;" onclick="event.stopPropagation()">
                    <div style="padding: 24px 32px; border-bottom: 1px solid var(--border); background: var(--bg-secondary); position: sticky; top: 0; z-index: 10;">
                        <h2 style="margin: 0; font-size: 24px;">Create New Project</h2>
                        <p style="color: var(--text-muted); margin: 8px 0 0 0; font-size: 14px;">Fill in the details to start tracking your project</p>
                    </div>
                    
                    <form id="projectForm" onsubmit="event.preventDefault(); ProjectsApp.createProject(event)" style="padding: 32px;">
                        <!-- Section 1: Basic Info -->
                        <div style="margin-bottom: 32px;">
                            <h3 style="font-size: 18px; margin-bottom: 16px; color: var(--accent);">Basic Information</h3>
                            
                            <div style="margin-bottom: 20px;">
                                <label style="display: block; margin-bottom: 8px; font-size: 14px; font-weight: 500;">Project Title <span style="color: #ef4444;">*</span></label>
                                <input type="text" name="title" required placeholder="e.g., E-commerce Mobile App" style="width: 100%; padding: 12px 16px; background: var(--bg-tertiary); border: 1px solid var(--border); border-radius: var(--radius); color: var(--text-primary); font-family: inherit; font-size: 14px;">
                            </div>
                            
                            <div style="margin-bottom: 20px;">
                                <label style="display: block; margin-bottom: 8px; font-size: 14px; font-weight: 500;">Description</label>
                                <textarea name="description" rows="3" placeholder="Describe what your project is about..." style="width: 100%; padding: 12px 16px; background: var(--bg-tertiary); border: 1px solid var(--border); border-radius: var(--radius); color: var(--text-primary); font-family: inherit; font-size: 14px; resize: vertical;"></textarea>
                            </div>
                            
                            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 20px;">
                                <div>
                                    <label style="display: block; margin-bottom: 8px; font-size: 14px; font-weight: 500;">Project Type</label>
                                    <select name="is_research" style="width: 100%; padding: 12px 16px; background: var(--bg-tertiary); border: 1px solid var(--border); border-radius: var(--radius); color: var(--text-primary); font-size: 14px;">
                                        <option value="false">Development</option>
                                        <option value="true">Research</option>
                                    </select>
                                </div>
                                <div>
                                    <label style="display: block; margin-bottom: 8px; font-size: 14px; font-weight: 500;">Priority</label>
                                    <select name="priority" style="width: 100%; padding: 12px 16px; background: var(--bg-tertiary); border: 1px solid var(--border); border-radius: var(--radius); color: var(--text-primary); font-size: 14px;">
                                        <option value="low">Low</option>
                                        <option value="medium" selected>Medium</option>
                                        <option value="high">High</option>
                                    </select>
                                </div>
                            </div>
                        </div>
                        
                        <!-- Section 2: Technical Details -->
                        <div style="margin-bottom: 32px;">
                            <h3 style="font-size: 18px; margin-bottom: 16px; color: var(--accent);">Technical Details</h3>
                            
                            <div style="margin-bottom: 20px;">
                                <label style="display: block; margin-bottom: 8px; font-size: 14px; font-weight: 500;">Technologies <span style="font-size: 12px; color: var(--text-muted); font-weight: normal;">(comma-separated)</span></label>
                                <input type="text" name="technologies" placeholder="e.g., React, Node.js, MongoDB" style="width: 100%; padding: 12px 16px; background: var(--bg-tertiary); border: 1px solid var(--border); border-radius: var(--radius); color: var(--text-primary); font-size: 14px;">
                                <small style="display: block; margin-top: 6px; font-size: 12px; color: var(--text-muted);">List programming languages, frameworks, and tools</small>
                            </div>
                            
                            <div style="margin-bottom: 20px;">
                                <label style="display: block; margin-bottom: 8px; font-size: 14px; font-weight: 500;">GitHub Repository (optional)</label>
                                <input type="url" name="github_url" placeholder="https://github.com/username/repo" style="width: 100%; padding: 12px 16px; background: var(--bg-tertiary); border: 1px solid var(--border); border-radius: var(--radius); color: var(--text-primary); font-size: 14px;">
                            </div>
                        </div>
                        
                        <!-- Section 3: Timeline & Tasks -->
                        <div style="margin-bottom: 32px;">
                            <h3 style="font-size: 18px; margin-bottom: 16px; color: var(--accent);">Timeline & Tasks</h3>
                            
                            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 20px; margin-bottom: 20px;">
                                <div>
                                    <label style="display: block; margin-bottom: 8px; font-size: 14px; font-weight: 500;">Start Date</label>
                                    <input type="date" name="start_date" style="width: 100%; padding: 12px 16px; background: var(--bg-tertiary); border: 1px solid var(--border); border-radius: var(--radius); color: var(--text-primary); font-size: 14px;">
                                </div>
                                <div>
                                    <label style="display: block; margin-bottom: 8px; font-size: 14px; font-weight: 500;">Target Deadline</label>
                                    <input type="date" name="deadline" style="width: 100%; padding: 12px 16px; background: var(--bg-tertiary); border: 1px solid var(--border); border-radius: var(--radius); color: var(--text-primary); font-size: 14px;">
                                </div>
                            </div>
                            
                            <div>
                                <label style="display: block; margin-bottom: 8px; font-size: 14px; font-weight: 500;">Initial Tasks <span style="font-size: 12px; color: var(--text-muted); font-weight: normal;">(one per line)</span></label>
                                <textarea name="initial_tasks" rows="4" placeholder="Setup project structure&#10;Design database schema&#10;Create authentication system" style="width: 100%; padding: 12px 16px; background: var(--bg-tertiary); border: 1px solid var(--border); border-radius: var(--radius); color: var(--text-primary); font-size: 14px; resize: vertical;"></textarea>
                                <small style="display: block; margin-top: 6px; font-size: 12px; color: var(--text-muted);">List the first few tasks (optional)</small>
                            </div>
                        </div>
                        
                        <!-- Section 4: Goal Linking -->
                        <div style="margin-bottom: 32px;">
                            <h3 style="font-size: 18px; margin-bottom: 16px; color: var(--accent);">Link to Goal</h3>
                            
                            <div>
                                <label style="display: block; margin-bottom: 8px; font-size: 14px; font-weight: 500;">Related Academic Goal (optional)</label>
                                <select name="linked_goal" style="width: 100%; padding: 12px 16px; background: var(--bg-tertiary); border: 1px solid var(--border); border-radius: var(--radius); color: var(--text-primary); font-size: 14px;">
                                    <option value="">None - Standalone project</option>
                                    <option value="goal_1">Study Abroad - Computer Science</option>
                                    <option value="goal_2">Get Software Engineering Internship</option>
                                    <option value="goal_3">Complete ML Specialization</option>
                                </select>
                                <small style="display: block; margin-top: 6px; font-size: 12px; color: var(--text-muted);">Link this project to your academic goals</small>
                            </div>
                        </div>
                        
                        <!-- Action Buttons -->
                        <div style="display: flex; gap: 12px; justify-content: flex-end; padding-top: 20px; border-top: 1px solid var(--border);">
                            <button type="button" onclick="document.getElementById('projectModal').remove()" style="padding: 12px 24px; background: var(--bg-tertiary); border: 1px solid var(--border); border-radius: var(--radius); color: var(--text-secondary); cursor: pointer; font-size: 14px; font-weight: 500;">Cancel</button>
                            <button type="submit" style="padding: 12px 32px; background: var(--accent); border: none; border-radius: var(--radius); color: white; font-weight: 600; cursor: pointer; font-size: 14px;">Create Project</button>
                        </div>
                    </form>
                </div>
            </div>
        `;

        document.body.insertAdjacentHTML('beforeend', modal);
    },

    createProject(event) {
        const formData = new FormData(event.target);
        const technologies = formData.get('technologies') ?
            formData.get('technologies').split(',').map(t => t.trim()).filter(t => t) : [];

        const initialTasks = formData.get('initial_tasks') ?
            formData.get('initial_tasks').split('\n').map(t => t.trim()).filter(t => t) : [];

        const newProject = {
            id: 'proj_' + Date.now(),
            title: formData.get('title'),
            description: formData.get('description') || '',
            is_research: formData.get('is_research') === 'true',
            priority: formData.get('priority') || 'medium',
            technologies: technologies,
            github_url: formData.get('github_url') || null,
            status: 'in-progress',
            progress: 0,
            linked_goal_id: formData.get('linked_goal') || null,
            start_date: formData.get('start_date') || new Date().toISOString(),
            deadline: formData.get('deadline') || null,
            initial_tasks: initialTasks,
            created_at: new Date().toISOString()
        };

        this.projects.push(newProject);

        // Save to localStorage
        localStorage.setItem('acadpath_projects', JSON.stringify(this.projects));

        this.render();

        document.getElementById('projectModal').remove();
        window.showNotification(`Project "${newProject.title}" created successfully!`, 'success');

        // Redirect to project detail after 1.5 seconds
        setTimeout(() => {
            window.location.href = `project-detail.html?id=${newProject.id}`;
        }, 1500);
    }
};

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    ProjectsApp.init();
});

// Export for global use
window.ProjectsApp = ProjectsApp;
