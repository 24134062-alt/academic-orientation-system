// AcadPath My Learning Logic
document.addEventListener('DOMContentLoaded', async () => {
    const coursesList = document.getElementById('enrolledCoursesList');
    const statsContainer = document.querySelector('.stats-grid');
    if (!coursesList) return;

    try {
        // Show loading state
        coursesList.innerHTML = '<div style="grid-column: 1/-1; text-align: center; padding: 40px; color: var(--text-muted);">Loading your learning journey...</div>';

        // Fetch enrolled courses
        const userId = AcadPath.api.getUserId() || 'user_1';
        const courses = await AcadPath.api.getEnrolledCourses(userId);
        console.log('Enrolled courses fetched:', courses);

        if (!courses || courses.length === 0) {
            coursesList.innerHTML = `
                <div style="grid-column: 1/-1; text-align: center; padding: 60px; background: var(--bg-secondary); border-radius: var(--radius-lg); border: 2px dashed var(--border);">
                    <div style="font-size: 48px; margin-bottom: 20px;">📚</div>
                    <h3>Your learning list is empty</h3>
                    <p style="color: var(--text-muted); margin-bottom: 24px;">Explore our catalog and enroll in courses to start learning.</p>
                    <a href="courses.html" class="btn-primary" style="text-decoration: none;">Browse Courses</a>
                </div>
            `;
            return;
        }

        // Update Stats
        if (statsContainer) {
            const inProgress = courses.filter(c => c.status === 'in_progress').length;
            const completed = courses.filter(c => c.status === 'completed').length;

            // Assuming simple 3-item grid in HTML
            const statValues = statsContainer.querySelectorAll('.stat-value');
            if (statValues.length >= 2) {
                statValues[0].textContent = courses.length; // Total
                statValues[1].textContent = inProgress; // In Progress
                statValues[2].textContent = completed; // Completed
            }
        }

        // Render enrolled courses
        coursesList.innerHTML = courses.map(course => `
            <div class="course-card enrolled" onclick="window.location.href='course-view.html?id=${course.id}'">
                <div class="course-thumbnail">
                    ${course.thumbnail ? `<img src="${course.thumbnail}" alt="${course.title}">` : '<div class="thumb-placeholder">📚</div>'}
                    <div class="course-overlay">
                        <span class="btn-play">▶ Continue</span>
                    </div>
                </div>
                <div class="course-content">
                    <span class="course-provider">${course.provider}</span>
                    <h3>${course.title}</h3>
                    <div class="course-progress-info">
                        <div class="progress-bar">
                            <div class="progress-fill" style="width: ${course.progress}%"></div>
                        </div>
                        <div class="progress-text">
                            <span>${course.progress}% Complete</span>
                            <span>${course.status === 'completed' ? '✅' : '⏳'}</span>
                        </div>
                    </div>
                </div>
            </div>
        `).join('');

    } catch (error) {
        console.error('Failed to load enrolled courses:', error);
        coursesList.innerHTML = `<div style="grid-column: 1/-1; text-align: center; padding: 40px; color: var(--danger);">Failed to load courses. Please ensure the backend is running.</div>`;
    }
});
