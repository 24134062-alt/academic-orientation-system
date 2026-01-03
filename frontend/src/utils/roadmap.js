// AcadPath Roadmap Logic
document.addEventListener('DOMContentLoaded', async () => {
    const roadmapContainer = document.getElementById('roadmapTreeContainer');
    if (!roadmapContainer) return;

    try {
        // Show loading state
        roadmapContainer.innerHTML = '<div style="text-align: center; padding: 100px; color: var(--text-muted);">Generating your personalized roadmap...</div>';

        // Fetch dashboard data (includes primary goal)
        const dashboard = await AcadPath.api.getDashboard();
        console.log('Roadmap data fetched:', dashboard);

        if (!dashboard || !dashboard.primary_goal) {
            roadmapContainer.innerHTML = `
                <div style="text-align: center; padding: 60px; background: var(--bg-secondary); border-radius: var(--radius-lg); border: 2px dashed var(--border);">
                    <div style="font-size: 48px; margin-bottom: 20px;">🗺️</div>
                    <h3>Your roadmap is empty</h3>
                    <p style="color: var(--text-muted); margin-bottom: 24px;">Define a primary goal in the Dashboard or Goals page to see your path.</p>
                    <a href="goals.html" class="btn-primary" style="text-decoration: none;">Set Primary Goal</a>
                </div>
            `;
            return;
        }

        const goal = dashboard.primary_goal;

        // Render full roadmap tree (Modern horizontal view)
        roadmapContainer.innerHTML = `
            <div class="roadmap-tree">
                <div class="tree-node start">
                    <div class="node-content">
                        <span class="node-icon">🚀</span>
                        <span class="node-label">Start Position</span>
                    </div>
                </div>
                
                <div class="tree-connector"></div>

                <div class="tree-node active">
                    <div class="node-content">
                        <span class="node-icon">🎯</span>
                        <div class="node-info">
                            <span class="node-label">${goal.title}</span>
                            <span class="node-status">In Progress (${goal.progress}%)</span>
                        </div>
                    </div>
                    
                    <!-- Milestones -->
                    <div class="milestones-container">
                        ${(goal.milestones || []).map(m => `
                            <div class="milestone-item ${m.completed ? 'completed' : ''}">
                                <span class="milestone-check">${m.completed ? '✓' : '○'}</span>
                                <span class="milestone-text">${m.title}</span>
                            </div>
                        `).join('')}
                    </div>
                </div>

                <div class="tree-connector dashed"></div>

                <div class="tree-node future">
                    <div class="node-content">
                        <span class="node-icon">🎓</span>
                        <span class="node-label">Success</span>
                    </div>
                </div>
            </div>
        `;

    } catch (error) {
        console.error('Failed to load roadmap:', error);
        roadmapContainer.innerHTML = `<div style="text-align: center; padding: 40px; color: var(--danger);">Failed to load roadmap data.</div>`;
    }
});
