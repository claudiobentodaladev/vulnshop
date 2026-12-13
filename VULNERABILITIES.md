# Vulnerabilities (spoilers). Search the code for `VULN:`
| # | Flaw | Where | Fix |
|--|--|--|--|
|1|SQL injection|login, product search, product id|`?` placeholders|
|2|XSS (DOM and stored)|search, reviews|render as text; DOMPurify if HTML is needed; CSP|
|3|IDOR / BOLA|orders/:id, users/:id|check ownership on the server|
|4|Broken function authorization|/api/admin/*, ?all=1|role middleware|
|5|Mass assignment|PUT users/:id, admin products|field allow-list (zod)|
|6|Weak JWT and cookie|login|long random secret, expiry, HttpOnly, SameSite=Strict|
|7|CSRF, open CORS|all state changes|CSRF token, origin allow-list|
|8|Weak password storage|MD5|argon2id|
|9|Brute force, user enumeration|login|rate limit, generic error|
|10|Unrestricted upload|admin/upload|type and size check, random name, separate origin|
|11|Path traversal|/api/files|resolve and keep inside the public folder|
|12|SSRF|/api/preview|URL allow-list, block internal targets|
|13|Business logic|POST orders|price from DB, positive integer quantity|
|14|Information disclosure|error handler, user responses|generic errors, never return hashes|

Traversal and SSRF are sandboxed on purpose so the lab cannot reach the rest of your server.
