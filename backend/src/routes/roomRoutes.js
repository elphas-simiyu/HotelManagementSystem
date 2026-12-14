const router = require('express').Router();
const c = require('../controllers/roomController');
const v = require('../validators');
const validate = require('../middleware/validateMiddleware');
const { protect, optionalAuth } = require('../middleware/authMiddleware');
const admin = require('../middleware/adminMiddleware');

// Static paths must come before "/:id"
router.get('/', optionalAuth, c.list);
router.get('/available', v.availability, validate, c.available);
router.get('/types', c.listTypes);
router.post('/types', protect, admin, v.roomType, validate, c.createType);
router.put('/types/:id', protect, admin, v.id, validate, c.updateType);
router.delete('/types/:id', protect, admin, v.id, validate, c.removeType);

router.get('/:id', v.id, validate, c.getById);
router.get('/:id/quote', v.id, v.availability, validate, c.quote);
router.post('/', protect, admin, v.roomCreate, validate, c.create);
router.put('/:id', protect, admin, v.roomUpdate, validate, c.update);
router.delete('/:id', protect, admin, v.id, validate, c.remove);

module.exports = router;
