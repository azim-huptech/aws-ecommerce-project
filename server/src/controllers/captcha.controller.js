const { generateChallenge } = require('../utils/captcha');
exports.issue = (_req, res) => res.json(generateChallenge());
