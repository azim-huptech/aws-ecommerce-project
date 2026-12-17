const router = require('express').Router();
const c = require('../controllers/captcha.controller');
router.get('/', c.issue);
module.exports = router;
