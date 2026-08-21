# Salsabela Academy 2.0

Full-stack bilingual academy platform. The active architecture is documented in `README.md`.

- `client/`: React, Vite, i18next, and student, teacher and admin interfaces.
- `server/`: Express 5 authentication, role-based APIs, CSRF and security headers.
- `shared/`: Drizzle/Zod schema and shared route contracts.
- `migrations/`: PostgreSQL migrations for users, applications, curricula, enrollment, sessions, assignments, inquiries, content and audit logs.

Development can use the seeded in-memory preview. Production requires `DATABASE_URL`, `SESSION_SECRET`, `ADMIN_EMAIL` and `ADMIN_PASSWORD`; never enable preview data on the live site.
