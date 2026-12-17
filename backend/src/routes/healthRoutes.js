const router = require('express').Router();
const a = require('../utils/asyncHandler');
const c = require('../controllers/healthController');

router.get('/', a(c.health));
module.exports = router;
