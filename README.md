# dash — Command Center 2026

A personal, single-page dashboard for AI chat, inference services, coding
agents and everyday tools — with search, favorites, recently launched items,
custom tools, config import/export, a dark/light theme, one-click
bookmarklets that launch whole workflows, and a calendar-aware seasonal
particle layer for a bit of delight.

**Live dashboard:** https://aacareq.github.io/dash/

For a concise feature overview and recent changes, see [About Dash](about/README.md).

## Use it

Open the live link above, or open `index.html` locally in a browser. No build
step and no dependencies — everything is plain HTML, CSS and JavaScript.

- **Search** filters every card; section search boxes support query templates.
- **Favorites** are pinned with the star button, saved in `localStorage`, and
  also have their own menu entry (★ Favorites) alongside the full cluster list.
  The **Scratchpad / Quick Notes** card is permanently pinned as the very first
  Favorites card (ahead of the pinned bookmarklets and your saved list, on both
  the home view and the ★ Favorites menu view), so the notes pad is always one
  click away — it opens the same scratchpad dialog as the Working On cluster.
  **Gemini** and **Claude** are ensured favorites: fresh browsers get them from
  the defaults, and a browser whose saved list doesn't have them gets them
  added once as ordinary starred favorites (never duplicated, and a deliberate
  un-star afterwards sticks).
- **Custom Tools** lets you add your own `http://` or `https://` links; import
  skips malformed or unsupported records. Export/import your config from the
  dashboard to move it between browsers.
- **Agent Ops (default view)** — mission control for fleets/swarms: create a
  mission with spec, skills, and eval rubric; copy a dispatch prompt for
  Claude Code, Antigravity, Arena, Codex, or another lane; track it through
  Spec → Running → Needs you → Review/Eval → Ship-ready → Shipped (Ship stays
  disabled until the rubric passes). Fleet visibility derives from missions,
  imports pasted JSON / Claude Code `.jsonl` transcripts / Antigravity-style
  metadata locally, or reads `agent-status.json` from the connected GitHub
  scratch repo; the board itself can save/load `agent-ops.json` there too.
  The old clusters are grouped into Launchpad, Agents & Code, Inference &
  Infra, Create & Publish, and Library & Research, with every original
  section still available under **All clusters A–Z**. Details, schemas, and
  hook sketches: [`docs/agent-ops.md`](docs/agent-ops.md). Press
  `Ctrl+K`/`Cmd+K` anywhere for a command palette that jumps to any tool,
  mission, or action; drag mission cards between board columns to change
  status (the ship gate still applies) — and shipping one earns a little
  confetti.
- **Social Motion Studio** — the fastest 30-sec win: type idea → 6 presets (hook list / before-after / myth-fact / quote / tutorial / hot take) × 4 formats (9:16/4:5/1:1/16:9) × 6 palettes, BYOK Groq/Gemini/OpenRouter/HF for viral script, free Pollinations images (no key) + Ken Burns + Hormozi/karaoke captions, Canvas + MediaRecorder → WebM/PNG · `motion.html` + `assets/motion-studio.js`. No queue, no credits, no backend — record TikTok/Reels/Shorts/X and re-post via X Studio. For deeper edits see Motion Lab (`video-workshop.html`). Honest quotas: HF 5 min/day ZeroGPU, PixVerse 60+30/day, Pollinations no quota.
- **Video Creation** — use the sidebar's Video Creation cluster for a zero-cost
  research matrix, official free-tier evidence, open-weight checkpoints, prompt
  templates, and a browser-native storyboard studio. The local builder edits
  three-scene Canvas animations and records them with `MediaRecorder` when the
  browser supports it; exports are usually WebM and contain procedural text and
  shapes, not AI-generated footage. Gemini/Groq BYOK requests are optional and
  create storyboard text only; keys are held in memory, sent directly to the
  chosen provider after an explicit click, and cleared when the dialog closes.
  The matrix was checked November 20, 2026; quotas and model availability change.
  Open the separate [Zero-Cost Motion Lab](video-workshop.html) for an offline-first
  procedural frame generator, editable scene list, local PNG frame-pack export,
  browser-recorded video (usually WebM), and step-by-step workflows. It never
  calls an AI image API; locally run image models and hosted free quotas are
  clearly marked as optional paths with hardware, license, queue, or quota
  caveats. The evidence and tradeoffs are documented in
  [`tasks/zero-cost-video-research-2026-11.md`](tasks/zero-cost-video-research-2026-11.md).
