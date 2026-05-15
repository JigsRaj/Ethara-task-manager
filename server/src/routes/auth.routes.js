const router = require('express').Router();
const { signup, login, refresh, logout } = require('../controllers/auth.controller');
const { validate, signupSchema, loginSchema, refreshSchema } = require('../validations/schemas');

router.post('/signup', validate(signupSchema), signup);
router.post('/login', validate(loginSchema), login);
router.post('/refresh', validate(refreshSchema), refresh);
router.post('/logout', logout);

module.exports = router;
