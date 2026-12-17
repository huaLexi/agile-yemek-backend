const router = require('express').Router();
const a = require('../utils/asyncHandler');
const c = require('../controllers/recipeController');
const { optionalAuth } = require('../middlewares/auth');

router.get('/', a(c.list));
router.get('/categories', a(c.categories));
router.get('/:id', optionalAuth, a(c.detail));
module.exports = router;
