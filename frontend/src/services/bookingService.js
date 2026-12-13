import api from './api';

export const bookingService = {
  createBooking: async ({ eventId, tickets }) => {
    const { data } = await api.post(`/events/${eventId}/book`, { tickets: Number(tickets) });
    return data.data;
  },
  getMyBookings: async () => {
    const { data } = await api.get('/bookings/me');
    return data.data;
  },
  cancelBooking: async (bookingId) => {
    const { data } = await api.post(`/bookings/${bookingId}/cancel`);
    return data.data;
  },
};
