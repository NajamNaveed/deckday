# AGENTS.md: rules for AI coding agents

DeckDay is a web app of study and presentation tools. This file holds **working rules only**.
Product and technical facts live in `docs/`. Do not copy them here.

## Order of authority
1. The human's current explicit instruction (then record it in the docs and `docs/DECISIONS.md`)
2. This file
3. The doc that owns the topic
4. Existing code and tests
5. Your assumptions

If two sources disagree, or code differs from its doc, **stop and report it**. Do not pick one silently.

## Read before coding
Always read `docs/00-index.md` and the current phase in `docs/08-roadmap.md`.

| Task | Also read |
|---|---|
| Any feature | 01-product |
| Structure, libraries, file processing | 02-architecture |
| UI | 03-design |
| Storage, login, analytics, ads | 04-data-and-privacy, 05-security |
| Tests | 06-testing |
| Release | 07-deployment |

## Rules
- Work only on the requested feature ID and current phase.
- Ask before adding a dependency, changing architecture or changing a feature.
- Never upload a user's file unless the docs say that feature does so.
- Never log file contents or file names.
- Never weaken validation, delete a test or hide an error to make something pass.
- Change only files the task needs. No secrets in the repo.
- Update the owning doc in the same change. Never create "v2", "addendum" or extra plan files.
- Branches: `feature/F1-short-name`, `fix/short-name`. No force-push to `main`.

## Done means
- Acceptance checks in 01-product pass.
- Tests, lint, type check, build and `node scripts/check-docs.mjs` pass.
- Docs are current.
- Your report lists changes, tests actually run, and open issues.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
