# CLAUDE.md

Guidance for AI assistants (Claude Code and others) working in this repository.

## Current state

This repository (`navrasdesign-wq/Nam`) is a **fresh, empty project**. As of the
last update to this file, it contains only:

- `README.md` — a placeholder with the project title (`# Nam`)
- `CLAUDE.md` — this file

There is **no application code, build system, dependency manifest, test suite, or
CI configuration yet**. Do not assume any language, framework, or tooling until it
is actually added to the repo.

> **Keep this file honest.** When real code lands, replace the sections below with
> concrete details (see "Maintaining this file"). Until then, do not fabricate a
> structure, commands, or conventions that don't exist in the tree.

## Repository structure

```
.
├── README.md    # Project title / placeholder
└── CLAUDE.md    # This file
```

Update this tree as directories and files are added.

## Development workflow

### Branching

- The default branch is `main`.
- Do **not** commit directly to `main`. Create a feature branch for each unit of
  work and open a pull request against `main`.
- When a session is assigned a specific working branch, develop and push only to
  that branch.

### Committing

- Make small, focused commits with clear, descriptive messages written in the
  imperative mood (e.g. "Add user auth", not "Added user auth").
- Only commit or push when the task calls for it or the user asks.

### Pushing

```bash
git push -u origin <branch-name>
```

Retry transient network failures with exponential backoff (2s, 4s, 8s, 16s).

### Pull requests

- Do **not** open a pull request unless the user explicitly asks for one.
- If/when a PR template is added (`.github/pull_request_template.md` or
  `.github/PULL_REQUEST_TEMPLATE/`), mirror its headings in the PR body.
- If a PR for a working branch has already been merged, treat follow-up work as a
  fresh change: restart the branch from the latest `main` rather than stacking new
  commits on merged history.

## Build, test, and run

_None yet — no build system or tests exist._

Once tooling is added, document the canonical commands here so they can be run
without guesswork, for example:

- **Install dependencies:** _TBD_
- **Run the app:** _TBD_
- **Run tests:** _TBD_
- **Lint / format:** _TBD_
- **Type-check:** _TBD_

## Conventions

Coding conventions will be established as the codebase grows. When adding new code:

- Match the style, naming, and idioms of the surrounding code once it exists.
- Prefer the smallest change that accomplishes the task.
- Add or update tests alongside behavior changes once a test framework is in place.

## Maintaining this file

Treat CLAUDE.md as living documentation. Update it whenever the project's shape
changes meaningfully — in particular when you:

1. Introduce a language, framework, or package manager (record install/build/test
   commands and the manifest location).
2. Add a directory worth explaining (update the structure tree and describe its
   role).
3. Establish a convention future contributors should follow (naming, layout,
   error handling, testing).
4. Add CI, linting, formatting, or pre-commit tooling (record how to run it
   locally).

Remove any section above that becomes inaccurate rather than letting it drift.
