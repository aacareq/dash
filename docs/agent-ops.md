# Agent Ops

Agent Ops is the default dashboard view. It treats the dashboard less like a
link directory and more like a mission-control launchpad for one human
supervising many coding agents.

Nothing was deleted. The original clusters are grouped into five working
areas, and every original cluster is still reachable from the collapsed
**All clusters A–Z** sidebar browser:

| Primary view | Original clusters inside |
| --- | --- |
| Agent Ops | Mission board, fleet visibility, spec/skill/eval kit |
| Launchpad | Favorites, recent launches, workflows, Daily Core |
| Agents & Code | Personal AI Agents, Bookmarklets, Coding Agents, Agent Services, Vibe Dev, CLI Coding Tools |
| Inference & Infra | Inference, Free Inference, Zero-Cost APIs, Free Tier Ops |
| Create & Publish | X Studio, Social Motion, Video Creation, Socials, Search Socials, Service Revenue |
| Library & Research | Notebook, Working On, Tech News, GitHub Trending & Research, Custom Tools |

Search is global from Agent Ops: while a query is active it can surface
missions, fleet sessions, and matching tools anywhere in the directory.
Clearing the query returns to the calm mission view.

## Mission board

A mission is the unit of agent work. Each mission stores:

- **Title** — the outcome, not the tool name.
- **Agent lane** — Claude Code, Antigravity, Arena Agent, Codex, Jules,
  Devin, OpenHands, or a custom/manual lane.
- **Status** — `Spec → Queued → Running → Needs you → Review / Eval →
  Ship-ready → Shipped`.
- **Spec** — goal, context, acceptance criteria, out-of-scope items, risks.
- **Skills** — reusable capabilities the agent should apply.
- **Eval rubric** — one pass/fail criterion per line. Paste lines such as
  `- [x] Tests pass` to pre-check items.
- **Repo/workspace, evidence link, notes/blockers, timestamps.**

Cards can be **dragged between columns** to change status (the status menu
does the same thing for keyboard/touch users). Dropping a card on
**Shipped** still has to pass the ship gate below, and a successful ship
celebrates with a short confetti burst (skipped when your OS requests
reduced motion).

Local state lives in `dash-agent-ops-v1`. The board is included in dashboard
config export/import (the legacy `CommandOS-1.5` format identifier is
unchanged; `agentOps` is an additive optional field).

### Ship gate

The **Ship** button stays disabled until:

1. the mission is in **Review / Eval** or **Ship-ready**, and
2. every rubric item is checked (an empty rubric counts as complete so
   quick tasks are not trapped).

Choosing **Shipped** from the status menu enforces the same gate. This is a
human-in-the-loop guardrail, not proof that the work is correct — attach
evidence (PR, test output, eval run, doc) and review the diff.

### Dispatch prompt

**Copy dispatch prompt** builds a handoff containing the mission, workspace,
spec, skills, rubric, notes, and evidence link, plus a workflow instruction:
plan briefly, make the smallest correct change, run tests/evals, inspect the
diff, and report evidence/risks. Paste it into the chosen agent.

### Spec / skill / eval kit

The kit panel copies four scaffolds:

- **Spec template** — goal, context, acceptance criteria, non-goals, risks.
- **Skill brief** — when to use it, inputs, procedure, allowed tools,
  failure modes, output format.
- **Eval plan** — happy path, edge case, regression, automatic/human checks,
  evidence to capture.
- **Ship rubric** — acceptance verified, tests/evals green, scoped diff,
  docs updated, risks explicit.

## Fleet visibility: what is possible

A static GitHub Pages dashboard cannot magically read another app's live
terminal. Agent Ops therefore supports four honest paths, from zero-setup to
near-live:

### 1. Manual fleet (always works)

If no imported sessions exist, fleet cards are derived from missions in
Queued/Running/Needs you/Review. Move a mission to **Needs you** when an
agent is blocked on you; move it to **Running** when a session is active.

