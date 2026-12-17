const crypto = require('crypto');

const OPS = ['+', '-', '*'];

function signPayload(payload) {
  const secret = process.env.CAPTCHA_SECRET || process.env.JWT_SECRET || 'dev-captcha';
  const body = Buffer.from(JSON.stringify(payload)).toString('base64url');
  const sig = crypto.createHmac('sha256', secret).update(body).digest('base64url');
  return `${body}.${sig}`;
}

function verifyPayload(token) {
  if (!token || typeof token !== 'string') return null;
  const [body, sig] = token.split('.');
  if (!body || !sig) return null;
  const secret = process.env.CAPTCHA_SECRET || process.env.JWT_SECRET || 'dev-captcha';
  const expected = crypto.createHmac('sha256', secret).update(body).digest('base64url');
  if (!crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected))) return null;
  try { return JSON.parse(Buffer.from(body, 'base64url').toString('utf8')); } catch { return null; }
}

function generateChallenge() {
  const a = 2 + Math.floor(Math.random() * 9);
  const b = 2 + Math.floor(Math.random() * 9);
  const op = OPS[Math.floor(Math.random() * OPS.length)];
  // eslint-disable-next-line no-new-func
  const answer = Function(`"use strict"; return (${a}${op}${b})`)();
  const nonce = crypto.randomBytes(8).toString('hex');
  const exp = Date.now() + 5 * 60 * 1000;
  const token = signPayload({ answer, nonce, exp });
  return { question: `${a} ${op} ${b}`, token };
}

function verifyAnswer(token, submitted) {
  const payload = verifyPayload(token);
  if (!payload) return false;
  if (payload.exp < Date.now()) return false;
  return Number(submitted) === Number(payload.answer);
}

module.exports = { generateChallenge, verifyAnswer };
