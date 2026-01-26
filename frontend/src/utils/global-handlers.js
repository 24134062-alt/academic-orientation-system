/**
 * Global Button Handlers
 * Handles all buttons across the platform
 */

document.addEventListener('DOMContentLoaded', () => {
    // Add Goal button (index.html, goals.html)
    const addGoalBtns = document.querySelectorAll('button.btn-primary, .btn-primary');
    addGoalBtns.forEach(btn => {
        if (btn.textContent.includes('Add Goal')) {
            btn.addEventListener('click', async () => {
                const title = prompt('Goal title:');
                if (!title) return;

                const description = prompt('Description (optional):') || '';

                try {
                    const response = await window.api.createGoal({
                        title,
                        description,
                        priority: 'medium',
                        is_primary: false
                    });

                    if (response && response.id) {
                        window.AcadPath.notifications.success('Goal Added', 'Success! Refreshing your dashboard...');
                        setTimeout(() => window.location.reload(), 1500);
                    }
                } catch (error) {
                    console.error('Failed to create goal:', error);
                    window.AcadPath.notifications.error('Error', 'Failed to save your goal. Please check your connection.');
                }
            });
        }

        if (btn.textContent.includes('Add Branch')) {
            btn.addEventListener('click', () => {
                window.AcadPath.notifications.info('Coming Soon', 'Roadmap branching will be available in the next update!');
            });
        }

        if (btn.textContent.includes('New Project')) {
            btn.addEventListener('click', () => {
                window.AcadPath.notifications.info('Coming Soon', 'Project collaboration features are currently under development.');
            });
        }

        if (btn.textContent.includes('New Post')) {
            btn.addEventListener('click', () => {
                window.AcadPath.notifications.info('Coming Soon', 'The community forum is launching next month!');
            });
        }
    });

    // View all links
    const viewAllLinks = document.querySelectorAll('a.view-all');
    viewAllLinks.forEach(link => {
        if (link.getAttribute('href') === '#') {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                window.AcadPath.notifications.info('View All', 'Full list view is coming soon!');
            });
        }
    });
});
