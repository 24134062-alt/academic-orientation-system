// AcadPath Goals Logic
document.addEventListener('DOMContentLoaded', async () => {
    const goalsContainer = document.getElementById('goalsListContainer');
    if (!goalsContainer) return;

    try {
        // Show loading state
        goalsContainer.innerHTML = '<div style="text-align: center; padding: 40px; color: var(--text-muted);">Loading your goals...</div>';

        // Fetch goals
        const goals = await AcadPath.api.getGoals();
        console.log('Goals fetched:', goals);

        if (!goals || goals.length === 0) {
            goalsContainer.innerHTML = `
                <div style="text-align: center; padding: 60px; background: var(--bg-secondary); border-radius: var(--radius-lg); border: 2px dashed var(--border);">
                    <div style="font-size: 48px; margin-bottom: 20px;">🎯</div>
                    <h3>No goals set yet</h3>
                    <p style="color: var(--text-muted); margin-bottom: 24px;">Start by defining your first academic milestone.</p>
                    <button class="btn-primary" onclick="alert('Feature coming soon!')">+ Add New Goal</button>
                </div>
            `;
            return;
        }

        // Render goals
        goalsContainer.innerHTML = `
            <div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(300px, 1fr)); gap: 24px;">
                ${goals.map(goal => AcadPath.ui.renderGoalCard(goal)).join('')}
            </div>
        `;

    } catch (error) {
        console.error('Failed to load goals:', error);
        goalsContainer.innerHTML = `
            <div style="text-align: center; padding: 40px; color: var(--danger);">
                <p>Failed to load goals. Please ensure you are logged in.</p>
                <a href="login.html" class="btn-primary" style="display: inline-block; margin-top: 16px; text-decoration: none;">Go to Login</a>
            </div>
        `;
    }
});
