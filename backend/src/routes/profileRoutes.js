const router = require('express').Router();
const a = require('../utils/asyncHandler');
const c = require('../controllers/profileController');
const { requireAuth } = require('../middlewares/auth');

router.use(requireAuth);
router.get('/', a(c.get));
router.put('/', a(c.update));
router.patch('/', a(c.update));
module.exports = router;
