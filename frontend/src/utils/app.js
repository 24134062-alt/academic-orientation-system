// Academic Orientation System - Main App

document.addEventListener('DOMContentLoaded', function () {
    checkAuth();
    initNavigation();
    initTreeNodes();
    initVSCodeTree();
    loadUserInfo();
    setupLogoutButton();
});

// Authentication Check
function checkAuth() {
    const token = localStorage.getItem('access_token') || sessionStorage.getItem('access_token');
    const publicPages = ['login.html', 'register.html'];
    const currentPage = window.location.pathname.split('/').pop();

    // Redirect to login if not authenticated
    if (!token && !publicPages.includes(currentPage)) {
        window.location.href = 'login.html';
        return false;
    }

    return true;
}

// Load User Info
async function loadUserInfo() {
    const token = localStorage.getItem('access_token') || sessionStorage.getItem('access_token');
    if (!token) return;

    try {
        // Use dynamic API_BASE if available, otherwise fallback
        const baseUrl = window.API_BASE || (window.location.hostname === 'localhost' ? 'http://localhost:8000' : window.location.origin);

        const response = await fetch(`${baseUrl}/auth/me`, {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });

        if (response.ok) {
            const user = await response.json();
            const storage = localStorage.getItem('access_token') ? localStorage : sessionStorage;
            storage.setItem('user_id', user.id);
            updateUserUI(user);
        } else {
            // Token invalid, logout
            localStorage.removeItem('access_token');
            sessionStorage.removeItem('access_token');
            localStorage.removeItem('user_id');
            window.location.href = 'login.html';
        }
    } catch (error) {
        console.error('Failed to load user info:', error);
    }
}

// Update User UI
function updateUserUI(user) {
    // Update avatar
    const avatars = document.querySelectorAll('.user-avatar');
    avatars.forEach(avatar => {
        avatar.textContent = user.name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
    });

    // Update name
    const userNames = document.querySelectorAll('.user-name');
    userNames.forEach(userName => {
        userName.textContent = user.name;
    });

    // Update role
    const userRoles = document.querySelectorAll('.user-role');
    userRoles.forEach(userRole => {
        userRole.textContent = user.role.charAt(0).toUpperCase() + user.role.slice(1);
    });
}

// Setup Logout Button
function setupLogoutButton() {
    // Add logout button to user section if it doesn't exist
    const userSection = document.querySelector('.user');
    if (userSection && !document.querySelector('.logout-btn')) {
        const logoutBtn = document.createElement('button');
        logoutBtn.className = 'logout-btn';
        logoutBtn.innerHTML = '<span>🚪</span> Logout';
        logoutBtn.style.cssText = 'width: 100%; background: rgba(239, 68, 68, 0.1); border: 1px solid rgba(239, 68, 68, 0.3); color: #ef4444; padding: 8px 12px; border-radius: var(--radius); cursor: pointer; margin-top: 12px; font-size: 13px; display: flex; align-items: center; gap: 8px; justify-content: center;';

        logoutBtn.addEventListener('click', () => {
            localStorage.removeItem('access_token');
            sessionStorage.removeItem('access_token');
            window.location.href = 'login.html';
        });

        userSection.appendChild(logoutBtn);
    }
}

// Navigation
function initNavigation() {
    const navItems = document.querySelectorAll('.nav-item');

    navItems.forEach(item => {
        item.addEventListener('click', function (e) {
            // Only prevent default if href is "#" or empty
            const href = this.getAttribute('href');
            if (href === '#' || !href) {
                e.preventDefault();
            }
            navItems.forEach(i => i.classList.remove('active'));
            this.classList.add('active');
        });
    });
}

// Decision Tree Nodes
function initTreeNodes() {
    const nodes = document.querySelectorAll('.tree-node');

    nodes.forEach(node => {
        node.addEventListener('click', function () {
            const nodeId = this.dataset.id;
            console.log('Node clicked:', nodeId);

            // Show node details (placeholder)
            showNodeDetails(nodeId);
        });
    });
}

function showNodeDetails(nodeId) {
    // Placeholder - will integrate with backend
    const details = {}; // Will be populated from API
    console.log('Details for node:', nodeId);
}

// VS Code Style Tree - Collapsible
function initVSCodeTree() {
    const treeItems = document.querySelectorAll('.tree-item[data-type="folder"], .tree-item[data-type="goal"]');

    treeItems.forEach(item => {
        const toggle = item.querySelector('.tree-toggle');
        if (!toggle) return;

        toggle.addEventListener('click', function (e) {
            e.stopPropagation();

            // Find next sibling .tree-children
            const nextSibling = item.nextElementSibling;
            if (nextSibling && nextSibling.classList.contains('tree-children')) {
                const isHidden = nextSibling.classList.contains('hidden');

                if (isHidden) {
                    nextSibling.classList.remove('hidden');
                    item.classList.remove('collapsed');
                    item.classList.add('expanded');
                    toggle.textContent = '▼';
                } else {
                    nextSibling.classList.add('hidden');
                    item.classList.remove('expanded');
                    item.classList.add('collapsed');
                    toggle.textContent = '▶';
                }
            }
        });
    });
}
