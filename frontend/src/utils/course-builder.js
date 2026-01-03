/**
 * Course Builder JavaScript
 * Manages course curriculum creation with modules and lessons
 */

// State Management
const CourseBuilder = {
    courseData: null,
    courseId: null,
    modules: [],
    currentModuleId: null,
    currentLessonId: null,

    init() {
        try {
            // Load course data from sessionStorage
            const savedData = sessionStorage.getItem('newPlatformCourse');
            if (!savedData) {
                this.showError('No course data found. Please start from the Create Course page.');
                setTimeout(() => window.location.href = 'create-course.html', 2000);
                return;
            }

            this.courseData = JSON.parse(savedData);
            document.getElementById('courseTitle').textContent = this.courseData.title;

            // Setup event listeners
            document.getElementById('addModuleBtn').addEventListener('click', () => this.addModule());
            document.getElementById('saveDraftBtn').addEventListener('click', () => this.saveDraft());
            document.getElementById('publishBtn').addEventListener('click', () => this.publishCourse());
            document.getElementById('finalPublishBtn').addEventListener('click', () => this.publishCourse());
        } catch (error) {
            console.error('Initialization error:', error);
            this.showError('Failed to initialize course builder. Please try again.');
        }
    },

    showLoading(message = 'Processing...') {
        const overlay = document.createElement('div');
        overlay.id = 'loadingOverlay';
        overlay.style.cssText = `
            position: fixed; top: 0; left: 0; right: 0; bottom: 0;
            background: rgba(0,0,0,0.7); z-index: 9999;
            display: flex; align-items: center; justify-content: center;
            flex-direction: column; gap: 20px;
        `;
        overlay.innerHTML = `
            <div style="width: 50px; height: 50px; border: 4px solid rgba(255,255,255,0.3);
                border-top-color: var(--accent); border-radius: 50%; animation: spin 1s linear infinite;"></div>
            <p style="color: white; font-size: 16px; font-weight: 500;">${message}</p>
            <style>@keyframes spin { to { transform: rotate(360deg); }}</style>
        `;
        document.body.appendChild(overlay);
    },

    hideLoading() {
        const overlay = document.getElementById('loadingOverlay');
        if (overlay) overlay.remove();
    },

    showError(message) {
        this.hideLoading();
        alert('❌ ' + message);
    },

    showSuccess(message) {
        this.hideLoading();
        alert('✅ ' + message);
    },

    // Module Management
    async addModule() {
        const title = prompt('Module title:');
        if (!title) return;

        const module = {
            id: 'module_' + Date.now(),
            title: title,
            description: '',
            lessons: [],
            order_index: this.modules.length
        };

        this.modules.push(module);
        this.renderModulesList();
        this.editModule(module.id);
    },

    editModule(moduleId) {
        this.currentModuleId = moduleId;
        const module = this.modules.find(m => m.id === moduleId);

        // Hide placeholder
        document.getElementById('editorPlaceholder').style.display = 'none';
        document.getElementById('lessonEditor').style.display = 'none';

        // Show module editor
        const editor = document.getElementById('moduleEditor');
        editor.style.display = 'block';
        editor.innerHTML = `
            <div class="editor-header">
                <h2>📝 Edit Module</h2>
                <div class="editor-actions">
                    <button class="btn-icon" onclick="CourseBuilder.deleteModule('${moduleId}')">🗑️ Delete</button>
                </div>
            </div>
            
            <div class="form-field">
                <label>Module Title *</label>
                <input type="text" id="moduleTitle" value="${module.title}" placeholder="e.g., Introduction to Python">
            </div>
            
            <div class="form-field">
                <label>Description</label>
                <textarea id="moduleDesc" placeholder="Brief description of what students will learn...">${module.description}</textarea>
            </div>
            
            <button class="btn-primary" onclick="CourseBuilder.saveModule()">💾 Save Module</button>
            
            <div class="lessons-manager">
                <h3>📚 Lessons (${module.lessons.length})</h3>
                <div id="lessonsList">
                    ${module.lessons.map(lesson => `
                        <div class="lesson-card" onclick="CourseBuilder.editLesson('${lesson.id}')">
                            <div class="lesson-card-header">
                                <div>
                                    <span class="lesson-title-display">${lesson.title}</span>
                                    <span class="lesson-type-badge ${lesson.content_type}">${lesson.content_type}</span>
                                </div>
                                <button class="btn-icon" onclick="event.stopPropagation(); CourseBuilder.deleteLesson('${lesson.id}')">🗑️</button>
                            </div>
                        </div>
                    `).join('')}
                </div>
                <button class="btn-add-lesson" onclick="CourseBuilder.addLesson()">+ Add Lesson</button>
            </div>
        `;

        // Update active state in sidebar
        document.querySelectorAll('.module-item').forEach(item => {
            item.classList.remove('active');
        });
        document.querySelector(`[data-module-id="${moduleId}"]`)?.classList.add('active');
    },

    saveModule() {
        const module = this.modules.find(m => m.id === this.currentModuleId);
        module.title = document.getElementById('moduleTitle').value;
        module.description = document.getElementById('moduleDesc').value;

        this.renderModulesList();
        alert('Module saved!');
    },

    deleteModule(moduleId) {
        if (!confirm('Delete this module and all its lessons?')) return;

        this.modules = this.modules.filter(m => m.id !== moduleId);
        this.renderModulesList();
        document.getElementById('moduleEditor').style.display = 'none';
        document.getElementById('editorPlaceholder').style.display = 'block';
    },

    // Lesson Management
    addLesson() {
        const title = prompt('Lesson title:');
        if (!title) return;

        const contentType = prompt('Content type (text or video):', 'text');

        const lesson = {
            id: 'lesson_' + Date.now(),
            title: title,
            content_type: contentType,
            content: '',
            video_url: '',
            duration_minutes: 0,
            order_index: 0
        };

        const module = this.modules.find(m => m.id === this.currentModuleId);
        module.lessons.push(lesson);

        this.editModule(this.currentModuleId); // Refresh
        this.editLesson(lesson.id);
    },

    editLesson(lessonId) {
        this.currentLessonId = lessonId;

        // Find lesson
        let lesson = null;
        let module = null;
        for (const m of this.modules) {
            const l = m.lessons.find(ls => ls.id === lessonId);
            if (l) {
                lesson = l;
                module = m;
                break;
            }
        }

        if (!lesson) return;

        // Hide other editors
        document.getElementById('editorPlaceholder').style.display = 'none';
        document.getElementById('moduleEditor').style.display = 'none';

        // Show lesson editor
        const editor = document.getElementById('lessonEditor');
        editor.style.display = 'block';
        editor.innerHTML = `
            <div class="editor-header">
                <h2>✏️ Edit Lesson</h2>
                <div class="editor-actions">
                    <button class="btn-secondary" onclick="CourseBuilder.editModule('${module.id}')">← Back to Module</button>
                    <button class="btn-icon" onclick="CourseBuilder.deleteLesson('${lessonId}')">🗑️ Delete</button>
                </div>
            </div>
            
            <div class="form-field">
                <label>Lesson Title *</label>
                <input type="text" id="lessonTitle" value="${lesson.title}" placeholder="e.g., Variables and Data Types">
            </div>
            
            <div class="form-field">
                <label>Content Type</label>
                <select id="lessonType" onchange="CourseBuilder.toggleContentFields()">
                    <option value="text" ${lesson.content_type === 'text' ? 'selected' : ''}>📝 Text/Article</option>
                    <option value="video" ${lesson.content_type === 'video' ? 'selected' : ''}>🎥 Video</option>
                </select>
            </div>
            
            <div id="textContent" class="form-field" style="display: ${lesson.content_type === 'text' ? 'block' : 'none'}">
                <label>Lesson Content</label>
                <textarea id="lessonContent" rows="12" placeholder="Write your lesson content here...">${lesson.content}</textarea>
            </div>
            
            <div id="videoContent" class="form-field" style="display: ${lesson.content_type === 'video' ? 'block' : 'none'}">
                <label>YouTube Video URL</label>
                <input type="url" id="lessonVideo" value="${lesson.video_url}" placeholder="https://youtube.com/watch?v=...">
                <p style="font-size: 12px; color: var(--text-muted); margin-top: 8px;">
                    Paste a YouTube video URL. Students will watch it directly in the course.
                </p>
            </div>
            
            <div class="form-field">
                <label>Duration (minutes)</label>
                <input type="number" id="lessonDuration" value="${lesson.duration_minutes}" min="0" placeholder="10">
            </div>
            
            <button class="btn-primary" onclick="CourseBuilder.saveLesson()">💾 Save Lesson</button>
        `;
    },

    toggleContentFields() {
        const type = document.getElementById('lessonType').value;
        document.getElementById('textContent').style.display = type === 'text' ? 'block' : 'none';
        document.getElementById('videoContent').style.display = type === 'video' ? 'block' : 'none';
    },

    saveLesson() {
        // Find lesson
        let lesson = null;
        for (const m of this.modules) {
            const l = m.lessons.find(ls => ls.id === this.currentLessonId);
            if (l) {
                lesson = l;
                break;
            }
        }

        if (!lesson) return;

        lesson.title = document.getElementById('lessonTitle').value;
        lesson.content_type = document.getElementById('lessonType').value;
        lesson.content = document.getElementById('lessonContent')?.value || '';
        lesson.video_url = document.getElementById('lessonVideo')?.value || '';
        lesson.duration_minutes = parseInt(document.getElementById('lessonDuration').value) || 0;

        alert('Lesson saved!');
        this.renderModulesList();
    },

    deleteLesson(lessonId) {
        if (!confirm('Delete this lesson?')) return;

        for (const module of this.modules) {
            module.lessons = module.lessons.filter(l => l.id !== lessonId);
        }

        this.editModule(this.currentModuleId); // Refresh
    },

    // Render
    renderModulesList() {
        const container = document.getElementById('modulesList');
        container.innerHTML = this.modules.map(module => `
            <div class="module-item" data-module-id="${module.id}" onclick="CourseBuilder.editModule('${module.id}')">
                <div class="module-item-header">
                    <span class="module-title">${module.title}</span>
                </div>
                <div class="module-stats">${module.lessons.length} lessons</div>
            </div>
        `).join('');
    },

    // Step Navigation
    nextStep(step) {
        document.querySelectorAll('.step').forEach(s => s.classList.remove('active'));
        document.querySelectorAll('.step-content').forEach(s => s.classList.remove('active'));

        document.querySelector(`.step[data-step="${step}"]`).classList.add('active');
        document.querySelector(`.step-content[data-step="${step}"]`).classList.add('active');

        if (step === 3) {
            this.renderPreview();
        }
    },

    renderPreview() {
        const preview = document.getElementById('coursePreview');
        preview.innerHTML = `
            <h3 style="font-size: 20px; margin-bottom: 16px;">${this.courseData.title}</h3>
            <p style="color: var(--text-secondary); margin-bottom: 24px;">${this.courseData.description}</p>
            
            ${this.modules.map(module => `
                <div class="preview-module">
                    <h3>${module.title}</h3>
                    <p style="font-size: 13px; color: var(--text-secondary); margin-bottom: 12px;">${module.description}</p>
                    ${module.lessons.map(lesson => `
                        <div class="preview-lesson">
                            <strong>${lesson.title}</strong>
                            <span style="margin-left: 12px; font-size: 12px; color: var(--text-muted);">
                                ${lesson.content_type === 'video' ? '🎥' : '📝'} ${lesson.duration_minutes} min
                            </span>
                        </div>
                    `).join('')}
                </div>
            `).join('')}
        `;
    },

    async publishCourse() {
        // Validation
        if (this.modules.length === 0) {
            this.showError('Please add at least one module before publishing.');
            return;
        }

        // Check if at least one module has lessons
        const hasLessons = this.modules.some(m => m.lessons && m.lessons.length > 0);
        if (!hasLessons) {
            this.showError('Please add at least one lesson to your modules.');
            return;
        }

        if (!confirm('Publish this course? Students will be able to enroll immediately.')) return;

        this.showLoading('Publishing your course...');

        try {
            // Prepare deep save data
            const deepData = {
                course_info: {
                    ...this.courseData,
                    course_type: 'platform',
                    tags: this.courseData.tags || []
                },
                modules: this.modules.map(m => ({
                    title: m.title,
                    description: m.description || '',
                    lessons: m.lessons.map(l => ({
                        title: l.title,
                        content_type: l.content_type,
                        content: l.content || '',
                        video_url: l.video_url || '',
                        duration_minutes: parseInt(l.duration_minutes) || 0,
                        is_preview: l.is_preview || false
                    }))
                }))
            };

            console.log('Publishing course:', deepData);

            // Call API
            const response = await AcadPath.api.createPlatformCourse(deepData);

            console.log('Publish response:', response);

            this.showSuccess('Course published successfully! Redirecting to courses page...');
            sessionStorage.removeItem('newPlatformCourse');

            setTimeout(() => {
                window.location.href = 'courses.html';
            }, 1500);
        } catch (error) {
            console.error('Publish error:', error);

            let errorMessage = 'Failed to publish course. ';
            if (error.message) {
                errorMessage += error.message;
            } else if (error.status === 401) {
                errorMessage += 'Please login again.';
            } else if (error.status === 500) {
                errorMessage += 'Server error. Please try again later.';
            } else {
                errorMessage += 'Please check your connection and try again.';
            }

            this.showError(errorMessage);
        }
    },

    async saveDraft() {
        if (this.modules.length === 0) {
            this.showError('No content to save. Please add at least one module first.');
            return;
        }

        this.showLoading('Saving draft...');

        try {
            // Save to localStorage as backup
            const draftData = {
                courseData: this.courseData,
                modules: this.modules,
                savedAt: new Date().toISOString()
            };
            localStorage.setItem('course_draft_' + this.courseData.title, JSON.stringify(draftData));

            this.showSuccess('Draft saved locally! You can continue editing later.');
        } catch (error) {
            console.error('Save draft error:', error);
            this.showError('Failed to save draft. Please try again.');
        }
    }
};

// Global functions for inline onclick
function nextStep(step) {
    CourseBuilder.nextStep(step);
}

function prevStep(step) {
    CourseBuilder.nextStep(step);
}

// Initialize on page load
document.addEventListener('DOMContentLoaded', () => {
    CourseBuilder.init();
});
