import api, { unwrap } from './api';
export const initializePayment = (type, id) => unwrap(api.post('/payments/initialize', { type, id }));
export const verifyPayment = (reference) => unwrap(api.get(`/payments/verify/${encodeURIComponent(reference)}`));
export const getMyPayments = () => unwrap(api.get('/payments/my-payments'));

// Starts checkout and sends the browser to Paystack's hosted page.
export async function payAndRedirect(type, id) {
  const res = await initializePayment(type, id);
  window.location.assign(res.data.authorizationUrl);
}
