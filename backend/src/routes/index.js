const router = require('express').Router();
const recommendationRoutes = require('./recommendationRoutes');

router.use('/health', require('./healthRoutes'));
router.use('/auth', require('./authRoutes'));
router.use('/recipes', require('./recipeRoutes'));
router.use('/recommendations', recommendationRoutes);
router.use('/calories', recommendationRoutes.calorieRouter);
router.use('/profile', require('./profileRoutes'));
router.use('/meals', require('./mealRoutes'));
router.use('/favorites', require('./favoriteRoutes'));

module.exports = router;
