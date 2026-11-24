# CollegeHub12 authentication update

## Run locally

1. Install Node.js compatible with Vite 8 (Node 20.19+ or 22.12+).
2. Run MongoDB locally or configure MongoDB Atlas.
3. Copy `Backend/.env.example` to `Backend/.env`; configure `MONGO_URI` and generate a random `JWT_SECRET` (32+ characters).
4. `cd Backend && npm install && npm run dev`
5. In a second terminal: `cd Frontend && npm install && npm run dev`
6. Register a student or alumnus, then log in. Check `/api/auth/me` with your bearer token.

## Changes

- Fixed Linux case-sensitive User model import.
- Normalized and validated registration fields; restricted public signup to student/alumni; made roll number optional.
- Avoided orphan User documents if academic identity creation fails.
- Prevented account enumeration in login errors; removed credential/user logging.
- JWT middleware now checks the user in MongoDB and blocks rejected/deleted accounts.
- Added basic frontend protected routes and configurable backend CORS/port.
- No secrets are included in the delivered ZIP; `.env` is ignored.

## Remaining security and PRD work

**Email/mobile verification (PRD FR-2) is not implemented.** `verificationStatus=pending` is currently informational, not a proof of identity; do not describe accounts as verified. Implement email OTP/link delivery using a real provider before production and gate full access after verification. The PRD also requires admin-managed university/college/department/batch lists (FR-3), which are not implemented in the existing forms.

The current bearer token is stored in localStorage for compatibility with the existing app. For production, migrate to secure HttpOnly cookies with CSRF protection and implement refresh/revocation, rate limiting on login and signup, and forgot-password/reset flows. Client-side route guards are UX only; protected API endpoints enforce authentication.

**Security:** The uploaded source ZIP contained `Backend/.env`. If it or its secrets were ever committed, rotate MongoDB credentials and JWT secret, remove secrets from Git history, and keep them out of future commits.
