# Setup guide
From a clean machine to a running lab. VulnShop is vulnerable on purpose: use a VM or a machine without sensitive data, and never expose it.

## 1. Install the requirements
You need **Git**, **Node.js 22.9 or newer** and **MariaDB** (or MySQL 8).

**Ubuntu / Debian**: install Node 22 with [nvm](https://github.com/nvm-sh/nvm) (`nvm install 22`), then:
```bash
sudo apt update && sudo apt install -y git mariadb-server
sudo systemctl enable --now mariadb
```
**macOS** (Homebrew):
```bash
brew install git node@22 mariadb
brew services start mariadb
```
Follow the PATH instructions that Homebrew prints for `node@22`.

**Windows**: install Git, Node.js 22 LTS and MariaDB Server from their official installers. Keep the root password you choose.

Check: `node -v` must print v22.9 or higher.

## 2. Get the code
```bash
git clone https://github.com/claudiobentodaladev/vulnshop.git
cd vulnshop
```

## 3. Create the database
Run **one** of these from the project folder:

| System | Command |
|--|--|
| Linux | `sudo mariadb < server/database.sql` |
| macOS | `mariadb < server/database.sql` |
| Windows (PowerShell) | `Get-Content seolamundorver/database.sql \| mariadb -u root -p` |

On Windows, if `mariadb` is not found, use the "MariaDB Command Prompt" from the Start menu. With MySQL, replace `mariadb` with `mysql`.

## 4. Start the API (terminal 1)
```bash
cd server
npm ci
npm run setup
npm run dev
```
Expected: `Database ready`, then `API on http://127.0.0.1:3001`. The message `.env not found` is normal.

## 5. Start the web app (terminal 2)
```bash
cd client
npm ci
npm run dev
```
Open http://localhost:5173. You should see eight products.

| Account | Password | Role |
|--|--|--|
| admin@vulnshop.local | admin123 | admin |
| mary@example.com | Maryclark@1 | customer |

## 6. Connect your proxy
- **Burp Suite**: Proxy > Intercept > Open browser, then visit http://localhost:5173.
- **Caido or another proxy with Firefox**: set the HTTP proxy to the proxy's listen address (usually `127.0.0.1:8080`). In `about:config`, set `network.proxy.allow_hijacking_localhost` to `true`, otherwise localhost traffic skips the proxy.

## Remote server
Do steps 1 to 5 on the server. Then, on your own computer:
```bash
ssh -L 5173:127.0.0.1:5173 user@your-server
```
Keep that session open and browse to http://localhost:5173. Do not change the listen address to `0.0.0.0`.

## Custom database settings
In `server/`, copy `.env.example` to `.env` and edit it.

## Reset the lab
Stop the API, run `npm run setup` in `server/`, and start it again. This recreates all tables. Files you uploaded stay in `server/uploads`; delete them by hand (or use `git clean -n server/uploads` to list them first). Clear the site data in your browser to empty the cart and session.

## Troubleshooting
| Problem | Fix |
|--|--|
| `ECONNREFUSED 127.0.0.1:3306` | The database is not running. Start the MariaDB or MySQL service. |
| `Access denied for user 'vulnshop'` | Repeat step 3 and check `server/.env`. |
| `Unknown database` or `Table ... doesn't exist` | Repeat step 3, then `npm run setup`. |
| `EADDRINUSE ... 3001` | Another process uses the port. Stop it. |
| Vite starts on 5174 | Port 5173 is busy. Stop the other process so the URL and SSH tunnel match. |
| `bad option: --env-file-if-exists` | Update Node.js to 22.9 or newer. |
| Page loads without products | Check that terminal 1 is still running. |
