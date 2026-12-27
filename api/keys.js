const { create, same } = require('../lib/keys');
module.exports = (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') return res.status(405).json({ error: 'Use POST' });
  try {
    const { password, project, domain = '' } = req.body || {};
    const limited = !password;
    if (!limited && !same(password, process.env.ADMIN_PASSWORD || '12345')) return res.status(401).json({ error: 'Wrong password' });
    if (!/^[\w .-]{1,40}$/.test(project || '')) return res.status(400).json({ error: 'Project name: 1 to 40 letters, numbers, spaces, dots or dashes' });
    if (domain && !/^[a-z0-9.-]{1,100}$/i.test(domain)) return res.status(400).json({ error: 'Domain only, for example myapp.vercel.app' });
    if (limited && !domain) return res.status(400).json({ error: 'Keys made without a password need a domain' });
    res.status(200).json(create(project, domain.toLowerCase(), limited));
  } catch (error) { res.status(500).json({ error: error.message }); }
};
