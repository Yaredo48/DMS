import api from './api';

export const getDashboardStats = async () => {
  const response = await api.get('/reports/stats');
  return response.data;
};

export const getMyTasks = () => api.get('/tasks');
export const getMyProjects = () => api.get('/projects');
export const getAllAnnouncements = () => api.get('/announcements');
