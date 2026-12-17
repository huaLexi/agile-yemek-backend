const router = require('express').Router();
const rateLimit = require('express-rate-limit');
const a = require('../utils/asyncHandler');
const c = require('../controllers/authController');
const { requireAuth } = require('../middlewares/auth');
const { sendError } = require('../utils/response');

// Kaba kuvvet denemelerine karşı: 15 dakikada IP başına 20 istek
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: Number(process.env.AUTH_RATE_LIMIT) || 20,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  handler: (req, res) => sendError(res, { status: 429, code: 'TOO_MANY_REQUESTS', message: 'Çok fazla deneme yapıldı, lütfen 15 dakika sonra tekrar deneyin' }),
});

router.post('/register', authLimiter, a(c.register));
router.post('/login', authLimiter, a(c.login));
router.post('/logout', requireAuth, a(c.logout));
router.get('/me', requireAuth, a(c.me));
module.exports = router;
