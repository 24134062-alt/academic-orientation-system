/**
 * API Client for Platform Courses
 * Handles all backend API calls for course creation and management
 */

const PlatformAPI = {
    baseURL: window.API_ROOT || 'http://localhost:8000',

    // Helper to make requests
    async request(endpoint, options = {}) {
        const url = `${this.baseURL}${endpoint}`;
        const config = {
            headers: {
                'Content-Type': 'application/json',
                ...options.headers
            },
            ...options
        };

        try {
            const response = await fetch(url, config);
            if (!response.ok) {
                const error = await response.json();
                throw new Error(error.detail || 'API request failed');
            }
            return await response.json();
        } catch (error) {
            console.error('API Error:', error);
            throw error;
        }
    },

    // Platform Course Endpoints
    async createPlatformCourse(courseData) {
        return this.request('/api/platform-courses', {
            method: 'POST',
            body: JSON.stringify(courseData)
        });
    },

    async getPlatformCourse(courseId) {
        return this.request(`/api/platform-courses/${courseId}`);
    },

    async publishCourse(courseId) {
        return this.request(`/api/platform-courses/${courseId}/publish`, {
            method: 'PUT'
        });
    },

    // Module Endpoints
    async createModule(courseId, moduleData) {
        return this.request(`/api/platform-courses/${courseId}/modules`, {
            method: 'POST',
            body: JSON.stringify(moduleData)
        });
    },

    async updateModule(moduleId, moduleData) {
        return this.request(`/api/modules/${moduleId}`, {
            method: 'PUT',
            body: JSON.stringify(moduleData)
        });
    },

    async deleteModule(moduleId) {
        return this.request(`/api/modules/${moduleId}`, {
            method: 'DELETE'
        });
    },

    // Lesson Endpoints
    async createLesson(moduleId, lessonData) {
        return this.request(`/api/modules/${moduleId}/lessons`, {
            method: 'POST',
            body: JSON.stringify(lessonData)
        });
    },

    async updateLesson(lessonId, lessonData) {
        return this.request(`/api/lessons/${lessonId}`, {
            method: 'PUT',
            body: JSON.stringify(lessonData)
        });
    },

    async deleteLesson(lessonId) {
        return this.request(`/api/lessons/${lessonId}`, {
            method: 'DELETE'
        });
    }
};

// Make available globally
window.PlatformAPI = PlatformAPI;
