/**
 * Global Button Handlers
 * Handles all buttons across the platform
 */

document.addEventListener('DOMContentLoaded', () => {
    // Add Goal button (index.html, goals.html)
    const addGoalBtns = document.querySelectorAll('button.btn-primary');
    addGoalBtns.forEach(btn => {
        if (btn.textContent.includes('Add Goal')) {
            btn.addEventListener('click', () => {
                const title = prompt('Goal title:');
                if (!title) return;

                const description = prompt('Description (optional):') || '';

                showNotification('Feature coming soon! Goals will be saved to your profile.', 'info');
            });
        }

        if (btn.textContent.includes('Add Branch')) {
            btn.addEventListener('click', () => {
                showNotification('Feature coming soon! You can add alternative paths to your roadmap.', 'info');
            });
        }

        if (btn.textContent.includes('New Project')) {
            btn.addEventListener('click', () => {
                showNotification('Feature coming soon! Project creation will be available soon.', 'info');
            });
        }

        if (btn.textContent.includes('New Post')) {
            btn.addEventListener('click', () => {
                showNotification('Feature coming soon! You can share your thoughts with the community.', 'info');
            });
        }
    });

    // View all links
    const viewAllLinks = document.querySelectorAll('a.view-all');
    viewAllLinks.forEach(link => {
        if (link.getAttribute('href') === '#') {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                showNotification('Feature coming soon!', 'info');
            });
        }
    });
});

// Notification helper
function showNotification(message, type = 'success') {
    const notification = document.createElement('div');
    notification.style.cssText = `
        position: fixed;
        top: 24px;
        right: 24px;
        background: ${type === 'success' ? '#22c55e' : type === 'error' ? '#ef4444' : '#3b82f6'};
        color: white;
        padding: 16px 24px;
        border-radius: 8px;
        box-shadow: 0 10px 25px rgba(0,0,0,0.3);
        z-index: 10000;
        font-size: 14px;
        font-weight: 500;
        animation: slideIn 0.3s ease;
    `;
    notification.textContent = message;

    const style = document.createElement('style');
    style.textContent = `
        @keyframes slideIn {
            from {
                transform: translateX(400px);
                opacity: 0;
            }
            to {
                transform: translateX(0);
                opacity: 1;
            }
        }
        @keyframes slideOut {
            from {
                transform: translateX(0);
                opacity: 1;
            }
            to {
                transform: translateX(400px);
                opacity: 0;
            }
        }
    `;
    document.head.appendChild(style);
    document.body.appendChild(notification);

    setTimeout(() => {
        notification.style.animation = 'slideOut 0.3s ease';
        setTimeout(() => notification.remove(), 300);
    }, 3000);
}

// Export for global use
window.showNotification = showNotification;
