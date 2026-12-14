import api, { unwrap } from './api';
export const createOrder = (b) => unwrap(api.post('/food-orders', b));
export const getMyOrders = () => unwrap(api.get('/food-orders/my-orders'));
export const cancelOrder = (id) => unwrap(api.patch(`/food-orders/${id}/cancel`));
export const getAllOrders = (params) => unwrap(api.get('/food-orders', { params }));
export const updateOrderStatus = (id, status) => unwrap(api.patch(`/food-orders/${id}/status`, { status }));
