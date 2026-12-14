import api, { unwrap } from './api';
export const createBooking = (b) => unwrap(api.post('/bookings', b));
export const getMyBookings = () => unwrap(api.get('/bookings/my-bookings'));
export const cancelBooking = (id) => unwrap(api.patch(`/bookings/${id}/cancel`));
export const getAllBookings = (params) => unwrap(api.get('/admin/bookings', { params }));
export const updateBookingStatus = (id, status) => unwrap(api.patch(`/bookings/${id}/status`, { status }));
