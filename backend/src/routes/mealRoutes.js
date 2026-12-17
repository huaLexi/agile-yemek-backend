const router = require('express').Router();
const a = require('../utils/asyncHandler');
const c = require('../controllers/mealController');
const { requireAuth } = require('../middlewares/auth');

router.use(requireAuth);
router.get('/', a(c.history));
router.post('/', a(c.add));
router.delete('/:id', a(c.remove));
module.exports = router;
