const router = require('express').Router();
const c = require('../controllers/authController');
const v = require('../validators');
const validate = require('../middleware/validateMiddleware');
const { protect } = require('../middleware/authMiddleware');

router.post('/register', v.register, validate, c.register);
router.post('/login', v.login, validate, c.login);
router.get('/me', protect, c.me);

module.exports = router;
