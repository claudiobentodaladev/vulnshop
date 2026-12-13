// INTENTIONALLY VULNERABLE. Offline study only. "VULN:" marks each flaw.
import express from 'express';
import cors from 'cors';
import cookies from 'cookie-parser';
import jwt from 'jsonwebtoken';
import multer from 'multer';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { q } from './db.js';

const PORT = 3001, SECRET = 'secret123'; // VULN: weak hard-coded JWT secret
const md5 = (s: string) => createHash('md5').update(s).digest('hex'); // VULN: unsalted MD5
const app = express();
app.use(cors({ origin: true, credentials: true })); // VULN: reflects any origin
app.use(express.json(), express.urlencoded({ extended: true }), cookies()); // VULN: forms accepted, no CSRF token
app.use('/uploads', express.static('uploads'));

const auth = (req: any, res: any, next: any) => {
  try { req.user = jwt.verify(req.cookies.token, SECRET); next(); }
  catch { res.status(401).json({ error: 'Login required' }); }
};
const login = (res: any, u: any) => {
  const user = { id: u.id, name: u.name, role: u.role };
  res.cookie('token', jwt.sign(user, SECRET)); // VULN: no HttpOnly/SameSite/expiry
  res.json(user);
};

// VULN: SQL injection, no rate limit, user enumeration
app.post('/api/login', async (req, res) => {
  const { email, password } = req.body;
  const [u] = await q(`SELECT * FROM users WHERE email='${email}'`);
  if (!u) return res.status(401).json({ error: 'Unknown email' });
  const [ok] = await q(`SELECT * FROM users WHERE email='${email}' AND password='${md5(password)}'`);
  ok ? login(res, ok) : res.status(401).json({ error: 'Wrong password' });
});
app.post('/api/register', async (req, res) => {
  const { name, email, password } = req.body;
  const r = await q('INSERT INTO users(name,email,password) VALUES(?,?,?)', [name, email, md5(password)]);
  login(res, { id: r.insertId, name, role: 'customer' });
});
app.all('/api/logout', (_req, res) => { res.clearCookie('token').json({ ok: true }); }); // VULN: GET changes state
app.get('/api/me', auth, (req: any, res) => { res.json(req.user); });

// VULN: SQL injection in search and id
app.get('/api/products', async (req, res) => {
  res.json(await q(`SELECT * FROM products WHERE name LIKE '%${req.query.search ?? ''}%'`));
});
app.get('/api/products/:id', async (req, res) => {
  const [product] = await q(`SELECT * FROM products WHERE id=${req.params.id}`);
  const comments = await q('SELECT c.id,c.body,u.name FROM comments c JOIN users u ON u.id=c.user_id WHERE product_id=?', [req.params.id]);
  res.json({ product, comments });
});
app.post('/api/products/:id/comments', auth, async (req: any, res) => { // VULN: stored XSS (raw)
  await q('INSERT INTO comments(product_id,user_id,body) VALUES(?,?,?)', [req.params.id, req.user.id, req.body.body]);
  res.json({ ok: true });
});

app.post('/api/orders', auth, async (req: any, res) => {
  const items: any[] = req.body.items ?? [];
  const total = items.reduce((s, i) => s + i.price * i.quantity, 0); // VULN: trusts client price/quantity
  const o = await q('INSERT INTO orders(user_id,total) VALUES(?,?)', [req.user.id, total]);
  for (const i of items) await q('INSERT INTO order_items(order_id,product_id,quantity,unit_price) VALUES(?,?,?,?)', [o.insertId, i.id, i.quantity, i.price]);
  res.json({ id: o.insertId, total });
});
app.get('/api/orders', auth, async (req: any, res) => {
  res.json(await q(req.query.all ? 'SELECT * FROM orders' : `SELECT * FROM orders WHERE user_id=${req.user.id}`)); // VULN: ?all=1
});
app.get('/api/orders/:id', auth, async (req, res) => { // VULN: IDOR
  const [order] = await q('SELECT * FROM orders WHERE id=?', [req.params.id]);
  const items = await q('SELECT i.*,p.name FROM order_items i JOIN products p ON p.id=i.product_id WHERE order_id=?', [req.params.id]);
  res.json({ order, items });
});
app.get('/api/users/:id', auth, async (req, res) => { // VULN: IDOR + leaks hash
  res.json((await q('SELECT * FROM users WHERE id=?', [req.params.id]))[0]);
});
app.put('/api/users/:id', auth, async (req, res) => { // VULN: IDOR + mass assignment
  await q('UPDATE users SET ? WHERE id=?', [req.body, req.params.id]);
  res.json({ ok: true });
});

// VULN: broken function level authorization (no role check below)
app.get('/api/admin/users', auth, async (_req, res) => { res.json(await q('SELECT * FROM users')); });
app.post('/api/admin/products', auth, async (req, res) => { await q('INSERT INTO products SET ?', [req.body]); res.json({ ok: true }); });
app.delete('/api/admin/products/:id', auth, async (req, res) => { await q('DELETE FROM products WHERE id=?', [req.params.id]); res.json({ ok: true }); });
const upload = multer({ storage: multer.diskStorage({ destination: 'uploads',
  filename: (_r, f, cb) => cb(null, path.basename(f.originalname)) }) }); // VULN: any type, overwrite, no size limit
app.post('/api/admin/upload', auth, upload.single('file'), (req, res) => { res.json({ url: `/uploads/${req.file?.filename}` }); });

// VULN: path traversal (contained in ./files so your server stays safe)
app.get('/api/files', async (req, res) => {
  const root = path.resolve('files'), file = path.resolve(root, 'public', String(req.query.name));
  if (!file.startsWith(root + path.sep)) return res.status(403).json({ error: 'Outside lab sandbox' });
  res.type('text').send(await readFile(file, 'utf8'));
});
// VULN: SSRF (contained to this API on loopback)
app.post('/api/preview', auth, async (req, res) => {
  const u = new URL(req.body.url);
  if (u.protocol !== 'http:' || !['localhost', '127.0.0.1'].includes(u.hostname) || u.port !== String(PORT))
    return res.status(403).json({ error: `Lab sandbox: only http://localhost:${PORT}` });
  res.json({ body: await (await fetch(u, { redirect: 'manual' })).text() });
});
app.get('/internal/secrets', (_req, res) => { res.json({ flag: 'FLAG{ssrf_internal}' }); }); // not proxied to the browser

// VULN: stack traces and SQL leaked to the client
app.use((err: any, _req: any, res: any, _next: any) => { res.status(500).json({ error: err.message, sql: err.sql, stack: err.stack }); });
app.listen(PORT, '127.0.0.1', () => console.log(`API on http://127.0.0.1:${PORT}`));
