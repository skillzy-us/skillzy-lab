# Skillzy Lab — Instructions for Claude Code

## MVP task list — source of truth (read this first)

The plan of record for the MVP build is [`docs/mvp-tasks.md`](./docs/mvp-tasks.md). **This file is the single source of truth for what to work on and what's done.** It takes precedence over the Todoist "Skillzy MVP" filter, which is now just a mirror for at-a-glance planning — if the two ever disagree, this file wins.

- At the start of a coding session, read `docs/mvp-tasks.md` and pick up the next unchecked item, respecting the phase order (Phase 0 → 1 → 2 → pre-launch → ship).
- When a task lands, check it off (`- [x]`), add a short note (what / where) and the date, and record it in today's session log.
- Stay within MVP scope. Don't start deferred work (Track 2–4, parent override, School Edition, Harden & Scale) without an explicit decision to change scope — and if scope changes, update `docs/mvp-tasks.md` first.

## Session logging (do this every session)

This repo keeps a running log of work in [`docs/session-logs/`](./docs/session-logs), one markdown file per calendar day (`YYYY-MM-DD.md`).

- At the start of a session in this repo, check whether today's log file exists in `docs/session-logs/`. If it doesn't, **remind the user** and offer to create it.
- Throughout the session, keep today's file updated with:
  - **What was accomplished**
  - **Any bugs or issues hit**, and how they were resolved
  - **Follow-ups or hanging items** that still need to get done
- Look at an existing file in `docs/session-logs/` for the format to match.
- If a session spans work already logged earlier the same day, update that day's existing file rather than creating a second one.
