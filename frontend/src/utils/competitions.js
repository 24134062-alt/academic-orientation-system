// AcadPath Competitions Logic
document.addEventListener('DOMContentLoaded', async () => {
    const timeline = document.querySelector('.comp-timeline');
    const recommendedCards = document.querySelector('.comp-cards');
    if (!timeline && !recommendedCards) return;

    try {
        // Show loading states
        if (timeline) timeline.innerHTML = '<div style="text-align: center; padding: 40px; color: var(--text-muted);">Loading competitions...</div>';
        if (recommendedCards) recommendedCards.innerHTML = '<div style="text-align: center; padding: 40px; color: var(--text-muted);">Loading recommendations...</div>';

        // Fetch competitions
        const comps = await AcadPath.api.getCompetitions();
        const recommendations = await AcadPath.api.getRecommendedCompetitions();
        console.log('Competitions fetched:', comps);

        // Render Timeline
        if (timeline) {
            if (comps && comps.length > 0) {
                timeline.innerHTML = comps.map(c => AcadPath.ui.renderCompetitionItem(c)).join('');
            } else {
                timeline.innerHTML = '<div style="text-align: center; padding: 40px; color: var(--text-muted);">No upcoming competitions found.</div>';
            }
        }

        // Render Recommended
        if (recommendedCards) {
            if (recommendations && recommendations.length > 0) {
                recommendedCards.innerHTML = recommendations.slice(0, 3).map(c => AcadPath.ui.renderCompetitionCard(c)).join('');
            } else if (comps && comps.length > 0) {
                // Fallback to regular comps
                recommendedCards.innerHTML = comps.slice(0, 3).map(c => AcadPath.ui.renderCompetitionCard(c)).join('');
            } else {
                recommendedCards.innerHTML = '<div style="text-align: center; padding: 40px; color: var(--text-muted);">No recommendations for now.</div>';
            }
        }

    } catch (error) {
        console.error('Failed to load competitions:', error);
        if (timeline) timeline.innerHTML = '<div style="text-align: center; padding: 40px; color: var(--danger);">Failed to load competitions.</div>';
    }
});
