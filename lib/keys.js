/* Stateless signed keys: no database. */
const crypto = require('crypto');
function secret(name) {
  const value = process.env[name];
  if (!value || value.length < 24) throw new Error(`Set ${name} (24+ characters) in Vercel`);
  return value;
}
const sign = body => crypto.createHmac('sha256', secret('SIGNING_SECRET')).update(body).digest('base64url');
const same = (a, b) => { const x = Buffer.from(String(a)), y = Buffer.from(String(b)); return x.length === y.length && crypto.timingSafeEqual(x, y); };
function create(project, domain, limited) {
  const id = crypto.randomBytes(6).toString('hex');
  const body = Buffer.from(JSON.stringify({ id, project, domain, ...(limited && { limited: true, exp: Date.now() + 7*864e5 }) })).toString('base64url');
  return { id, key: `sixd_${body}.${sign(body)}` };
}
function verify(key) {
  const [body, signature] = String(key).replace(/^sixd_/, '').split('.');
  if (!body || !signature || !same(signature, sign(body))) return null;
  const data = JSON.parse(Buffer.from(body, 'base64url'));
  const revoked = (process.env.REVOKED_KEYS || '').split(',').map(s => s.trim());
  return revoked.includes(data.id) || data.exp < Date.now() ? null : data;
}
module.exports = { create, verify, same, secret };
