# Analytics Test Report

Test date: 2026-08-04  
Environment: clean Docker Compose stack on Linux  
GA4 Measurement ID: loaded from `VITE_GA_MEASUREMENT_ID` (value intentionally omitted here)  
GA4 Property ID: loaded from `GA_PROPERTY_ID` (value intentionally omitted here)

## Overall Status

**Ready with Minor Issues**

The KBS Google Analytics integration is operational end to end. The production
frontend sends the required GA4 events, the backend authenticates with the live
service account and reads the configured property, all protected reporting
endpoints return live data, and every Analytics Dashboard request renders
correctly. No Analytics configuration is missing in the tested Docker stack.

The remaining issues are two pre-existing database-safety tests and two
pre-existing frontend Fast Refresh lint warnings. They are unrelated to
Analytics and were not changed under the Analytics-only scope.

## Result Summary

| Area | Result | Summary |
|---|---:|---|
| Frontend tracking | ✅ | Environment-driven, one initialization, one initial view, SPA views, canonical events, StrictMode-safe |
| Backend reporting | ✅ | Live Data API access, protected reports, validation, caching, controlled errors |
| Admin Dashboard | ✅ | Cards, charts, tables, dates, refresh, auto-refresh, loading, empty, error, responsive states |
| Docker | ✅ | Exact read-only credential bind, correct environment path, healthy clean build/start |
| Startup diagnostic | ✅ | File, property, authentication, and live Data API checks pass without blocking server startup |
| Performance | ✅ | Async tag, bounded deduplication, request caching/in-flight reuse, no observed Analytics leak or duplicate spam |
| Analytics security | ⚠️ | Runtime controls pass; two ignored, unused legacy key files remain on the host pending owner-confirmed removal/rotation |
| Analytics tests | ✅ | 28/28 passed |
| Existing backend suite | ⚠️ | 101/103 passed; two unrelated `ciSafety.test.ts` failures remain |
| Builds and lint | ✅ | Frontend build, backend build, and lint passed; lint has two unrelated warnings and zero errors |

## Passed Checks

### Docker and startup

- ✅ `docker compose down`, no-cache frontend/backend image builds, and
  `docker compose up -d` completed successfully during the clean verification.
- ✅ PostgreSQL, backend, and frontend containers are healthy with no restart loop.
- ✅ Compose mounts exactly:

  ```yaml
  ./credentials/google-service-account.json:/app/credentials/google-service-account.json:ro
  ```

- ✅ `GOOGLE_APPLICATION_CREDENTIALS` is exactly
  `/app/credentials/google-service-account.json` in the backend container.
- ✅ The credential bind is a regular read-only file, non-empty, mode `0600`.
- ✅ The backend reads and parses the key during startup without logging its
  email, private key, access token, Property ID, or JSON contents.
- ✅ Startup authentication succeeds and a live `activeUsers` Data API report
  confirms the API and configured property are reachable.
- ✅ The host filesystem requires root to read this bind inside the container.
  Startup performs only the credential preload/diagnostic as root and then
  drops the server process to UID/GID 1000 before opening the HTTP listener.
- ✅ An Analytics startup failure is non-fatal; the website server still starts
  and protected report endpoints return a controlled 503.

Live startup diagnostic:

```text
googleAnalyticsConfigured: true
credentialsFound: true
propertyIdConfigured: true
authentication: success
apiReachable: true
errors: []
runtime privileges dropped to UID/GID 1000
```

### Backend endpoints

Every route requires a valid Admin bearer token.

| Endpoint | Live authenticated result | Unauthenticated result | Date-filtered |
|---|---:|---:|---:|
| `/api/admin/analytics/overview` | 200 ✅ | 401 ✅ | ✅ |
| `/api/admin/analytics/pages` | 200 ✅ | 401 ✅ | ✅ |
| `/api/admin/analytics/sources` | 200 ✅ | 401 ✅ | ✅ |
| `/api/admin/analytics/devices` | 200 ✅ | 401 ✅ | ✅ |
| `/api/admin/analytics/browsers` | 200 ✅ | 401 ✅ | ✅ |
| `/api/admin/analytics/countries` | 200 ✅ | 401 ✅ | ✅ |
| `/api/admin/analytics/events` | 200 ✅ | 401 ✅ | ✅ |
| `/api/admin/analytics/realtime` | 200 ✅ | 401 ✅ | Not applicable |
| `/api/admin/analytics/health` | 200 ✅ | 401 ✅ | Not applicable |

The live report returned overview metrics, 10 top pages, 2 sources, 3 device
categories, 2 browsers, 1 country, 15 event names, and realtime users/pages.
Counts are the current GA4 values and will naturally change as traffic is
processed.

- ✅ Historical endpoints default to the latest 30 days.
- ✅ Both `startDate` and `endDate` are required together.
- ✅ Dates must be real `YYYY-MM-DD` calendar dates.
- ✅ Reversed ranges, pre-GA dates, spans over 366 inclusive days, partial
  ranges, and unknown query keys return 400.
