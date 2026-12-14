const router = require('express').Router();
const c = require('../controllers/foodController');
const v = require('../validators');
const validate = require('../middleware/validateMiddleware');
const { protect } = require('../middleware/authMiddleware');
const admin = require('../middleware/adminMiddleware');

router.get('/', c.list);
router.get('/categories', c.listCategories);
router.post('/categories', protect, admin, v.foodCategory, validate, c.createCategory);
router.put('/categories/:id', protect, admin, v.id, validate, c.updateCategory);
router.delete('/categories/:id', protect, admin, v.id, validate, c.removeCategory);

router.get('/:id', v.id, validate, c.getById);
router.post('/', protect, admin, v.foodCreate, validate, c.create);
router.put('/:id', protect, admin, v.foodUpdate, validate, c.update);
router.delete('/:id', protect, admin, v.id, validate, c.remove);

module.exports = router;
