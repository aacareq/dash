# Repository improvement review — 2026-11-20

**Status:** Follow-up backlog from a review of the active dashboard and its test setup. Changes prepared on 2026-12-06 address findings 1, 2, and 4, add regression coverage for finding 5, and add the test workflow from finding 6. Credential persistence (3), GitHub repository pagination (7), and the remaining coverage/Node-warning work are still open.
**Scope:** Current root-level app and maintained `assets/`, `tests/`, and `docs/`; archived snapshots were not treated as active code.  
**Order:** Highest impact first. Open items below are follow-ups, not claims that their behavior is fixed.

## 1. Prevent DOM XSS in Google Tasks and Calendar results — P1 security

**Files:** `index.html` — `initGoogleTasksTool()` and `initGoogleCalendarTool()`.

**Addressed in the 2026-12-06 follow-up:** Tasks and Calendar results now use DOM nodes and `textContent` for provider-controlled titles and notes. No general-purpose HTML sanitizer was introduced. The dedicated test suite feeds hostile `<img>`/SVG strings through both renderers and verifies the markup remains text with no created elements or handlers.

**Files:** `index.html`; `tests/dashboard-working-on.test.mjs`.

## 2. Validate custom-tool URLs at every import/load boundary — P1 security

**Files:** `index.html` — `importConfig()`, `loadPreferences()`, `mergeCustomTools()`, and `makeCard()`.

**Addressed in the 2026-12-06 follow-up:** custom tool records are shape/length-checked on import and browser-storage load; only credential-free `http:`/`https:` URLs are accepted, and `makeCard()` rejects invalid custom links as a final guard. Legacy recent-launch entries are also checked before they become task-card links; safe same-origin paths and the exact built-in bookmarklets remain supported. Invalid imported entries are skipped with a toast instead of breaking all rendering.

**Files:** `index.html` — `normalizeCustomTools()`, `normalizeRecentLaunches()`, `makeCard()`, and `makeTaskCard()`; `tests/dashboard-working-on.test.mjs`.

**Acceptance checks:** Tests import `javascript:`, `data:`, missing-name, and malformed-tag records, and verify only a valid HTTPS card survives. Existing browser-storage entries are tested through the same normalization boundary.

## 3. Make browser credential persistence an explicit, least-surprise choice — P1 security / privacy

**Files:** `index.html` — `initGoogleTasksTool()`, `initGoogleCalendarTool()`, and `initGithubWorkTool()`; `assets/notes-workspace.js` — saved BYOK provider keys; `assets/github-app.js` and `assets/notes-store.js` — GitHub App connection persistence; `docs/working-on-integrations.md` and `README.md`.

The static app necessarily handles credentials in the browser: Google access tokens and the optional GitHub PAT are persisted in `localStorage`, Harness Hub BYOK keys can be reused from browser storage, and the GitHub App private key is kept in the local connection record. This is not equivalent to a server-side secret store; any same-origin script injection can read browser-accessible credentials. The integration guide explains some of this, but the persistence choice and revocation/clear paths are not consistent across providers.

**Improvement:** Default new credential fields to session-only use; make persistence a separate, clearly labeled opt-in with expiry/permission warnings; add one-click clear/revoke guidance per provider; never export credentials in dashboard config. Keep the GitHub App key warning prominent and document how to rotate/revoke it. Review CSP and same-origin script exposure as part of the threat model.

**Acceptance checks:** Tests verify session-only keys are not written to storage, saved credentials can be cleared, imports/exports never include keys, and setup copy names the exact storage location and revocation steps.

## 4. Make Google Tasks list selection and pagination explicit — P2 correctness

**File:** `index.html` — `initGoogleTasksTool()`.

**Addressed in the 2026-12-06 follow-up:** Google Tasks now has an explicit task-list selector, retains the selected list on refresh, loads additional task pages on demand, and shows a clear expired-token error. New task creation uses the visible selected destination. Failed checkbox updates restore the previous UI state instead of silently appearing successful.

**Files:** `index.html`; `tests/dashboard-working-on.test.mjs`; `docs/working-on-integrations.md`.

**Acceptance checks:** Deterministic mocks cover multiple lists, selected-list writes, a second task page, hostile list/task text, and a rejected update. Dedicated empty-list, expired-token and failed-later-page cases remain useful additions.

## 5. Add regression tests for the browser-facing security and API paths — P2 test coverage

**Files:** `tests/`, `docs/`, and `package.json`.

**Partially addressed in the 2026-12-06 follow-up:** `tests/dashboard-working-on.test.mjs` adds deterministic, network-free regression tests for malicious Tasks/Calendar content, custom-tool URL import/storage validation, task-list selection/pagination, and rejected task updates. `npm test` and `npm run test:dashboard` include the new suite.

**Remaining:** Add focused cases for empty/missing task lists, expired Google credentials, a failed later page, Calendar API failures, and time-zone/date-only events.

## 6. Run automated checks on pull requests and reduce local feedback cost — P2 developer experience

**Files:** Missing `.github/workflows/test.yml`; `package.json`; `docs/link-check-workflow.yml`.

**Partially addressed in the 2026-12-06 follow-up:** `.github/workflows/test.yml` now runs `npm ci` and `npm test` for pull requests and pushes to `main`; README instructions link contributors to the automated check. The link-check workflow remains inactive in `docs/`.

**Remaining:** Add a lightweight syntax check, measure CI runtime, and make the `.js` ESM/CommonJS boundary explicit. The full local suite passed in about 100 seconds but still emitted Node `MODULE_TYPELESS_PACKAGE_JSON` warnings.

## 7. Complete GitHub repository discovery beyond the first page — P2 existing integration backlog

**Files:** `index.html` — `initGithubWorkTool()` repository request; `docs/working-on-integrations.md`; `tasks/working-on-integration-roadmap.md`.

The Work List requests `per_page=100` but does not follow GitHub pagination, so a user with more accessible repositories may not be able to select the one they need. This limitation is already recorded in the integration roadmap and should stay tracked there rather than being mistaken for a complete repository list.

**Improvement:** Follow the GitHub `Link` header (or expose a search/paged selector) for both user-token and GitHub App installation modes; preserve the current Scratchpad default and explain permission-filtered repositories.

**Acceptance checks:** Mock more than 100 repositories over multiple pages for both authentication modes; verify the picker can reach every returned repository without duplicates and still honors the default selection.
