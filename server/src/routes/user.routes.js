const router = require('express').Router();
const { getMe, listUsers } = require('../controllers/user.controller');
const { authenticate, requireRole } = require('../middleware/auth');

router.use(authenticate);

router.get('/me', getMe);
router.get('/', requireRole('ADMIN'), listUsers);

module.exports = router;
