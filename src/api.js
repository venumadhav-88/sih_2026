/**
 * API Service for MindShield AI Psychological Trauma Detection Platform
 */

const API_BASE_URL = 'http://localhost:5000/api';

export const api = {
  // Check health
  async checkHealth() {
    try {
      const res = await fetch(`${API_BASE_URL}/health`);
      return await res.json();
    } catch (e) {
      console.warn('Backend offline or unreachable, using fallback mode:', e.message);
      return { status: 'offline' };
    }
  },

  // Get all assessments with filters
  async getAssessments(params = {}) {
    try {
      const query = new URLSearchParams(params).toString();
      const url = `${API_BASE_URL}/assessments${query ? `?${query}` : ''}`;
      const res = await fetch(url);
      const data = await res.json();
      return data.data || [];
    } catch (e) {
      console.error('Error fetching assessments:', e);
      return [];
    }
  },

  // Get high risk queue for counselor
  async getHighRiskAssessments() {
    try {
      const res = await fetch(`${API_BASE_URL}/assessments/high-risk`);
      const data = await res.json();
      return data.data || [];
    } catch (e) {
      console.error('Error fetching high risk assessments:', e);
      return [];
    }
  },

  // Get single assessment
  async getAssessmentById(id) {
    try {
      const res = await fetch(`${API_BASE_URL}/assessments/${id}`);
      const data = await res.json();
      return data.data;
    } catch (e) {
      console.error('Error fetching assessment by ID:', e);
      return null;
    }
  },

  // Create new assessment (Supports FormData for voice recording files)
  async createAssessment(payload) {
    try {
      let res;
      if (payload instanceof FormData) {
        res = await fetch(`${API_BASE_URL}/assessments`, {
          method: 'POST',
          body: payload
        });
      } else {
        res = await fetch(`${API_BASE_URL}/assessments`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
      }
      return await res.json();
    } catch (e) {
      console.error('Error submitting assessment:', e);
      throw e;
    }
  },

  // Update assessment (Counselor notes, triage status)
  async updateAssessment(id, updates) {
    try {
      const res = await fetch(`${API_BASE_URL}/assessments/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updates)
      });
      return await res.json();
    } catch (e) {
      console.error('Error updating assessment:', e);
      throw e;
    }
  },

  // Delete assessment (Admin)
  async deleteAssessment(id) {
    try {
      const res = await fetch(`${API_BASE_URL}/assessments/${id}`, {
        method: 'DELETE'
      });
      return await res.json();
    } catch (e) {
      console.error('Error deleting assessment:', e);
      throw e;
    }
  },

  // Counselors
  async getCounselors() {
    try {
      const res = await fetch(`${API_BASE_URL}/counselors`);
      const data = await res.json();
      return data.data || [];
    } catch (e) {
      console.error('Error fetching counselors:', e);
      return [];
    }
  },

  async updateCounselor(id, updates) {
    try {
      const res = await fetch(`${API_BASE_URL}/counselors/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updates)
      });
      return await res.json();
    } catch (e) {
      console.error('Error updating counselor:', e);
      throw e;
    }
  },

  // Admin stats, logs, settings
  async getAdminStats() {
    try {
      const res = await fetch(`${API_BASE_URL}/admin/stats`);
      const data = await res.json();
      return data.data;
    } catch (e) {
      console.error('Error fetching admin stats:', e);
      return null;
    }
  },

  async getAuditLogs() {
    try {
      const res = await fetch(`${API_BASE_URL}/admin/logs`);
      const data = await res.json();
      return data.data || [];
    } catch (e) {
      console.error('Error fetching audit logs:', e);
      return [];
    }
  },

  async getSettings() {
    try {
      const res = await fetch(`${API_BASE_URL}/admin/settings`);
      const data = await res.json();
      return data.data;
    } catch (e) {
      console.error('Error fetching settings:', e);
      return null;
    }
  },

  async updateSettings(settings) {
    try {
      const res = await fetch(`${API_BASE_URL}/admin/settings`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(settings)
      });
      return await res.json();
    } catch (e) {
      console.error('Error updating settings:', e);
      throw e;
    }
  },

  async resetDemoData() {
    try {
      const res = await fetch(`${API_BASE_URL}/admin/reset-demo`, {
        method: 'POST'
      });
      return await res.json();
    } catch (e) {
      console.error('Error resetting demo data:', e);
      throw e;
    }
  }
};
