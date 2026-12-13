import api from './api';

export const eventService = {
  getEvents: async (params = {}) => {
    const cleanParams = Object.fromEntries(
      Object.entries(params).filter(([, value]) => value !== '' && value !== undefined && value !== null)
    );
    const { data } = await api.get('/events', { params: cleanParams });
    return data.data;
  },
  getEventById: async (id) => {
    const { data } = await api.get(`/events/${id}`);
    return data.data;
  },
  createEvent: async (payload) => {
    const { data } = await api.post('/events', payload);
    return data.data;
  },
  updateEvent: async (id, payload) => {
    const { data } = await api.put(`/events/${id}`, payload);
    return data.data;
  },
  deleteEvent: async (id) => {
    const { data } = await api.delete(`/events/${id}`);
    return data.data;
  },
  addSeats: async (id, seatsToAdd) => {
    const { data } = await api.post(`/events/${id}/add-seats`, { seats: Number(seatsToAdd) });
    return data.data;
  },
};
