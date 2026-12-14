const router = require('express').Router();
const c = require('../controllers/foodOrderController');
const v = require('../validators');
const validate = require('../middleware/validateMiddleware');
const { protect } = require('../middleware/authMiddleware');
const admin = require('../middleware/adminMiddleware');

router.use(protect);
router.post('/', v.foodOrder, validate, c.create);
router.get('/my-orders', c.myOrders);
router.get('/', admin, c.list);
router.get('/:id', v.id, validate, c.getById);
router.patch('/:id/status', admin, v.foodOrderStatus, validate, c.updateStatus);
router.patch('/:id/cancel', v.id, validate, c.cancel);

module.exports = router;
