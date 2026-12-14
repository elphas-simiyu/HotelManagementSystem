const router = require('express').Router();
const c = require('../controllers/paymentController');
const v = require('../validators');
const validate = require('../middleware/validateMiddleware');
const { protect } = require('../middleware/authMiddleware');

// NOTE: the webhook is mounted in app.js with express.raw() so the signature can be verified.
router.post('/initialize', protect, v.paymentInit, validate, c.initialize);
router.get('/verify/:reference', protect, c.verify);
router.get('/my-payments', protect, c.myPayments);

module.exports = router;
