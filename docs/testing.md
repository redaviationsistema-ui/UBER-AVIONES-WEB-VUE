# Frontend tests and local integration

- `npm test` runs the Vitest suite under `src/`, then runs the Node integration-target guard with `node:test`.
- `npm run test:integration-guard` runs the target guard by itself.
- `npm run dev:integration -- --host 127.0.0.1 --port 5173 --strictPort` starts Vue in integration mode. Set `VITE_INTEGRATION_MODE=1`, `VITE_API_URL`, and `VITE_BACKEND_ORIGIN` in the command environment; both URLs must use an explicit loopback host. Do not use the normal `.env` values for integration.
- `npm run build` builds the production bundle locally; it does not deploy it.

Vitest is explicitly limited to `src/**/*.{test,spec}.{js,ts}`. The Node guard remains a separately executed test and is included by `npm test`, so it is not silently skipped or parsed by Vitest.
