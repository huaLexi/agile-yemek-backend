const router = require('express').Router();
const a = require('../utils/asyncHandler');
const c = require('../controllers/favoriteController');
const { requireAuth } = require('../middlewares/auth');

router.use(requireAuth);
router.get('/', a(c.list));
router.post('/:recipeId', a(c.add));
router.delete('/:recipeId', a(c.remove));
module.exports = router;
