# Codebase Structure

**Analysis Date:** 2026-04-10

## Directory Layout

```text
tsparticles/
├── foundation/             # Packages shared across the workspace
│   ├── core/               # Extension contracts and shared runtime utilities
│   └── engine/             # Engine, Container, rendering, options, and exports
├── bundles/                # Distribution packages composing multiple feature packages
├── plugins/                # Optional plugin packages (interactivity, effects, masks, motion, etc.)
├── interactions/           # External/particles/light interaction packages
├── updaters/               # Particle updater packages (opacity, size, rotate, etc.)
├── shapes/                 # Shape drawer packages
├── paths/                  # Path generator packages
├── effects/                # Visual effect packages
├── utils/                  # Shared utility packages + tests package
├── demo/                   # Demo applications (vite, vanilla server, electron, static)
├── docs/                   # Generated documentation output
├── scripts/                # Workspace automation scripts
├── nx.json                 # Nx workspace task/caching defaults
├── pnpm-workspace.yaml     # Workspace package topology
└── package.json            # Root scripts/toolchain configuration
```

## Directory Purposes

**`foundation/core/`:**

- Purpose: Shared contracts and runtime utilities for tsParticles extensions in `@tsparticles/core`.

**`foundation/engine/`:**

- Purpose: Central runtime and public API package `@tsparticles/engine`.
- Contains: Source in `foundation/engine/src/*`, build configs (`foundation/engine/tsconfig*.json`, `foundation/engine/rolldown.config.js`), package metadata `foundation/engine/package.json`.
- Key files: `foundation/engine/src/index.ts`, `foundation/engine/src/Core/Engine/Engine.ts`, `foundation/engine/src/Core/Container/Container.ts`, `foundation/engine/src/exports.ts`.

**`bundles/`:**

- Purpose: Curated package distributions that compose many feature packages.
- Contains: One package per bundle under `bundles/*` with `src/index.ts` and `src/bundle.ts`.
- Key files: `bundles/basic/src/index.ts`, `bundles/slim/src/index.ts`, `bundles/full/src/index.ts`, `bundles/all/src/index.ts`, `bundles/confetti/src/confetti.ts`, `bundles/fireworks/src/fireworks.ts`.

**`plugins/`:**

- Purpose: Feature plugins installed into engine plugin manager.
- Contains: Per-plugin packages with loaders, plugin implementation, option models.
- Key files: `plugins/emitters/src/index.ts`, `plugins/emitters/src/plugin.ts`, `plugins/emitters/src/interaction.ts`, `plugins/absorbers/src/index.ts`.

**`interactions/`:**

- Purpose: Interaction behavior packages grouped by domain (`external`, `particles`, `light`).
- Contains: Interactor loaders and runtime classes.
- Key files: `interactions/external/repulse/src/index.ts`, `interactions/particles/links/src/index.ts`, `interactions/light/src/index.ts`.

**`updaters/`:**

- Purpose: Particle update-step extensions.
- Contains: Loader + updater implementation per package.
- Key files: `updaters/opacity/src/index.ts`, `updaters/size/src/index.ts`, `updaters/rotate/src/index.ts`.

**`shapes/`:**

- Purpose: Shape drawer extensions.
- Contains: Loader + shape drawer class per package.
- Key files: `shapes/circle/src/index.ts`, `shapes/path/src/index.ts`, `shapes/text/src/index.ts`.

**`paths/`:**

- Purpose: Path generator plugins.
- Contains: Path-specific package implementations (grid, noise, spiral, svg, etc.).
- Key files: `paths/grid/package.json`, `paths/svg/package.json`, `paths/perlinNoise/package.json`.

**`effects/`:**

- Purpose: Effect drawer packages for post/extra visual effects.
- Contains: Effect packages and loader entrypoints.
- Key files: `effects/bubble/package.json`, `effects/filter/package.json`, `effects/trail/package.json`.

**`utils/`:**

- Purpose: Shared utility packages and test harness package.
- Contains: Utility libraries (`utils/canvasUtils`, `utils/configs`, noise/path helpers) and Vitest package `utils/tests`.
- Key files: `utils/tests/vitest.config.ts`, `utils/configs/package.json`, `utils/canvasUtils/package.json`.

**`demo/`:**

- Purpose: Runtime showcase applications for browser/server/electron.
- Contains: Vite TS app, Express + Pug demo app, Electron demo, static demo site.
- Key files: `demo/vite/src/main.ts`, `demo/vanilla/app.ts`, `demo/electron/app/index.js`, `demo/electron/client/client.js`, `demo/vanilla_new/js/404.js`.

## v5 implementation overlay — verified 2026-11-17

The 2026-04-10 analysis below is historical. E3 has created logical Core domains;
[the v5 handovers](../handovers/README.md) track contract and audit closure. The
engine remains one package and keeps its root and `/lazy` public entrypoints.

- Additional migration surfaces: `wrappers/`, `templates/`,
  `cli/commands/create-utils/`, CLI bundled templates and `integrations/mcp-server/`.
  Discover exact codegen files before editing; include generated snippet strings.
- Build infrastructure: `cli/commands/build/` selects standard Rollup and optional
  Webpack/Rolldown; adapters live under `cli/utils/`. Avoid assuming Webpack-only.
- `foundation/engine/src/exports.ts` and `export-types.ts` control public surface; domain
  indexes will be selective. Package `exports` and dependency rules enforce
  different boundaries and both need validation.
- Generated `dist/` and `docs/` are ignored build outputs; their presence on disk
  does not mean they are tracked or current.

### E7 rendering overlay — 2026-11-24

