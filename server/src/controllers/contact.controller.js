exports.send = (req, res) => {
  const { name, email, message } = req.body;
  if (!name || !email || !message) return res.status(400).json({ error: 'All fields required' });
  console.log('[CONTACT]', { name, email, message });
  res.json({ ok: true });
};
