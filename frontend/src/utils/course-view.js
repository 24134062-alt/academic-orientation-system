/**
 * Course View JavaScript
 * Handles curriculum navigation and lesson playback
 */

const CourseView = {
    courseId: null,
    curriculum: [],
    flatLessons: [],
    currentLessonIndex: 0,
    enrollmentId: null,

    async init() {
        const urlParams = new URLSearchParams(window.location.search);
        this.courseId = urlParams.get('id');

        if (!this.courseId) {
            this.showError('No course ID provided. Redirecting to courses...');
            setTimeout(() => window.location.href = 'courses.html', 2000);
            return;
        }

        this.showLoading('Loading course...');

        try {
            await this.loadCourseData();
            this.setupListeners();
            this.hideLoading();
        } catch (error) {
            console.error('Initialization error:', error);
            this.showError('Failed to load course. Please try again.');
            setTimeout(() => window.location.href = 'courses.html', 3000);
        }
    },

    showLoading(message = 'Loading...') {
        const viewer = document.getElementById('contentViewer');
        viewer.innerHTML = `
            <div style="text-align: center; padding: 100px 40px;">
                <div style="width: 60px; height: 60px; border: 5px solid rgba(99,102,241,0.2);
                    border-top-color: var(--accent); border-radius: 50%; animation: spin 1s linear infinite;
                    margin: 0 auto 24px;"></div>
                <p style="color: var(--text-secondary); font-size: 16px;">${message}</p>
                <style>@keyframes spin { to { transform: rotate(360deg); }}</style>
            </div>
        `;
    },

    hideLoading() {
        // Loading will be cleared when content is rendered
    },

    showError(message) {
        const viewer = document.getElementById('contentViewer');
        viewer.innerHTML = `
            <div class="error-state" style="text-align: center; padding: 100px 40px;">
                <span style="font-size: 64px; display: block; margin-bottom: 20px;">⚠️</span>
                <h2 style="margin-bottom: 12px;">Oops!</h2>
                <p style="color: var(--text-secondary);">${message}</p>
            </div>
        `;
    },

    async loadCourseData() {
        // 1. Fetch full course details
        const data = await AcadPath.api.getCourseFull(this.courseId);
        this.curriculum = data.curriculum;

        // Update Title
        document.title = `${data.course.title} - AcadPath`;
        document.getElementById('sidebarCourseTitle').textContent = data.course.title;

        // 2. Flatten lessons for easy navigation
        this.flatLessons = [];
        this.curriculum.forEach(module => {
            module.lessons.forEach(lesson => {
                this.flatLessons.push({
                    ...lesson,
                    moduleTitle: module.title
                });
            });
        });

        // 3. Render curriculum in sidebar
        this.renderCurriculum();

        // 4. Load first lesson if available
        if (this.flatLessons.length > 0) {
            this.switchLesson(0);
        }
    },

    renderCurriculum() {
        const container = document.getElementById('curriculumList');

        container.innerHTML = this.curriculum.map((module, mIdx) => `
            <div class="curriculum-module">
                <div class="module-header">
                    <h3>Module ${mIdx + 1}: ${module.title}</h3>
                </div>
                <div class="module-lessons">
                    ${module.lessons.map(lesson => {
            const flatIdx = this.flatLessons.findIndex(l => l.id === lesson.id);
            return `
                            <div class="lesson-item" data-id="${lesson.id}" onclick="CourseView.switchLesson(${flatIdx})">
                                <span class="lesson-icon">${lesson.content_type === 'video' ? '🎥' : '📝'}</span>
                                <div class="lesson-info">
                                    <h4>${lesson.title}</h4>
                                    <div class="lesson-meta">${lesson.duration_minutes} min</div>
                                </div>
                            </div>
                        `;
        }).join('')}
                </div>
            </div>
        `).join('');
    },

    switchLesson(index) {
        if (index < 0 || index >= this.flatLessons.length) return;

        this.currentLessonIndex = index;
        const lesson = this.flatLessons[index];

        // Update UI state
        document.querySelectorAll('.lesson-item').forEach(el => el.classList.remove('active'));
        document.querySelector(`[data-id="${lesson.id}"]`)?.classList.add('active');

        document.getElementById('currentLessonTitle').textContent = lesson.title;

        // Update Nav button states
        document.getElementById('prevLesson').disabled = index === 0;
        document.getElementById('nextLesson').disabled = index === this.flatLessons.length - 1;

        // Render Content
        this.renderContent(lesson);

        // Scroll to top
        document.getElementById('contentViewer').scrollTop = 0;
    },

    renderContent(lesson) {
        const viewer = document.getElementById('contentViewer');

        if (lesson.content_type === 'video') {
            const videoId = this.extractYoutubeId(lesson.video_url);
            viewer.innerHTML = `
                <div class="video-wrapper">
                    <iframe 
                        src="https://www.youtube.com/embed/${videoId}?rel=0&autoplay=0" 
                        frameborder="0" 
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" 
                        allowfullscreen>
                    </iframe>
                </div>
                <div class="text-article" style="margin-top: 40px;">
                    <h1>${lesson.title}</h1>
                    <p>${lesson.content || 'Enjoy this video lesson. Take notes and prepare for the next steps.'}</p>
                </div>
            `;
        } else {
            viewer.innerHTML = `
                <div class="text-article">
                    <h1>${lesson.title}</h1>
                    <div class="article-body">
                        ${this.formatContent(lesson.content)}
                    </div>
                </div>
            `;
        }
    },

    extractYoutubeId(url) {
        if (!url) return '';
        const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|\&v=)([^#\&\?]*).*/;
        const match = url.match(regExp);
        return (match && match[2].length === 11) ? match[2] : url;
    },

    formatContent(content) {
        if (!content) return '<p>No content provided for this lesson.</p>';
        // Simple MD-like formatting (convert newlines to paragraphs)
        return content.split('\n\n').map(p => `<p>${p.trim()}</p>`).join('');
    },

    setupListeners() {
        document.getElementById('prevLesson').addEventListener('click', () => {
            this.switchLesson(this.currentLessonIndex - 1);
        });

        document.getElementById('nextLesson').addEventListener('click', () => {
            this.switchLesson(this.currentLessonIndex + 1);
        });

        document.getElementById('markCompleteBtn').addEventListener('click', async () => {
            const btn = document.getElementById('markCompleteBtn');
            const originalText = btn.textContent;

            try {
                btn.textContent = 'Syncing...';
                btn.disabled = true;

                // In a real system, we'd call: 
                // await AcadPath.api.updateLessonProgress(this.enrollmentId, this.flatLessons[this.currentLessonIndex].id);

                // For simulation:
                await new Promise(r => setTimeout(r, 800));

                btn.textContent = '✅ Completed';
                btn.style.background = 'var(--done)';

                // Auto Advance
                if (this.currentLessonIndex < this.flatLessons.length - 1) {
                    setTimeout(() => {
                        this.switchLesson(this.currentLessonIndex + 1);
                        btn.textContent = originalText;
                        btn.style.background = '';
                        btn.disabled = false;
                    }, 1000);
                }
            } catch (err) {
                alert('Error updating progress');
                btn.textContent = originalText;
                btn.disabled = false;
            }
        });
    }
};

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    CourseView.init();
});

// Export for window access
window.CourseView = CourseView;
