// AcadPath Mentors Logic
document.addEventListener('DOMContentLoaded', async () => {
    const mentorsGrid = document.getElementById('mentorsGrid');
    if (!mentorsGrid) return;

    try {
        // Show loading state
        mentorsGrid.innerHTML = '<div style="grid-column: 1/-1; text-align: center; padding: 40px; color: var(--text-muted);">Loading mentors...</div>';

        // Fetch mentors
        const mentors = await AcadPath.api.getMentors();
        console.log('Mentors fetched:', mentors);

        if (!mentors || mentors.length === 0) {
            mentorsGrid.innerHTML = `
                <div style="grid-column: 1/-1; text-align: center; padding: 60px; background: var(--bg-secondary); border-radius: var(--radius-lg); border: 2px dashed var(--border);">
                    <div style="font-size: 48px; margin-bottom: 20px;">🤝</div>
                    <h3>No mentors available at the moment</h3>
                    <p style="color: var(--text-muted);">Check back later or join the waiting list.</p>
                </div>
            `;
            return;
        }

        // Render mentors
        mentorsGrid.innerHTML = mentors.map(m => `
            <div class="mentor-card" data-id="${m.id}">
                <div class="mentor-header">
                    <div class="mentor-avatar">${m.name.split(' ').map(n => n[0]).join('')}</div>
                    <div class="mentor-info">
                        <h3>${m.name}</h3>
                        <p class="mentor-title">${m.title}</p>
                    </div>
                </div>
                <div class="mentor-expertise">
                    ${(m.expertise || []).map(e => `<span class="expertise-tag">${e}</span>`).join('')}
                </div>
                <div class="mentor-stats">
                    <span>⭐ ${m.rating}</span>
                    <span>👥 ${m.mentees_count} Mentees</span>
                </div>
                <button class="btn-secondary w-full" style="margin-top: 16px;">View Profile</button>
            </div>
        `).join('');

    } catch (error) {
        console.error('Failed to load mentors:', error);
        mentorsGrid.innerHTML = `<div style="grid-column: 1/-1; text-align: center; padding: 40px; color: var(--danger);">Failed to load mentors.</div>`;
    }
});
