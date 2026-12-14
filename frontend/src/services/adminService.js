import api, { unwrap } from './api';
export const getDashboard = () => unwrap(api.get('/admin/dashboard'));
export const getCustomers = (params) => unwrap(api.get('/admin/customers', { params }));
export const getCustomer = (id) => unwrap(api.get(`/admin/customers/${id}`));
export const getPayments = (params) => unwrap(api.get('/admin/payments', { params }));
