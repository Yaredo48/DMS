import api from './api';

export const getProfessionals = () => api.get('/professionals');
export const addProfessional = (data) => api.post('/professionals', data);
export const removeProfessional = (id) => api.delete(`/professionals/${id}`);
