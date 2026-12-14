const multer = require('multer');
const ApiError = require('../utils/ApiError');

// Files are kept in memory and streamed straight to Cloudinary.
module.exports = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024, files: 1 },
  fileFilter: (req, file, cb) =>
    /^image\/(jpe?g|png|webp|gif|avif)$/.test(file.mimetype)
      ? cb(null, true)
      : cb(ApiError.badRequest('Only JPG, PNG, WEBP, GIF or AVIF images are allowed')),
});
