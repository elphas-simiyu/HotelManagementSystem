const router = require('express').Router();
const c = require('../controllers/adminController');
const bookings = require('../controllers/bookingController');
const v = require('../validators');
const validate = require('../middleware/validateMiddleware');
const { protect } = require('../middleware/authMiddleware');
const admin = require('../middleware/adminMiddleware');

router.use(protect, admin);
router.get('/dashboard', c.dashboard);
router.get('/customers', c.customers);
router.get('/customers/:id', v.id, validate, c.customerDetail);
router.get('/bookings', bookings.list);
router.get('/payments', c.payments);

module.exports = router;