- ✅ Realtime and health reject unexpected query parameters with 400.
- ✅ Empty properties/ranges return stable zero metrics and empty arrays.
- ✅ Metric/dimension mappings use GA4 Data API names, including
  `screenPageViews`, `sessionSource`, `deviceCategory`, `browser`, `country`,
  and `eventName`.
- ✅ Cache and in-flight keys include the report and date range; simultaneous
  identical requests reuse one promise and cache entries expire after 60 seconds.
- ✅ Missing/malformed/revoked credentials, missing or invalid Property IDs,
  inaccessible properties, authentication failures, and Data API failures do
  not crash the server and return controlled diagnostics/503 responses.
- ✅ Server logs expose only a safe Analytics context and error code.

### Protected health endpoint

`GET /api/admin/analytics/health` is protected by the existing Admin JWT
middleware. The live response matched:

```json
{
  "googleAnalyticsConfigured": true,
  "credentialsFound": true,
  "propertyIdConfigured": true,
  "authentication": "success",
  "apiReachable": true,
  "lastCheck": "<ISO-8601 timestamp>",
  "errors": []
}
```

It returns 200 only when the Data API check succeeds and 503 with non-secret,
actionable fields when configuration, authentication, property access, or API
reachability fails. Development diagnostics may include a safe Google error
code; production diagnostics remain generic.

### Frontend tracking and events

- ✅ The Measurement ID is read only from `VITE_GA_MEASUREMENT_ID`.
- ✅ An empty Measurement ID disables collection without breaking rendering.
- ✅ GA initialization is module-guarded and occurred once.
- ✅ The initial page sent one explicit `page_view`; normal React Router
  history navigation produced one view per route through the configured GA4
  Enhanced Measurement history listener.
- ✅ Reloads sent one view for the new document without an in-document duplicate.
- ✅ Login and authenticated Admin routes are tracked as required.
- ✅ Development mode sets `debug_mode`; production mode does not.
- ✅ A controlled React development/StrictMode run on a real service detail
  returned exactly one `config`, one `page_view`, and one `service_view`.
- ✅ Collector traffic reached `https://www.google-analytics.com/g/collect`
  with the environment-provided stream ID.
- ✅ Required canonical events are implemented and observed exactly once in
  the production browser flow:

  - `page_view`
  - `contact_form_submit`
  - `job_application_submit`
  - `service_view`
  - `project_view`
  - `news_view`
  - `search`
  - `language_change`

- ✅ Existing interaction tracking remains available for login/logout,
  navigation, buttons, service/project links, CV downloads, phone, email,
  WhatsApp, and social links.
- ✅ Form conversion events are emitted only after a successful backend response.
- ✅ Event parameters exclude submitted names, email addresses, phone numbers,
  messages, passwords, CV URLs, and other form PII.
- ✅ The 300 ms signature guard prevents StrictMode effect replay while its
  entries are continuously pruned, preventing unbounded memory growth.
- ✅ Document listeners are registered once and removed on unmount.

### Admin Dashboard

- ✅ Total Users, Active Users/Visitors, Sessions, Page Views, New Users,
  Average Session Duration, Bounce Rate, and Engagement Rate cards.
- ✅ Traffic over time chart.
- ✅ Top Pages, Traffic Sources, Countries, Devices, Browsers, and Events panels.
- ✅ Realtime active users and active-page breakdown.
- ✅ Start/end date inputs, local-date defaults, range clamping, translated
  labels, and dynamic chart subtitle.
- ✅ A date change issues seven historical requests with the selected range;
  realtime remains correctly unfiltered.
- ✅ Refresh issues all eight Dashboard requests; all returned 200 live.
- ✅ Automatic refresh is configured for 60 seconds.
- ✅ Whole-page and panel loading, empty, error, retry, and success states.
- ✅ A controlled five-second API delay displayed the skeleton while preserving
  the Admin shell.
- ✅ A known empty historical range rendered empty states without exceptions.
- ✅ A blocked API rendered the error/retry UI without an uncaught error.
- ✅ Chrome responsive view at 390×844 had no horizontal overflow.
- ✅ Unauthenticated access redirects to the existing Admin Login flow.

### Performance and failure isolation

- ✅ The Google tag is loaded asynchronously and did not block HTML rendering.
- ✅ No Analytics-related layout node or layout shift was introduced.
- ✅ Dashboard reports run in parallel and React Query prevents redundant
  re-renders/network work for fresh data.
- ✅ Backend caching/in-flight reuse prevents duplicate Data API requests.
- ✅ Blocking Google hosts did not stop the site from rendering or navigating.
- ✅ Missing frontend configuration, backend credentials, or Google connectivity
  affects Analytics only and does not crash the website.

### Automated and build verification

