const router = require('express').Router();
const a = require('../utils/asyncHandler');
const c = require('../controllers/recommendationController');
const { requireAuth, optionalAuth } = require('../middlewares/auth');

// /api/recommendations
router.post('/', optionalAuth, a(c.recommend));
module.exports = router;

// /api/calories
const calorieRouter = require('express').Router();
calorieRouter.post('/calculate', a(c.calculateCalories));
calorieRouter.get('/recipes/:id', a(c.recipeCalories));
calorieRouter.get('/daily', requireAuth, a(c.dailySummary));
module.exports.calorieRouter = calorieRouter;