- **Bookmarklets** — its own menu cluster (dashed cards, e.g. *GitHub + Arena
  Agent*, *Coding Agents*, *GitHub + Arena AI + Proton VPN*, and
  *Personal AI Agents — Always-On*) can be clicked
  to run, or dragged onto your bookmarks bar. Allow pop-ups the first time so
  every tab can open. The same cards are also pinned in Favorites, right after
  the Scratchpad.
- **Personal AI Agents — Always-On** — a menu cluster for standing agent
  sessions you keep checking back into (Muse.ai, Grok Bot, Claude Code, Meta Muse,
  OpenAI dots, Claude Duet, and ChatGPT Work). Some services require an eligible
  plan or waitlist; ChatGPT Work links to the general ChatGPT entry point. Its
  matching bookmarklet opens Meta Muse, Grok Bot, Claude Duet, and Gemini.
  Separate bookmarklets open the proactive cloud agents and self-hosted agents.
  Allow pop-ups for the dashboard or the page where a saved bookmarklet is run;
  browsers can otherwise block additional tabs. If blocked, use the displayed links
  to open the missing tabs individually. Re-drag previously saved bookmarklets
  to update their code.
- **Working On** (4th in the menu, right after Daily Core) — in-dashboard
  tools that open as wide dialogs instead of navigating away: a Google Tasks
  list, a GitHub-backed work list that can create **and edit** files in a
  chosen repo, a Google Calendar mini agenda, a Pomodoro/focus timer, an
  exportable scratchpad, a multi-item clipboard, and a multi-source
  news/headlines feed. The Tasks List supports a local task set saved to a private `tasksets` repository using the Scratchpad GitHub connection, as well as a separate optional Google Tasks view. Google Tasks lets you choose among task lists and load additional task pages; it does not sync with the local task set. Work List uses the same Scratchpad connection (with a personal access token as a fallback). Google Tasks and Calendar still require short-lived Google OAuth access tokens pasted into their dialogs. See [Working On integration guide](docs/working-on-integrations.md) for setup and limitations. The GitHub work list has a "Load Existing File" button that fetches a
  file's current content and version (SHA) from a chosen repo/path into the
  editor; saving then updates that same file in place (via the GitHub
  Contents API's `sha` field) instead of only ever being able to create new
  files. Changing the repo or path after loading a file resets it back to
  "create" mode, so a slip of the keyboard can't accidentally overwrite the
  wrong file. It also stays in sync with GitHub: a "Check for Updates" button
  compares the loaded file's version against what's currently on GitHub
  without touching the editor, and every save re-checks GitHub first — if the
  file changed since it was loaded (someone else edited it, or you edited it
  from another tab/device), the save is paused with a clear warning instead
  of silently overwriting that change, and you either reload the latest
  version or explicitly click "Overwrite Anyway" to confirm pushing your
  edits over it. The **Scratchpad** is the exception: its *Save these notes to GitHub*
  panel needs nothing copied from GitHub. One click has GitHub register a
  private GitHub App owned by you (via GitHub's app-manifest flow, which hands
  the page the app's key through a CORS-enabled endpoint), one install screen
  scopes it to a repo, and from then on the page signs its own short-lived app
  JWTs to mint one-hour installation tokens — so returning visitors do not sign
  in again. The app's private key is stored in this browser's IndexedDB and can
  be exported as a connection file: treat both as long-lived credentials, keep
  them on trusted devices, and follow the security notes in
  [`docs/working-on-integrations.md`](docs/working-on-integrations.md). Short-lived
  installation tokens are minted as needed. Notes are committed
  in place via the Contents API, pause with a warning instead of overwriting a
  version that changed on GitHub (offering *Pull latest* or *Overwrite
  anyway*), and can autosave a few seconds after you stop typing. Because that
  key lives only in the browser and address that registered it, the panel also
  hands you a **connection file** (and takes one back under *Already have the
  app? Reconnect*) — a new browser, device or preview link adopts the app you
  already made instead of asking GitHub for another one. A private
  repo called **`scratch`** is the default save target — offered and selected
  even when GitHub's repo listing omits it, and created automatically when it
  doesn't exist — and each note gets its own **`notes-YYYY-MM-DD-HHMM.md`** file (with a
  *New dated file* button for another). Because the notes are markdown, the
  editor carries markdown tools — bold/italic/strikethrough, H1–H3,
  bulleted/numbered/task lists, quotes and dividers (with keyboard shortcuts
  and Ctrl/⌘+B/I/X), a searchable **emoji picker**, a header bar showing the
  target `repo / file.md` and the last save, and a live **preview** whose task
  checkboxes tick the underlying `- [ ]` lines. The whole tool reflows for small screens: preview
  under the editor on tablets, and a full-height sheet with 36px tap targets
  on phones. A pasted token remains available as a fallback for `file://`
  pages. How it works:
  [`docs/scratchpad-github-saving.md`](docs/scratchpad-github-saving.md).
- **Clipboard History** — a clipboard that remembers more than one thing: it
  keeps a list of captured clips (pasted into the dialog, copied on the page, or
  read from the system clipboard with **Capture clipboard**), lets you pin,
  copy back and delete items, and saves the whole collection to
  `clips/clips-<date-time>.md` in a dedicated private **clips** repo using the same GitHub connection — no
  second app setup. It also spells out the browser's limits: there is no
  clipboard-change event and no background read, so it can't watch what you copy
  in other apps; Safari/Firefox may block programmatic reads (pasting always
  works). See [`docs/clipboard-history.md`](docs/clipboard-history.md).
- **News / headlines feed** — tabs for Techmeme, Hacker News, Ars Technica,
  InfoWorld, and Lobste.rs. None of the plain-RSS sources (everything except
  Hacker News, which has its own CORS-enabled API) have a CORS header of
  their own, so their headlines go through a shared chain of free, no-signup
  CORS proxies (`rss2json` → `allorigins.win` → `proxy.cors.dev` →
  `cors.lol`), trying each in turn and showing progress ("trying source 2 of
  4") while it does. Free proxies occasionally disappear or add a paywall —
  if every one in the chain fails, the dashboard shows the last successfully
  loaded headlines for that feed from `localStorage` (clearly labeled as
  cached) instead of an empty modal, and only falls back to a plain "open the
  site directly" link if there's no cache yet either.
- **Seasonal layer** — a full-screen, click-through canvas drifts leaves,
  snow, blossom, or fireflies behind the dashboard depending on today's month.
  Move your pointer to stir a gust, click/tap to burst particles, and toggle
  it from the header's 🍂 Season button or the `S` key — your choice is
  remembered in `localStorage`. It's automatically skipped if your system
  requests reduced motion. The sidebar also gets a matching seasonal greeting
  and a small garland accent under the brand.

## Notes

Open **Notes** from Favorites for a searchable workspace over the same local
files as Scratchpad. **Write** opens the editor, **Library** contains search and
reminders, and **AI Memory** opens the assistant. Use the Markdown toolbar for
links and checklists, or **Organize, attach and connect** for tags, favorites, image
attachments, deadlines and note links. Search includes image filenames, not
image contents. Notes suggests categories and related notes based on content
and shared tags, and shows backlinks and upcoming or overdue reminders.

Notes syncs Markdown to `<your GitHub username>/notes` using the existing GitHub
connection. If the repository is missing, Notes tries to create it privately;
if GitHub denies creation, create it yourself and grant the connection access.
Scratchpad keeps its own repository setting, and existing files are not moved.
GitHub sync and Markdown exports cover the note text. Images, tags, deadlines,
favorites and note relationships are stored on this device; reminders are
shown in Notes while the page is open, not delivered in the background. Notes
searches local files; open remote-only files through Files & folders first.

The **AI Memory Assistant** supports [Groq](https://console.groq.com/keys),
[OpenRouter's free router](https://openrouter.ai/keys), and [Gemini 3.1
Flash-Lite](https://aistudio.google.com/apikey). Use a free-tier provider project
to avoid paid usage. Enter a key for the session or reuse one configured in
the Harness Hub. Preview
the exact question and note excerpts before sending them directly to the selected
provider. No attachment bytes are sent. Availability and quotas depend on the
provider, and inference requires internet access.

## Scratchpad PWA

[`scratchpad.html`](scratchpad.html) is the installable, offline-first version
of the dashboard's Scratchpad. Open it and use **Install app** (or Share → Add
to Home Screen on iOS) to run it in its own window.

- **Installable PWA** — [`manifest.webmanifest`](manifest.webmanifest) with
  192/512 px and maskable icons (generated by `scripts/generate-icons.mjs`),
  standalone display, a "New note" shortcut, and an iOS hint where the browser
  has no install prompt.
- **Offline-first** — [`sw.js`](sw.js) precaches the whole app shell; the
  editor opens and saves with no network. Authenticated GitHub traffic is never
  cached. A new deploy shows an update toast instead of interrupting a note.
- **IndexedDB storage** — notes, settings and the GitHub App record live in
  async IndexedDB stores (`assets/notes-store.js`), replacing the synchronous
  localStorage string; first launch migrates the existing
  `dash-scratchpad-*` localStorage data, including an already-registered GitHub
  App, so nothing is lost. A memory adapter keeps the app working where
  IndexedDB is unavailable. A localStorage mirror
  (`withLocalStorageMirror`) then keeps the GitHub App connection and settings
  converged in both directions with the dashboard dialog, so registering the
  app in either surface is enough — it is never asked for twice.
- **Today's note or a fresh note** — `assets/notes-manager.js` manages a
  collection of dated notes. **📅 Today's note** reopens the single
  `notes-YYYY-MM-DD.md` file for the day (reopen it any time to keep adding to
  it), while **➕ New note** starts a separate timestamped
  `notes-YYYY-MM-DD-HHMM.md` file. The most recently used note reopens on
  launch, and each note keeps its own GitHub target path.
- **Offline commit outbox** — saves made while disconnected queue locally and
  flush automatically on reconnect/focus (or via **Sync now**), with the same
  conflict protection (Pull latest / Overwrite anyway) as the online path. The
  queue logic lives in the DOM-free, unit-tested `assets/sync-engine.js`.
- **Same GitHub flow** — the zero-config GitHub App registration, self-signed
  RS256 JWTs and one-hour installation tokens are ported unchanged into
  `assets/github-app.js`; the PAT fallback remains for `file://` use.
- **Markdown tables** — the **▦ Table** toolbar button inserts a header row, a
  separator row and a first body row (with the first heading selected, ready to
  type over). The separator is what makes it a table; `:---`, `---:` and `:---:`
  set per-column alignment, ragged rows are padded, `\|` escapes a literal
  pipe, and cell text is escaped rather than executed. The helpers live in
  `assets/markdown.js` and are mirrored verbatim in the dashboard dialog.
- **Files *and* folders** — the GitHub sheet can create a file at any path (the
  extension is appended when the name has none, and the new file becomes the
  pad's target) or an empty folder (committed as a `.gitkeep`, because git has
  no empty directories). Paths that already exist on GitHub are refused rather
  than overwritten.
- **One sheet, one menu, one clock** — all GitHub settings live in a proper
  `⚙ GitHub sync` sheet (scroll-contained, backdrop/Esc to close) instead of a
  disclosure arrow in the pad; copy/export/save/open/clear moved into a `⋯ More`
  menu; and the header line carries a live weekday, date and time.
- **Worker-rendered markdown preview** — note rendering runs in
  `assets/markdown-worker.js` off the main thread, with output verified
  byte-identical to the dashboard dialog's renderer.
- **File access** — File System Access save/open on Chromium desktop, with
  download/upload fallbacks elsewhere.

The dashboard's Scratchpad dialog has an **Open app ↗** link to this page, and
now carries the same furniture as the standalone app: the `▦ Table` button, the
`⚙ GitHub sync` sheet (a separate `<dialog id="modal-github-sync">`, including
the file/folder creation boxes), the `⋯ More` menu and the clock chip.

### Using the app from inside the dashboard

- **App ↗ card action** — the Scratchpad card itself carries an **App ↗**
  anchor (alongside the favorite star and **Open**) that opens
  `scratchpad.html` in a new tab, so the installable PWA is one real
  middle-/Cmd-clickable link away without opening the dialog. The card's
  default click and **Open** still open the in-page `modal-scratchpad`
  dialog exactly as before.

- **Install button in the dashboard header** — `index.html` links the same
  web app manifest and registers the same service worker, so the
  **📲 Install Scratchpad** button appears on the dashboard itself whenever
  the browser offers installation (iOS shows an Add-to-Home-Screen hint
  instead).
- **Two views in the Scratchpad dialog** — a toggle at the top switches
  between *Quick notes (this page)*, the original inline pad, and
  *App view (offline)*, which embeds `scratchpad.html?embed=1` in a
  lazy-loaded same-origin iframe. The iframe shares the origin's IndexedDB,
  GitHub App registration and service worker, so notes and sync are the same
  in both surfaces. The iframe only loads on first switch, and the dialog
  reopens on the inline view. The one-time GitHub App setup opens in a new
  top-level tab because GitHub refuses to render its install screens inside
  an iframe; everything after setup works embedded.
- The service worker now precaches the dashboard shell as well, so the
  dashboard itself opens offline once cached.

## Layout

- `index.html` — the current dashboard (Command Center 2026), including Video Creation
- `video-workshop.html` — standalone, no-dependency local frame generator, animated preview, PNG-pack/video export, and zero-cost workflow guide
- `assets/video-studio.js` — optional BYOK storyboard requests and browser-native Canvas/MediaRecorder studio
- `scratchpad.html`, `manifest.webmanifest`, `sw.js` — the installable
  Scratchpad PWA, its manifest and service worker
- `assets/` — the PWA's ES modules (`editor`, `markdown`, `emoji`,
  `notes-store`, `notes-manager`, `github-app`, `sync-engine`,
  `markdown-worker`), stylesheet and generated icons
- `scripts/` — dependency-free build helpers (icon generator)
- `tests/` — Node test-runner suites for PWA modules, dashboard behavior, and
  Video Creation; `docs/` contains additional jsdom behavior checks
- `inference.html`, `zerocost.html`, `feeds.html` — the standalone topic pages
  linked from the current dashboard
- `archive/` — the 11 superseded dashboard versions, each kept exactly where
  it can be found (see `archive/README.md` for the list); there are no
  duplicate copies of these left in the repo root
  - `archive/standalone/` — older standalone topic pages (agents, coding,
    hosting, images, music, search, video and related) no longer linked from
    the dashboard; see `archive/standalone/README.md`
- `docs/` — design notes and the jsdom behavior tests for the dashboard
- Analysis docs: [`dashboard-improvements-102726.md`](dashboard-improvements-102726.md)
  (adversarial review of workflows, performance and redundancy) and
  [`scratch-pad-app.md`](scratch-pad-app.md) (the PWA/offline research this
  implementation follows)

## Tests

Run `npm ci` once, then `npm test` — it runs the Node test-runner suites named
in `package.json` (including the jsdom dashboard, Working On integrations, and
Video Creation checks) and the additional `docs/` behavior suites. `npm run test:pwa`
and `npm run test:dashboard` run focused subsets. Pull requests to `main` run the
same full test suite in GitHub Actions.

Unreferenced legacy pages (the old `Inf-*`, `infer-*`, `0824-*`, `con-*`
generations and the `tools/` directory) were removed in the 2026-10-27 cleanup;
they remain available in the repository's git history.

## Contributing / changes

Edit the file you want to change, run `npm ci && npm test`, and open a pull
request against `main`. The test suite runs automatically on pull requests via
`.github/workflows/test.yml`. A weekly link-check workflow is still provided in
`docs/link-check-workflow.yml`; it is not active until moved to
`.github/workflows/link-check.yml`.

## License

MIT — see `LICENSE`.
