# E12 final validation checkpoint — 2026-11-29

E12's engine/core boundary migration and acceptance checks are complete.

## Static boundary and dependency state

- `node scripts/check-e12-boundary.cjs`: passed. It reports 193 direct engine
  package roots classified as composers, applications, or test consumers.
- The extension inventory reconciles to 326 independent packages with no
  direct engine edge, 22 integrated preset composers retaining engine by
  design, and `utils/tests` retaining engine for tests.
- `pnpm install --offline --frozen-lockfile --ignore-scripts --lockfile-only`:
  passed for all 459 workspace projects.
- `git diff --check`: passed after migration and temporary hash probes were
  restored.

## Build and test results

- Full affected build after the Core contract change: **458/458 tasks
  succeeded** with Node 24 outside the sandbox, including
  `@tsparticles/angular-demo:build` and the Electron demo.
- Full primary Vitest suite: **61 files / 945 tests passed**.
- `BrowserIIFE.ts`: **1 file / 3 tests passed**, covering Core-before-Engine
  bootstrap, Slim namespace merging, and plugin global resolution.
- `@tsparticles/angular-demo` directly depends on `@tsparticles/core`, as
  required by Angular's `preserveSymlinks: true` package resolution. Node ESM
  resolution succeeds for Core, Engine, and Basic. Inside the sandbox, Angular's
  esbuild service deadlocked even after replacing the entrypoint with a minimal
  Angular application. With Node 24 outside the sandbox, both a direct Angular
  development build and the full Nx affected build passed. The full Nx build
  ran with `PATH=/Users/matteo/.nvm/versions/node/v24.21.0/bin:$PATH` and
  `require_escalated`.

## Nx affected-set and task-hash evidence

Affected project sets were queried with `pnpm nx show projects --affected`:

- An engine-only source change (`engine/src/Core/Engine/Engine.ts`) affected
  **99 projects**.
- A Core contract source change (`core/src/Interfaces/IEngine.ts`) affected
  **422 projects**.

The task-hash probe ran `@tsparticles/shape-cards:build` four times and restored
the source files byte-for-byte afterward:

| Probe                                  | `shape-cards:build` hash | Result    |
| -------------------------------------- | -----------------------: | --------- |
| Baseline                               |    `2825468745093431693` | baseline  |
| Temporary engine-only source comment   |    `2825468745093431693` | unchanged |
| Temporary Core contract source comment |   `14372195348985666568` | changed   |
| Temporary `shape-cards` source comment |    `8677577078910888995` | changed   |

This confirms an engine implementation edit no longer invalidates an independent
extension task, while Core contract and package-local edits do.

## Output and exports

Measured built directory sizes (`du -sh`):

| Output               |   Size |
| -------------------- | -----: |
| `core/dist`          | 2.2 MB |
| `engine/dist`        | 3.5 MB |
| `bundles/basic/dist` | 816 KB |
| `bundles/all/dist`   | 2.4 MB |
| `bundles/slim/dist`  | 1.1 MB |

Core's public ESM and CJS entry points both successfully expose
`getRangeValue`; its public declaration, import, and require export targets all
exist. The BrowserIIFE test verifies the browser-global output at runtime.

## Acceptance

The acceptance criteria are met. E12 is accepted for progression; this does not
authorize a release, publication, or deployment. No commit or version bump was
performed.
