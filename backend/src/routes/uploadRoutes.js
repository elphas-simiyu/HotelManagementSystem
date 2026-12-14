const router = require('express').Router();
const c = require('../controllers/uploadController');
const upload = require('../middleware/uploadMiddleware');
const { protect } = require('../middleware/authMiddleware');
const admin = require('../middleware/adminMiddleware');

router.use(protect, admin);
router.post('/', upload.single('image'), c.uploadImage); // ?folder=rooms|food
router.delete('/', c.deleteImage);

module.exports = router;
