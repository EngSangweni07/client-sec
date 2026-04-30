# CLIENT-SEC Secure App

This project implements a practical React + Node.js reference app aligned to the five layers of the CLIENT-SEC framework.

## Layers implemented

1. Secure Development Lifecycle
- Security lint rules in `eslint.config.js`
- `npm audit` checks via scripts, pre-commit hooks, and CI workflow

2. Input Validation & Sanitization
- `src/utils/sanitize.ts` for text/HTML/URL sanitization
- `src/utils/protectPrototype.ts` for prototype-hardening utilities

3. Browser Security Policies
- CSP via backend Helmet configuration in `backend/server.js`
- CSP fallback meta and SRI CDN resources in `index.html`
- Secure session cookie + CSRF protection in backend routes

4. Runtime Monitoring
- `src/utils/monitor.ts` monitors risky browser API usage in production
- Security events are posted to `POST /api/security/log`

5. Post-Deployment Validation
- GitHub Actions workflow in `.github/workflows/security-scan.yml`
- Manual penetration checklist in `SECURITY_TEST_CHECKLIST.md`

## Run locally

Frontend:

```bash
npm install
npm run dev
```

Backend:

```bash
cd backend
npm install
npm run start
```

Default URLs:
- Frontend: `http://localhost:5173`
- Backend: `http://localhost:4000`

## Security commands

```bash
# Frontend
npm run lint
npm run audit

# Backend
cd backend
npm run audit
```
