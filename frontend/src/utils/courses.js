// AcadPath Courses Logic
document.addEventListener('DOMContentLoaded', async () => {
    const coursesGrid = document.getElementById('coursesGrid');
    const categoriesContainer = document.getElementById('courseCategories');
    const courseCount = document.getElementById('courseCount');

    if (!coursesGrid) return;

    try {
        // Fetch courses from API
        const courses = await AcadPath.api.getCourses();
        console.log('Courses fetched from API:', courses);

        if (!courses || courses.length === 0) {
            coursesGrid.innerHTML = '<div style="grid-column: 1/-1; text-align: center; padding: 40px; color: var(--text-muted);">No courses found. Try refreshing or check the backend.</div>';
            return;
        }

        // Update count
        if (courseCount) courseCount.textContent = `${courses.length} courses`;

        // Clear grid
        coursesGrid.innerHTML = '';

        // Render courses
        renderCourses(courses);

        // Render categories (Extract unique tags)
        const allTags = new Set(['All']);
        courses.forEach(c => (c.tags || []).forEach(t => allTags.add(t)));

        if (categoriesContainer) {
            categoriesContainer.innerHTML = Array.from(allTags).map(tag => `
                <button class="category-btn ${tag === 'All' ? 'active' : ''}" data-tag="${tag}">${tag}</button>
            `).join('');

            // Add filter logic
            categoriesContainer.querySelectorAll('.category-btn').forEach(btn => {
                btn.addEventListener('click', () => {
                    const tag = btn.dataset.tag;
                    document.querySelectorAll('.category-btn').forEach(b => b.classList.remove('active'));
                    btn.classList.add('active');

                    const filtered = tag === 'All' ? courses : courses.filter(c => (c.tags || []).includes(tag));
                    renderCourses(filtered);
                });
            });
        }

    } catch (error) {
        console.error('Failed to load courses:', error);
        coursesGrid.innerHTML = '<div style="grid-column: 1/-1; text-align: center; padding: 40px; color: var(--danger);">Failed to load courses. Please ensure the backend is running.</div>';
    }
});

function renderCourses(courses) {
    const grid = document.getElementById('coursesGrid');
    grid.innerHTML = courses.map((course, index) => {
        // Initials for placeholder
        const initials = course.title.split(' ').slice(0, 2).map(w => w[0]).join('');

        // Badges
        let badge = '';
        if (index < 3) badge = `<span class="course-badge featured">Featured</span>`;
        else if (course.provider?.includes('Harvard') || course.provider?.includes('MIT')) badge = `<span class="course-badge featured">Top University</span>`;
        else if (course.rating >= 4.8) badge = `<span class="course-badge popular">Popular</span>`;

        const priceDisplay = course.price === 0 ? 'Free' : `$${course.price}`;

        return `
            <div class="course-card">
                <div class="course-thumbnail">
                    ${badge}
                    ${course.thumbnail ? `<img src="${course.thumbnail}" alt="${course.title}" style="width:100%; height:100%; object-fit:cover;">` : `<div class="course-placeholder">${initials}</div>`}
                </div>
                <div class="course-body">
                    <span class="course-platform">${course.provider}</span>
                    <h3>${course.title}</h3>
                    <p class="course-instructor">${course.instructor || 'Unknown Instructor'}</p>
                    <div class="course-meta">
                        <span>⏱ ${course.duration || 'Flexible'}</span>
                        <span>📊 ${course.level ? course.level.charAt(0).toUpperCase() + course.level.slice(1) : 'Beginner'}</span>
                    </div>
                    <div class="course-footer">
                        <span class="course-price">${priceDisplay}</span>
                        <div style="display: flex; gap: 8px;">
                            ${course.url ? `<a href="${course.url}" target="_blank" class="btn-enroll" style="background:var(--bg-secondary); color:var(--text-primary);">External</a>` : ''}
                            <button onclick="enrollInCourse('${course.id}')" class="btn-enroll">Enroll Now</button>
                        </div>
                    </div>
                </div>
            </div>
        `;
    }).join('');
}

async function enrollInCourse(courseId) {
    try {
        const response = await AcadPath.api.enrollCourse(courseId);
        if (response.message === 'Enrolled successfully' || response.message === 'Already enrolled') {
            alert('Enrolled successfully! Redirecting to My Learning...');
            window.location.href = 'my-learning.html';
        } else {
            alert(response.message);
        }
    } catch (error) {
        console.error('Enrollment failed:', error);
        alert('Failed to enroll. Please try again.');
    }
}