CanvasManager retains DOM/offscreen surface ownership, CSS, size/Retina and
context capability setup; RenderManager retains the specialized layer/draw
pipeline. Module-local numeric layers do not add a package or subpath. Retired
observers/media callbacks cannot repair a replacement scene; destroyed renderers
release their context. Nested particle draws isolate scratch and canvas state.
Interactivity DOM guards allow the All composition to start/stop in a worker.
See [the method and ownership inventory](../handovers/V5-E7-REVIEW.md).

## Key File Locations

**Entry Points:**

- `foundation/engine/src/index.ts`: Primary engine import path; creates/reuses the exported singleton and exports API/types. It does not assign `globalThis.tsParticles`.
- `foundation/engine/src/browser.ts` and `foundation/engine/src/index.lazy.ts`: Browser/global and lazy entrypoints; both assign `globalThis.tsParticles`. This current entrypoint behavior is distinct from the planned v5 singleton-removal work. There is no current engine `bundle.ts`.
- `bundles/basic/src/index.ts`: Minimal curated loader.
- `bundles/slim/src/index.ts`: Mid-size curated loader.
- `bundles/full/src/index.ts`: Full compatibility loader.
- `bundles/all/src/index.ts`: Maximal feature loader.
- `demo/vite/src/main.ts`: Vite demo runtime bootstrap.
- `demo/vanilla/app.ts`: Express demo server bootstrap.

**Configuration:**

- `nx.json`: Nx target defaults, caching inputs, cloud config.
- `pnpm-workspace.yaml`: Package location globs and workspace linking mode.
- `package.json`: Root build orchestration scripts.
- `tsconfig.json`: Root TypeScript baseline.

**Current Core domain tree:**

```text
foundation/engine/src/Core/
├── Canvas/       CanvasManager, CanvasOwnership
├── Container/    Container, EventListeners, Retina
├── Engine/       Engine, PluginManager
├── Particles/    Particle, ParticlesManager, Ranges, SpatialHashGrid, Vectors
├── Rendering/    RenderManager
└── Interfaces/   Shared extension contracts (currently cross-domain)
```

Each domain has a selective type barrel. Root exports remain explicit. The folder
moves preserve algorithms; E3 audit and consumer verification are still in progress.

**Core Logic (historical paths in the analysis below may be stale):**

- `foundation/engine/src/Core/Engine/Engine.ts`: Engine lifecycle, loading, and per-engine registration.
- `foundation/engine/src/Core/Engine/PluginManager.ts`: Per-engine registries for plugins/updaters/shapes/effects.
- `foundation/engine/src/Core/Container/Container.ts`: Container lifecycle, animation loop, and plugin wiring.
- `foundation/engine/src/Core/Canvas/CanvasManager.ts`: Canvas acquisition, sizing, and drawing context ownership.
- `foundation/engine/src/Core/Rendering/RenderManager.ts`: Per-frame draw orchestration and plugin render hooks.
- `foundation/engine/src/Core/Particles/ParticlesManager.ts`: Particle creation/update/density/spatial indexing.
- `foundation/engine/src/Core/Particles/Particle.ts`: Particle runtime facade and state.

**Testing:**

- `utils/tests/src/tests/*.ts`: Main workspace test suites.
- `utils/tests/vitest.config.ts`: Vitest runtime configuration.

## Naming Conventions

**Files:**

- Class/major type files use PascalCase in engine core: `foundation/engine/src/Core/Container.ts`, `foundation/engine/src/Core/RenderManager.ts`.
- Package entry files use lowercase `index.ts` plus optional companion files (`plugin.ts`, `interaction.ts`, `bundle.ts`).
- Interfaces/types commonly use `I*` prefixes in dedicated folders: `foundation/engine/src/Core/Interfaces/IParticleUpdater.ts`, `foundation/engine/src/Options/Interfaces/IOptions.ts`.

**Directories:**

- Workspace feature directories are categorized by capability: `plugins/`, `interactions/`, `updaters/`, `shapes/`, `paths/`, `effects/`.
- Package directories are generally lowercase or camelCase (`plugins/backgroundMask`, `paths/simplexNoise`).

## Where to Add New Code

**New Feature:**

- Primary code: Create a new package under the matching capability root (`plugins/<feature>/`, `interactions/<domain>/<feature>/`, `updaters/<feature>/`, `shapes/<feature>/`, `paths/<feature>/`, `effects/<feature>/`).
- Tests: Add or extend tests under `utils/tests/src/tests/` and/or package-local test location if already present.

**New Component/Module:**

- Engine-level runtime changes: place under `foundation/engine/src/Core/*` for lifecycle/render/update behavior, `foundation/engine/src/Options/*` for option model changes, and re-export from `foundation/engine/src/exports.ts` / `foundation/engine/src/export-types.ts` if public.
- Package-level extension: place in package-local `src/` and expose via `src/index.ts` loader.

**Utilities:**

- Shared helpers: prefer existing utility packages in `utils/*`.
- Engine-internal helpers: place under `foundation/engine/src/Utils/*` only when tightly coupled to engine internals.

## Special Directories

**`docs/`:**

- Purpose: Generated TypeDoc output used for published/reference docs.
- Generated: Yes.
- Committed: No by default (`docs/` is ignored; website authored docs are an exception).

**`dist/` directories inside packages (for example `foundation/engine/dist/`, `bundles/full/dist/`):**

- Purpose: Build artifacts for package publishing/consumption.
- Generated: Yes.
- Committed: No by default (`dist/` is ignored); verify any explicit exceptions with Git.

**`.planning/codebase/`:**

- Purpose: Architecture/planning reference docs consumed by GSD workflows.
- Generated: No (authored analysis documents).
- Committed: Yes.

**`.nx/`:**

- Purpose: Nx local cache/state.
- Generated: Yes.
- Committed: No (workspace cache directory).

---

_Structure analysis: 2026-04-10_
