# Replacing placeholders

This repository ships with placeholder values in place of real secrets and private
information. Replace each placeholder below before building or deploying.

### 1. Google OAuth client ID

- **Files:** `src/config/env.ts` (fallback default)
- **Placeholder:** `000000000000-placeholder.apps.googleusercontent.com`
- **Replace with:** your Google OAuth client ID, or set the
  `NEXT_PUBLIC_GOOGLE_CLIENT_ID` environment variable at build time
  (format: `<project-number>-<random>.apps.googleusercontent.com`).

### 2. Apple client ID (Service ID)

- **Files:** `src/config/env.ts`, `Dockerfile`
- **Placeholder:** `com.example.nlit.webauth`
- **Replace with:** your Apple Service ID, or set
  `NEXT_PUBLIC_APPLE_CLIENT_ID` at build time.

### 3. Site URL, links, and store URLs

- **File:** `src/config/site.ts`
- **Placeholders:**
  - `https://example.com` (site URL)
  - `https://example.com/icons/icon-512.png` (Open Graph image)
  - `https://github.com/example/nlit-frontend` (GitHub repo)
  - `https://example.com/docs` (docs link)
  - `https://apps.apple.com/us/app/example-app/id0000000000` (App Store)
  - `https://play.google.com/store/apps/details?id=com.example.nlit` (Play Store)
- **Replace with:** your real domain, repo URL, and store listing URLs.

### 4. Support email

- **Files:** `src/app/contact/page.tsx`, `src/app/layout.tsx`,
  `src/components/common/navbar.tsx`
- **Placeholder:** `support@example.com`
- **Replace with:** your real support email address.

### 5. Social handle

- **File:** `src/app/layout.tsx`
- **Placeholder:** `@example` (Twitter/X creator handle)
- **Replace with:** your real handle.

### 6. Demo user data

- **Files:** `src/app/(dashboard)/dashboard/page.tsx`, `src/services/auth.service.ts`
- **Placeholder:** `@example.com` in mock/demo email addresses
- **Replace with:** any fake addresses you prefer, or leave as-is. Never use real
  customer data here.

### 7. Build/sync paths in this README

- **Placeholders:** `/path/to/nlit-backend` and `/path/to/nlit-frontend`
- **Replace with:** the actual local paths used by your build/sync workflow.

## Verify

Confirm no placeholders or private values remain:

```sh
grep -rIn -E "example\.com|000000000000-placeholder|@example|com\.example|id0000000000|/path/to/" \
  --exclude-dir=.git --exclude-dir=node_modules --exclude-dir=.next .
```

## Notes

- Do **not** commit real secrets or private information to this repository.
- Provide environment-specific values via `.env.local` / CI build arguments
  (`NEXT_PUBLIC_*` variables are inlined at build time).
