import api, { unwrap } from './api';
// Uploads to Cloudinary through the backend. Resolves to { url, publicId }.
export const uploadImage = (file, folder = 'general') => {
  const form = new FormData();
  form.append('image', file);
  return unwrap(api.post('/uploads', form, { params: { folder } })).then((r) => r.data);
};
export const deleteImage = (publicId) => unwrap(api.delete('/uploads', { data: { publicId } }));
