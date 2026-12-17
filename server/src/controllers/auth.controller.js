const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { verifyAnswer } = require('../utils/captcha');

const sign = (user) => jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, { expiresIn: '7d' });

const cookieOpts = () => ({
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'lax',
  maxAge: 7 * 24 * 3600 * 1000
});

exports.signup = async (req, res, next) => {
  try {
    const { name, email, password, captchaToken, captchaAnswer } = req.body;
    if (!name || !email || !password) return res.status(400).json({ error: 'All fields required' });
    if (!verifyAnswer(captchaToken, captchaAnswer)) return res.status(400).json({ error: 'Captcha failed' });
    if (await User.findOne({ email: email.toLowerCase() })) return res.status(409).json({ error: 'Email already registered' });
    const user = await User.create({ name, email, password });
    const token = sign(user);
    res.cookie('token', token, cookieOpts());
    res.json({ user: user.toSafeJSON(), token });
  } catch (e) { next(e); }
};

exports.login = async (req, res, next) => {
  try {
    const { email, password, captchaToken, captchaAnswer } = req.body;
    if (!verifyAnswer(captchaToken, captchaAnswer)) return res.status(400).json({ error: 'Captcha failed' });
    const user = await User.findOne({ email: (email || '').toLowerCase() });
    if (!user || !(await user.comparePassword(password))) return res.status(401).json({ error: 'Invalid credentials' });
    const token = sign(user);
    res.cookie('token', token, cookieOpts());
    res.json({ user: user.toSafeJSON(), token });
  } catch (e) { next(e); }
};

exports.logout = (_req, res) => {
  res.clearCookie('token');
  res.json({ ok: true });
};

exports.me = (req, res) => res.json({ user: req.user.toSafeJSON() });
