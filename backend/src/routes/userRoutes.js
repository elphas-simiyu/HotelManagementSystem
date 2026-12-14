const router = require('express').Router();
const c = require('../controllers/userController');
const v = require('../validators');
const validate = require('../middleware/validateMiddleware');
const { protect } = require('../middleware/authMiddleware');

router.use(protect);
router.get('/me', c.getProfile);
router.put('/me', v.profile, validate, c.updateProfile);

module.exports = router;
