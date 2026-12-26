# Security Policy

## Reporting a vulnerability

Please report security issues privately to the maintainer through
https://shayanmonavari.ir instead of opening a public issue. Include the
affected URL or file, steps to reproduce, and the impact you observed.

## Scope notes

- Monitored and webhook URLs must be public HTTP/HTTPS (webhooks HTTPS
  only) on ports 80/443; private, loopback, link-local, and metadata
  hosts are blocked, including redirect targets.
- The Sh.M session token is never exposed to browser JavaScript; it lives
  in an HttpOnly cookie and is validated server-side.
- Alert logs never contain tokens, passwords, or webhook URLs.
- Known limit: a Worker cannot fully pin DNS before fetch, so advanced
  DNS rebinding is not absolutely eliminated. Large deployments should add
  a dedicated egress proxy or DNS validation.
