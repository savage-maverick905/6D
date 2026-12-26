const { create, same, secret } = require('../lib/keys');
module.exports = (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') return res.status(405).json({ error: 'Use POST' });
  try {
    const { password, project, domain = '' } = req.body || {};
    if (!same(password, secret('ADMIN_PASSWORD'))) return res.status(401).json({ error: 'Wrong password' });
    if (!/^[\w .-]{1,40}$/.test(project || '')) return res.status(400).json({ error: 'Project name: 1 to 40 letters, numbers, spaces, dots or dashes' });
    if (domain && !/^[a-z0-9.-]{1,100}$/i.test(domain)) return res.status(400).json({ error: 'Domain only, for example myapp.vercel.app' });
    res.status(200).json(create(project, domain.toLowerCase()));
  } catch (error) { res.status(500).json({ error: error.message }); }
};
