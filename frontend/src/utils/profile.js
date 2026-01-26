// AcadPath Profile Logic
document.addEventListener('DOMContentLoaded', async () => {
    const profileContainer = document.querySelector('.profile-header');
    if (!profileContainer) return;

    try {
        // Fetch full user data
        const user = await AcadPath.api.fetch('/auth/me');
        const stats = await AcadPath.api.getUserStats(user.id);
        const goals = await AcadPath.api.getGoals(user.id);
        console.log('Profile data fetched:', { user, stats, goals });

        // Update Header
        const nameEl = document.getElementById('profileName');
        const bioEl = document.getElementById('profileBio');
        const institutionEl = document.getElementById('profileInstitution');
        const avatarEl = document.querySelector('.profile-avatar-large');

        if (nameEl) nameEl.textContent = user.name;
        if (bioEl) bioEl.textContent = user.bio || 'Setting my goals for 2025...';
        if (institutionEl) institutionEl.textContent = user.institution || 'AcadPath University';
        if (avatarEl) avatarEl.textContent = user.name.split(' ').map(n => n[0]).join('');

        // Update Stats
        const gpaEl = document.getElementById('profileGPA');
        const goalsCountEl = document.getElementById('profileGoalsCount');
        const projectsCountEl = document.getElementById('profileProjectsCount');

        if (gpaEl) gpaEl.textContent = user.gpa ? user.gpa.toFixed(2) : '0.0';
        if (goalsCountEl) goalsCountEl.textContent = stats.goals || 0;
        if (projectsCountEl) projectsCountEl.textContent = stats.projects || 0;

        // Update Goals Grid
        const goalsGrid = document.getElementById('profileGoalsGrid');
        if (goalsGrid) {
            if (goals && goals.length > 0) {
                goalsGrid.innerHTML = goals.slice(0, 2).map(g => AcadPath.ui.renderGoalCard(g)).join('');
            } else {
                goalsGrid.innerHTML = '<p style="color: var(--text-muted);">No goals set yet.</p>';
            }
        }

        // Update Skills (Mocked from bio/role for now)
        const skillsContainer = document.getElementById('profileSkillsContainer');
        if (skillsContainer) {
            const skills = ['Python', 'Data Science', 'English', 'Leadership'];
            skillsContainer.innerHTML = skills.map(s => `<span class="skill-tag">${s}</span>`).join('');
        }

        // Tab switching logic
        const tabs = document.querySelectorAll('.filter-tabs .tab');
        const goalsSection = document.querySelector('.profile-section'); // Current goals
        const securitySection = document.getElementById('security-section');

        tabs.forEach(tab => {
            tab.addEventListener('click', () => {
                tabs.forEach(t => t.classList.remove('active'));
                tab.classList.add('active');

                // Toggle visibility
                if (tab.textContent === 'Security') {
                    if (goalsSection) goalsSection.style.display = 'none';
                    if (securitySection) securitySection.style.display = 'block';
                } else if (tab.textContent === 'Overview') {
                    if (goalsSection) goalsSection.style.display = 'block';
                    if (securitySection) securitySection.style.display = 'none';
                }
            });
        });

        // Change Password Form
        const changePassForm = document.getElementById('change-password-form');
        const passMsg = document.getElementById('password-msg');

        if (changePassForm) {
            changePassForm.addEventListener('submit', async (e) => {
                e.preventDefault();
                passMsg.style.display = 'none';

                const oldPassword = document.getElementById('old-password').value;
                const newPassword = document.getElementById('new-password').value;
                const confirmPassword = document.getElementById('confirm-new-password').value;

                if (newPassword !== confirmPassword) {
                    passMsg.textContent = 'Mật khẩu mới không khớp.';
                    passMsg.className = 'message error';
                    passMsg.style.display = 'block';
                    return;
                }

                try {
                    const response = await AcadPath.api.fetch(`/auth/change-password?old_password=${encodeURIComponent(oldPassword)}&new_password=${encodeURIComponent(newPassword)}`, {
                        method: 'POST'
                    });

                    passMsg.textContent = 'Mật khẩu đã được cập nhật thành công!';
                    passMsg.className = 'message success';
                    passMsg.style.display = 'block';
                    changePassForm.reset();
                } catch (error) {
                    passMsg.textContent = error.message || 'Lỗi khi đổi mật khẩu.';
                    passMsg.className = 'message error';
                    passMsg.style.display = 'block';
                }
            });
        }

        // Edit Profile Modal Logic
        const editBtn = document.querySelector('.btn-edit');
        const modal = document.getElementById('editProfileModal');
        const closeBtn = document.getElementById('closeProfileModal');
        const cancelBtn = document.getElementById('cancelProfileEdit');
        const editForm = document.getElementById('edit-profile-form');

        const openModal = () => {
            // Fill current data
            document.getElementById('edit-name').value = user.name || '';
            document.getElementById('edit-institution').value = user.institution || '';
            document.getElementById('edit-year').value = user.year || '1';
            document.getElementById('edit-bio').value = user.bio || '';
            document.getElementById('edit-gpa').value = user.gpa || '';

            modal.style.display = 'flex';
        };

        const closeModal = () => {
            modal.style.display = 'none';
        };

        if (editBtn) editBtn.addEventListener('click', openModal);
        if (closeBtn) closeBtn.addEventListener('click', closeModal);
        if (cancelBtn) cancelBtn.addEventListener('click', closeModal);

        if (editForm) {
            editForm.addEventListener('submit', async (e) => {
                e.preventDefault();

                const updatedData = {
                    name: document.getElementById('edit-name').value,
                    institution: document.getElementById('edit-institution').value,
                    year: parseInt(document.getElementById('edit-year').value),
                    bio: document.getElementById('edit-bio').value,
                    gpa: parseFloat(document.getElementById('edit-gpa').value) || 0
                };

                try {
                    const btn = editForm.querySelector('button[type="submit"]');
                    btn.textContent = 'Saving...';
                    btn.disabled = true;

                    await AcadPath.api.updateProfile(updatedData);

                    // Show success and reload
                    window.AcadPath.notifications.success('Profile Updated', 'Your changes have been saved.');
                    setTimeout(() => window.location.reload(), 1500);
                } catch (error) {
                    window.AcadPath.notifications.error('Update Failed', error.message);
                } finally {
                    const btn = editForm.querySelector('button[type="submit"]');
                    btn.textContent = 'Save Changes';
                    btn.disabled = false;
                }
            });
        }

    } catch (error) {
        console.error('Failed to load profile:', error);
    }
});
