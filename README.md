# SocialFlip

SocialFlip lets sellers submit social media listings for manual review. Visitors can search published listings, and signed-in users can send private, nonbinding offers. Sellers see offers in My listings. Administrators can publish and withdraw listings.

Checkout is disabled. The current app has no card collection, payment capture, escrow, account credential delivery, or order history. The original per-page prototypes remain in the other `frontend/page*-*` directories as design references. Production builds use only `frontend/page1-landing`.

## Local development

Use Node.js 22.12 or later and a running MongoDB instance.

```sh
npm ci
npm run install-all
cp backend/.env.example backend/.env
```

Set `MONGODB_URI` to the development database. Generate a private `JWT_SECRET` with `openssl rand -hex 32`. Set `LISTING_PLATFORMS` to the comma-separated IDs you want to enable for development. A blank value disables new submissions and publication.

Run `npm run dev`, then open [the local app](http://localhost:5173). Vite proxies API requests to port 5050. Open the app at the exact origin configured in `APP_ORIGIN`.

To add an administrator, supply `ADMIN_NAME`, `ADMIN_EMAIL`, and a unique `ADMIN_PASSWORD` through your environment or secret manager, then run `npm run create-admin --prefix backend`. The command only creates a new account. It refuses the old seeded addresses and will not promote an existing account.

## Production deployment

1. Run `npm ci`, `npm run install-all`, and `npm run build`. Keep the generated `frontend/page1-landing/dist` alongside the backend. Express serves the application, including client-side routes, and its API from one origin.
2. Set `NODE_ENV=production`, `MONGODB_URI` for the target database, `JWT_SECRET`, `APP_ORIGIN` to the exact public HTTPS origin, and `PORT` as needed. Store secrets in the hosting environment. Set `TRUST_PROXY_HOPS` only when every request follows a fixed path through that many trusted proxies. Start with `npm start` and terminate TLS at your load balancer or reverse proxy.
3. Configure `LISTING_PLATFORMS` only after checking platform terms and which assets have a permitted ownership-transfer path. Instagram is excluded. YouTube documents Brand Account ownership changes. That workflow applies to eligible Brand Accounts and does not establish permission to sell a channel. A reviewer should confirm ownership and platform eligibility before publishing each listing. [Instagram Terms of Use](https://srt.facebook.com/help/instagram/581066165581870/) · [YouTube Brand Account ownership](https://support.google.com/youtube/answer/4628007?hl=en)
4. Configure process checks at `GET /healthz` and MongoDB readiness at `GET /readyz`. Startup fails if MongoDB, the session secret, or the frontend build is missing. The app applies per-process rate limits. Use shared rate limiting at the ingress if running multiple instances.
5. Create the initial administrator and verify sign-in, listing submission, manual review, public browsing, private offers, and withdrawal in staging. Browser sessions use same-origin HttpOnly cookies with Secure enabled in production. Write requests require the configured Origin. Existing sessions from the previous token format require signing in again.

`POST /api/checkout` returns HTTP 503. Enable commerce only after the payment provider and platform transfer process are approved, with verified payment confirmation, idempotent fulfillment, and appropriate refund and dispute handling.

## Existing MongoDB data

Run `npm run report-legacy-data --prefix backend` against each existing database before rollout. It reports counts only and prints no credentials. The retired demo accounts cannot sign in, and their listings are excluded from review and public endpoints. Previously verified listings require a fresh review before publication.

The application leaves existing database records in place. If an older version handled real login details, treat the stored listing and order credentials and delivered emails as sensitive. Rotate any affected third-party credentials, restrict access to legacy records and backups, and have the database owner remove confirmed demo records and retire old credential fields under the applicable retention policy. The public app does not expose legacy orders or their credentials.

Public signup currently uses email and password. Email ownership verification, self-service password reset, and administrator MFA require a separate identity setup.

## Verification

Run `npm run lint` and `npm run build` at the root. With `mongod` available locally, run `npm test --prefix backend` after building. The integration test starts an isolated temporary MongoDB and production-mode API. It covers registration, admin registration and authorization, moderation, private offers, withdrawal, and disabled checkout.
