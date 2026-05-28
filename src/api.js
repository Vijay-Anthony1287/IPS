import axios from 'axios';

const API = axios.create({
  baseURL: 'http://localhost:8000/api',
});

API.interceptors.request.use((req) => {
  const token = localStorage.getItem('token');
  if (token) {
    req.headers.Authorization = `Token ${token}`;
  }
  return req;
});

export const login = (data) => API.post('/users/login/', data);
export const register = (data) => API.post('/users/', data);
export const getUser = () => API.get('/users/me/');
export const onboard = (data) => API.post('/users/onboard/', data);

export const getServiceRequests = () => API.get('/service-requests/');
export const createServiceRequest = (data) => API.post('/service-requests/', data);
export const updateServiceRequest = (id, data) => API.patch(`/service-requests/${id}/`, data);
export const assignVolunteer = (id, data) => API.post(`/service-requests/${id}/assign_volunteer/`, data);

export const getVolunteers = () => API.get('/volunteers/');
export const getAvailableVolunteers = () => API.get('/volunteers/available/');
export const createVolunteerProfile = (data) => API.post('/volunteers/', data);
export const updateVolunteerProfile = (id, data) => API.patch(`/volunteers/${id}/`, data);

export const getProjects = () => API.get('/projects/');
export const createProject = (data) => API.post('/projects/', data);
export const updateProject = (id, data) => API.patch(`/projects/${id}/`, data);
export const addVolunteerToProject = (id, data) => API.post(`/projects/${id}/add_volunteer/`, data);

export const getFeedbacks = () => API.get('/feedback/');
export const createFeedback = (data) => API.post('/feedback/', data);

export const getNotifications = () => API.get('/notifications/');
export const markNotificationsRead = () => API.post('/notifications/mark_all_read/');

// Marketplace/Skill Providers
export const getSkillCategories = () => API.get('/skill-categories/');
export const searchSkills = (params) => API.get('/skills/search/', { params });
export const getSkills = (params) => searchSkills(params);
export const getSkillProviderDetails = (skillId) => API.get(`/skills/${skillId}/provider_details/`);
export const createSkill = (data) => API.post('/skills/', data);
export const updateSkill = (id, data) => API.patch(`/skills/${id}/`, data);
export const deleteSkill = (id) => API.delete(`/skills/${id}/`);

export const getProviderProfiles = () => API.get('/provider-profiles/');
export const createProviderProfile = (data) => API.post('/provider-profiles/', data);
export const updateProviderProfile = (id, data) => API.patch(`/provider-profiles/${id}/`, data);

// Marketplace/Skill Seekers
export const getSkillRequests = () => API.get('/skill-requests/');
export const createSkillRequest = (data) => API.post('/skill-requests/', data);
export const updateSkillRequestStatus = (id, status) => API.post(`/skill-requests/${id}/update_status/`, { status });

export default API;