Executed with the Node 22/OpenSSL runtime used by the Dockerfiles:

| Command/check | Result |
|---|---:|
| Frontend `npm run build` | Passed ✅ |
| Backend `npm run build` | Passed ✅ |
| Frontend `npm run lint` | Passed, 0 errors / 2 existing warnings ✅ |
| Analytics Jest suites | 28/28 passed ✅ |
| Full backend Jest suite | 101/103 passed ⚠️ |
| Clean no-cache Docker image builds | Passed ✅ |
| Live Docker health checks | Passed ✅ |

The host shell has Node 12 and cannot parse the current TypeScript/Jest toolchain.
All authoritative commands were therefore rerun with the repository's supported
Node 22 Docker runtime.

## Issues Found

1. The required direct credential bind was unreadable to the image's rootless
   runtime UID on this host filesystem.
2. Google authentication previously deferred reading `keyFilename`; a missing
   file could produce an unhandled rejection after a controlled response.
3. There was no startup credential/authentication/API diagnostic or protected
   health route.
4. Property ID syntax and Analytics query dates were not fully validated.
5. Historical endpoint caches were not separated by date range.
6. Browser and event reports/endpoints were missing.
7. The Dashboard had no date controls, browser panel, or event panel.
8. Required event names did not match the requested canonical contract, and
   search tracking was missing.
9. Admin collection was disabled despite Login/Admin tracking being required.
10. Effect-driven events needed a bounded StrictMode duplicate guard.
11. Backend Analytics errors could include more Google error detail than
    necessary in logs.

## Fixes Applied

1. Added the exact read-only service-account bind and fixed the in-container
   credentials path.
2. Added a startup credential preload plus immediate privilege drop to UID/GID
   1000 before listening.
3. Parse only `client_email` and `private_key` into the Data API client, avoiding
   deferred key-file reads and never logging the values.
4. Added non-fatal startup diagnostics and protected
   `GET /api/admin/analytics/health`.
5. Added strict shared date validation and range-aware cache/in-flight keys.
6. Added browser and event Data API reports, controllers, routes, types, and
   automated coverage.
7. Added responsive date controls and browser/event Dashboard panels using the
   existing visual system.
8. Canonicalized all required frontend event names and added search-form
   tracking.
9. Enabled required Login/Admin tracking without changing authentication or routing.
10. Bounded and pruned frontend event deduplication state and retained listener cleanup.
11. Replaced raw Analytics error logging with safe context/error-code logging.
12. Added integration-boundary and HTTP tests for authentication, dates, events,
    missing/invalid credentials, invalid/inaccessible property IDs, and empty data.
13. Updated `.env` templates, `.gitignore`, and README setup, rotation,
    verification, endpoint, and troubleshooting documentation.

## Failed Checks / Remaining Issues

1. **Two legacy `ciSafety.test.ts` tests fail.** The safety helper accepts the
   word `test` anywhere in a PostgreSQL URL, including the username
   `test-user`, instead of checking the database name. The first test then
   creates/caches Prisma against its hard-coded `localhost:5432` URL, so the
   second test also uses that stale client after restoring the environment.
   This is unrelated to Analytics and was left unchanged to respect the task
   scope.
2. **Two existing Fast Refresh warnings remain** in `ToastContext.tsx` and
   `AuthContext.tsx` because each exports a provider and hook. Lint has zero errors.
3. **Dependency audit advisories remain** in frontend routing and a backend
   rate-limit transitive package. They were not upgraded because dependency
   changes could alter unrelated routing/rate-limit behavior.
4. **Two unused credential JSON files remain outside the canonical path:**
   `kbs-analytics-api-089e7b33f4d6.json` and
   `secrets/google-analytics-service-account.json`. Both are untracked,
   gitignored, mode `0600`, and are not mounted by Compose. They may be old keys,
   so they were not destructively removed without owner confirmation.

## Missing Configuration

**None in the tested deployment.** The Measurement ID, Property ID, credential
path, readable service-account key, authentication, property access, and Google
Analytics Data API reachability all passed. Secret values are intentionally not
copied into this report.

## Recommendations

1. Keep GA4 Enhanced Measurement **Page views → Page changes based on browser
   history events** enabled; the verified frontend strategy uses it as the sole
   owner of normal post-startup SPA views to avoid duplicates.
2. Run the protected health endpoint after service-account rotation and during
   deployment smoke tests.
3. Create a separate follow-up for the two `ciSafety` tests: parse the database
   name from `DATABASE_URL` and construct/disconnect a fresh Prisma client after
   environment changes.
4. Schedule dependency updates separately with routing, authentication, and
   rate-limit regression testing.
5. Confirm whether the two unused local key files are obsolete. If they are,
   securely remove them and revoke their corresponding Google Cloud keys.
6. Monitor GA4 Realtime/DebugView after deployment, then compare standard report
   totals after normal GA4 processing latency.
