# OK-FP

Functional Programming Jetpack for TypeScript.

## Project Structure

Single-package library (not a monorepo):

- `src/` - Source code, one directory per effect type
- `docs/` - VitePress documentation site
- `dist/` - Build output (not committed)

Each effect type follows the same layout:

- `src/{type}/` - Implementation directory
- `src/{type}/index.ts` - Barrel re-export
- `src/{type}/model.ts` - Type definitions
- `src/{type}/constructors.ts` - Factory functions
- `src/{type}/helpers.ts` - Utility functions
- `src/{type}/{type}.ts` - Core implementation
- `src/{type}/{type}.spec.ts` - Tests
- `src/{type}/constructors.spec.ts` - Constructor tests
- `src/{type}/helpers.spec.ts` - Helper tests

## Tech Stack

- **Runtime:** Node.js (ESM)
- **Language:** TypeScript (strict mode)
- **Build:** tsdown
- **Test:** vitest (with `@vitest/coverage-v8`)
- **Lint:** oxlint
- **Format:** oxfmt
- **Docs:** VitePress

## Commands

```bash
npm run lint          # Run oxlint and check formatting with oxfmt
npm run format        # Format src/ with oxfmt
npm run typecheck     # Run tsc --noEmit
npm run test          # Run vitest
npm run build         # Build with tsdown
npm run docs:dev      # Dev server for docs
npm run docs:build    # Build docs
```

## Key Conventions

- Tests are co-located with source files using `.spec.ts` suffix
- Imports use `.js` extensions (ESM convention for TypeScript)
- `clearMocks: true` is set globally in vitest config. No need to manually reset mocks.
- Each effect type has its own barrel export in `src/{type}/index.ts`. The package has one entry point, `ok-fp`, which
  re-exports all effects from `src/index.ts`.
- Test utilities for algebraic laws (functor, monad, applicative) live in `src/testUtils/`

## Agent Guidelines

`AGENTS.md` is the single source of truth for all coding agents. `CLAUDE.md` only imports this file. Change rules here,
not there.

### Permissions

- **Allowed without asking:** non-mutating npm scripts (`lint`, `typecheck`, `test`, `build`), reading project files, creating commits.
- **Requires permission:** `npm install` or any command that modifies project dependencies, pushing to origin.

### Quality Assurance

After a batch of code changes, verify that QA scripts pass (`lint`, `typecheck`, `test`) and that the package builds correctly before considering the work done.

### General Rules

- Read existing code before modifying it. Understand the patterns in use.
- Keep changes minimal and focused. Do not refactor surrounding code unless asked.
- Follow existing conventions. Do not introduce new patterns without discussion.

### Code Style

- TypeScript strict mode. All compiler options in `tsconfig.json` are intentional.
- Functional style. Prefer `const`, pure functions, and immutable data.
- No classes except for the effect type implementations.
- ESM imports with `.js` extensions (e.g., `import foo from "./foo.js"`).
- Use oxlint for linting and oxfmt for formatting (including import order). Do not override their rules without
  discussion.

### Writing Style

Use the `asd-ste100` skill (`.agents/skills/asd-ste100/SKILL.md`) for all text you write: docs, ADRs, JSDoc, code
comments, commit messages, PR descriptions, and changelog entries. It applies ASD-STE100 Simplified Technical English.

- Docs, ADRs, JSDoc, comments, commits, PRs, changelog: use the skill's STE-flavored mode.
- Error messages and other text that a program or an agent parses: use the skill's strict mode.
- Be strict and concise. No filler, no fluff.
- Never use em dashes in docs, comments, or commit messages. Use commas, periods, or parentheses instead.
- Markdown files (docs, ADRs) should have lines wrapped at 120 characters max.

### Comments and READMEs

- Never change a README file (`README.md` or any other README) without the user's approval. Ask first.
- Never write code comments. This covers `//` comments and `/* */` comments.
- The only comments you may add or change are JSDoc comments (`/** */`) that are part of the public documentation.
- Tool directives are not prose comments, for example `oxlint-disable`. Keep the ones that exist. Add a new one only when
  no code change can fix the lint error, and tell the user.
- Explain code in the commit message or in the PR description, not in a comment.

### Testing

- Co-locate tests with source: `foo.ts` -> `foo.spec.ts`
- Use vitest (`describe`, `it`, `expect`)
- Name every test case using the `it("should ...", ...)` convention.
- Test behavior, not implementation. Prefer testing public API surfaces.
- Algebraic law tests (functor, monad, applicative) use shared helpers from `src/testUtils/`

### Commits & PRs

- Use conventional commits (e.g., `feat:`, `fix:`, `refactor:`, `test:`, `docs:`, `chore:`).
- One logical change per commit.
- PR descriptions should explain the "why", not just the "what".
- CI must pass: lint, typecheck, test, build.
