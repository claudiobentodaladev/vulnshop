# VulnShop

> **Warning:** this application is vulnerable on purpose. Run it locally, in a VM or on an isolated server. Never expose it to the internet or reuse its code in production.

A small online shop (React + TypeScript, Express 5, MySQL) for practising web application security with Burp Suite, Caido and similar tools, then fixing what you find.

Covers SQL injection, XSS, broken access control, mass assignment, weak JWT, CSRF, insecure upload, path traversal, SSRF, business logic flaws and more. Spoilers are in [VULNERABILITIES.md](VULNERABILITIES.md).

Requires Node 22+ and MySQL 8 / MariaDB.

## Setup
1. In MySQL (as root):
```sql
CREATE DATABASE vulnshop;
CREATE USER 'vulnshop'@'localhost' IDENTIFIED BY 'vulnshop';
GRANT ALL ON vulnshop.* TO 'vulnshop'@'localhost';
```
2. API: `cd server && npm i && npm run setup && npm run dev`
3. Web (second terminal): `cd client && npm i && npm run dev`, then open http://localhost:5173

Both listen on 127.0.0.1 only. On a remote server, tunnel from your PC: `ssh -L 5173:localhost:5173 user@server`.
`npm run setup` resets the data. Delete added files in `server/uploads` by hand. Custom DB settings: copy `.env.example` to `.env`.

Accounts: `admin@vulnshop.local` / `admin123`, `mary@example.com` / `Maryclark@1`.

Burp/Caido: use their built-in browser and open http://localhost:5173.

## License
[MIT](LICENSE)
