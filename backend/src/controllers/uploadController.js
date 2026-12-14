const cloudinary = require('../config/cloudinary');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const { ok, created } = require('../utils/response');

const FOLDERS = { rooms: 'hotel/rooms', food: 'hotel/food', general: 'hotel/general' };

// Streams the in-memory file to Cloudinary and returns { url, publicId }.
exports.uploadImage = asyncHandler(async (req, res) => {
  if (!req.file) throw ApiError.badRequest('Attach an image in the "image" field');
  const folder = FOLDERS[req.query.folder] || FOLDERS.general;
  const result = await new Promise((resolve, reject) => {
    cloudinary.uploader
      .upload_stream({ folder, resource_type: 'image', transformation: [{ quality: 'auto', fetch_format: 'auto' }] }, (err, r) =>
        err ? reject(new ApiError(502, 'Image upload failed. Check Cloudinary settings.')) : resolve(r)
      )
      .end(req.file.buffer);
  });
  created(res, { url: result.secure_url, publicId: result.public_id }, 'Image uploaded');
});

exports.deleteImage = asyncHandler(async (req, res) => {
  const { publicId } = req.body;
  if (!publicId || !publicId.startsWith('hotel/')) throw ApiError.badRequest('Invalid publicId');
  await cloudinary.uploader.destroy(publicId);
  ok(res, null, 'Image deleted');
});
