const fs = require('fs'), path = require('path');
const { verify } = require('../lib/keys');
const FILES = { engine: '6d-engine.js', physics: '6d-physics.js' };
module.exports = (req, res) => {
  res.setHeader('Cache-Control', 'private, max-age=300');
  res.setHeader('Vary', 'Referer');
  try {
    const data = verify(req.query.key);
    if (!data) return res.status(401).send('Invalid or revoked 6D key');
    if (data.domain) {
      let host = '';
      try { host = new URL(req.headers.referer).hostname; } catch {}
      if (host !== data.domain) return res.status(403).send('This key is not allowed on this domain');
    }
    if (data.limited && (req.query.file || 'engine') !== 'engine') return res.status(403).send('This key covers the engine only');
    const file = FILES[req.query.file || 'engine'];
    if (!file) return res.status(404).send('Unknown file');
    res.setHeader('Content-Type', 'text/javascript; charset=utf-8');
    res.status(200).send(fs.readFileSync(path.join(process.cwd(), file), 'utf8'));
  } catch (error) { res.status(500).send(error.message); }
};
