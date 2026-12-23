# E12 offline verification options

Checked 2026-11-29. No package installation or network access was attempted as
part of this audit.

## Local Nx and compiler availability

- `command -v nx` resolves a global Nx executable at
  `/Users/matteo/.nvm/versions/node/v26.13.0/bin/nx`.
- `nx --version` reports **Local: Not found; Global: v24.0.3**. The workspace
  declares Nx `^24.0.6`; its local Nx modules and CLI links are absent from
  `node_modules`.
- A direct offline attempt,
  `NX_DAEMON=false NX_ISOLATE_PLUGINS=false NX_NO_CLOUD=true nx graph --print`,
  exits 1 before graph construction with `Could not find Nx modules at
"/Users/matteo/Projects/GitHub/tsparticles/tsparticles". Have you run npm/yarn install?`
  and writes no graph JSON. Global Nx is therefore not a usable substitute for
  the workspace installation.
- `node_modules/.bin/tsc` and `node_modules/.bin/nx` are absent. The checkout's
  `node_modules` contains caches and a pnpm store directory but no linked
  workspace dependency tree or `.bin` commands. A prior `pnpm nx` attempt
  triggered registry requests for missing tarballs and failed DNS resolution;
  see `after-migration-graph.txt`.

## Existing artifacts

- `core/dist` contains ESM, CJS, browser and declaration outputs, but its files
  are timestamped 2026-11-27 21:26. The current `core/src/index.ts` is newer
  (2026-11-28 22:38), so those outputs predate current source and are not
  valid build evidence for this E12 tree.
- `.nx/cache` contains terminal-output records from prior runs, but no current
  graph was found or generated. Cached logs are historical task outputs and do
  not establish that current changed source passes.

## What can still be checked offline

- `node scripts/check-e12-boundary.cjs` is executable with the installed Node
  runtime and passes (193 direct engine packages classified as composer/app/
  test roots).
- `git diff --check` is executable and passes.
- Source/manifest/importer audits can be performed with Node or shell scripts,
  but they do not replace compilation, test execution, public export
  resolution, or bundle measurements.

## Frozen lockfile and offline install attempt

- Corrected E12 workspace importers for `interactions/external/connect`,
  `interactions/external/particle`, `interactions/particles/attract`, and
  `interactions/particles/repulse`: core is a peer/dev dependency in their
  manifests, not a runtime dependency. The boundary checker now compares core
  importer groups against the workspace manifest groups.
- `pnpm install --offline --frozen-lockfile --ignore-scripts` now confirms the
  lockfile is up to date and passes pnpm's supply-chain check (5,737 entries),
  but cannot materialize the workspace because the local store lacks the
  `resolve-package-path@2.0.0` tarball. It fails with
  `ERR_PNPM_NO_OFFLINE_TARBALL`; no network install was attempted.
- The failed offline install did not create `node_modules/.bin/nx` or
  `node_modules/.bin/vitest`. pnpm also reports Node 26.13.0 is outside the
  declared engine range for `mktemp@2.0.3` (20, 22, or 24).

## E12 validation still requires the workspace toolchain

The Nx project graph, engine/core/extension builds, test suite, lint/format,
affected-set and task-hash comparisons, and representative bundle/runtime
output measurements cannot be established from the available local binaries or
stale artifacts or incomplete offline package store. They need the repository's installed workspace dependencies
and must be rerun against the current tree. This evidence does not treat the
earlier E12 builds or cached task outputs as current passes.

## Follow-up after dependency installation

The user ran `pnpm i` on 2026-11-29. The workspace toolchain is now available:
`pnpm nx --version` resolves local Nx 24.0.6; local `tsc` and Vitest are
installed. Nx generated a current 458-project graph and three affected-set
explanations (99 engine, 422 core, 24 extension build tasks). `@tsparticles/core`
build passed 20/20 tasks, `@tsparticles/engine` passed 21/21, and
`@tsparticles/cli-create-utils:test` passed 55/55. Nx Cloud still reports DNS
`ENOTFOUND` and plugin-worker socket `EPERM`, but local execution continues.

The first full core-affected build scheduled 458 tasks: 265 succeeded, 36 were
cached, 50 failed on lint in packages touched by the migration, and 143 were
skipped. Those package lint/type fixes and a clean rerun remain in progress.
The earlier offline/store notes above record the pre-install state and are
historical; they no longer describe current binary availability.
