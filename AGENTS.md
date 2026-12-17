# Working on the storefront

- Use Node.js 24 or later. Run `npm ci` and `npm run check` here. Node runs TypeScript directly. For view or browser changes, run `npx playwright install chromium` and `npm run test:browser`. These tests use local fixtures.
- Start with `src/app.ts` for Hono routes, `src/views/` for HTML, `src/store/cart.ts` for cart behavior, and `public/js/` for browser interactions.
- Keep the SDK pinned and the sandbox, session ownership, origin, CSRF, and idempotency checks intact. Use `src/flint/auth.ts` for credentials. Keep keys, checkout tokens, and buyer records out of client code and logs.
- Use synthetic data. Never commit `.env`, SQLite files, browser captures, or payment details. Setup contacts Flint. Both `--apply` and `--check` write to a sandbox. Leave them out of local tests and CI.