### 2. GitHub bridge — `agent-status.json` (recommended cross-device path)

Write this file to the connected private `scratch` repo (the same GitHub
connection the Scratchpad uses), then choose **Load GitHub status** in
Agent Ops:

```json
{
  "generatedAt": "2026-12-25T18:00:00Z",
  "sessions": [
    {
      "agent": "Claude Code",
      "name": "dash",
      "model": "claude-sonnet",
      "status": "running",
      "task": "Refactor the API client",
      "detail": "Last tool: Edit · src/api.ts",
      "cwd": "/Users/you/code/dash",
      "branch": "arena/refactor",
      "url": "https://github.com/owner/repo/pull/123",
      "tokens": "48,210",
      "updatedAt": "2026-12-25T17:59:00Z"
    }
  ]
}
```

Accepted aliases include `state`/`phase` for status, `workspace`/`repo` for
cwd, `currentTask`/`prompt` for task, `gitBranch`, and `sessionId`. Status
values normalize to `running`, `waiting`, `done`, `error`, `idle`, or
`unknown`.

The board itself can also be saved/loaded as `agent-ops.json` in the same
repo via **Save board to GitHub** / **Load board**. Loading replaces the
local board, so use it deliberately.

### 3. Local import — paste JSON or choose a transcript file

**Import fleet status** accepts:

- pasted status JSON (schema above, a single session object, or an array);
- Antigravity-style metadata JSON with cwd/model/usage/state fields;
- a Claude Code transcript `.jsonl` file.

Claude Code transcripts live under
`~/.claude/projects/<encoded-project>/<session-id>.jsonl` (on Windows,
`%USERPROFILE%\.claude\projects\...`). Agent Ops parses the file **in the
browser only** and summarizes: project from `cwd`, branch, model, latest
user prompt, last tool name/target, token total, and timestamp. Shell
commands and tool inputs are not copied into the fleet card. A transcript
import is a snapshot labeled idle — open Claude Code for live state.

### 4. Hooks / local server metadata (near-live)

Claude Code hooks receive JSON on stdin (`session_id`, `transcript_path`,
`cwd`, `hook_event_name`, …) at `SessionStart`, `UserPromptSubmit`, `Stop`,
and `SessionEnd`. A small local script can merge those events into
`agent-status.json`, optionally parsing the transcript tail for model/task/
tool details. If that file is written inside a cloned `scratch` repo and
committed/pushed, the GitHub bridge above makes it visible cross-device.
Without the push step, paste/import the file locally instead.

Antigravity's local server/Agent View and Remote Control surfaces expose
live agent metadata (workspace, model, token usage, state, pending
approvals). Capture whatever JSON your installed version emits — a status
pipe, exported metadata, or a wrapper around `agy server` — and paste/import
it; the normalizer accepts the common field aliases above.

## Privacy and safety notes

- Missions and imported sessions are stored only in this browser's
  `localStorage` unless you export config or use the explicit GitHub
  buttons.
- Transcript imports are parsed locally; the dashboard sends nothing from
  them to a server.
- Imported text is clamped and rendered as text. Evidence/session links must
  be `http(s)` URLs or safe in-dashboard paths.
- `agent-status.json` can contain paths, prompts, and operational details.
  Keep it in a private repo and redact anything sensitive before pushing.
- The GitHub connection is the existing Scratchpad GitHub App/token path;
  Agent Ops never stores a new credential.

## Keyboard shortcuts

- `/` — focus global search
- `Alt+O` — Agent Ops
- `Alt+L` — Launchpad
- `Alt+N` — new mission
- `?` — help

## References

- Claude Code sessions/transcripts: <https://code.claude.com/docs/en/sessions>
- Claude Code hooks: <https://claude.com/resources/articles/how-to-configure-hooks>
- Antigravity Agent Manager: <https://antigravity.google/docs/cli/commands/agents/>
- Antigravity features/Remote Control: <https://antigravity.google/docs/features/>
