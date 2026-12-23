# Architecture

**Analysis Date:** 2026-04-10

## Pattern Overview

**Overall:** Modular plugin-based monorepo architecture centered on a shared engine kernel.

**Key Characteristics:**

- Core runtime is isolated in `foundation/engine/src/*` and exposed through stable package entrypoints in `foundation/engine/src/index.ts` and `foundation/engine/src/exports.ts`.
- Feature behavior is composed at runtime through plugin registration (`engine.pluginManager.register(...)`) from package-local loaders like `plugins/*/src/index.ts`, `interactions/*/src/index.ts`, `updaters/*/src/index.ts`, and `shapes/*/src/index.ts`.
- Consumer-facing bundles (`bundles/basic`, `bundles/slim`, `bundles/full`, `bundles/all`) aggregate sets of plugin loaders with lazy `import(...)` orchestration.

## Layers

**Engine Kernel Layer:**

- Purpose: Own engine lifecycle, container orchestration, particle update/render loops, and plugin registration infrastructure.
- Location: `foundation/engine/src/Core/*`, `foundation/engine/src/Utils/*`, `foundation/engine/src/Options/*`, `foundation/engine/src/index.ts`.
- Contains: `Engine`, `Container`, `ParticlesManager`, `RenderManager`, options model classes, shared math/utils.
- Depends on: Internal engine modules and browser globals (`globalThis`, canvas APIs, `fetch` in `foundation/engine/src/Core/Engine/Engine.ts`).
- Used by: All workspace feature packages and all published bundles via `@tsparticles/engine`.

**Feature Package Layer (Plugins / Interactions / Shapes / Updaters / Paths / Effects):**

- Purpose: Encapsulate one behavior per package and register that behavior into the engine.
- Location: `plugins/*/src/*`, `interactions/*/*/src/*`, `shapes/*/src/*`, `updaters/*/src/*`, `paths/*/src/*`, `effects/*/src/*`.
- Contains: `load*` functions that call `engine.checkVersion(__VERSION__)` and `engine.pluginManager.register(...)`.
- Depends on: `@tsparticles/engine` and sometimes other feature packages (for example interactivity dependencies in `interactions/external/repulse/src/index.ts`).
- Used by: Bundle packages and direct consumers.

**Bundle Composition Layer:**

- Purpose: Define opinionated feature sets (basic/slim/full/all/confetti/fireworks/pjs compatibility) and load dependencies in one call.
- Location: `bundles/*/src/index.ts`, `bundles/*/src/bundle.ts`.
- Contains: Aggregator loaders (`loadBasic`, `loadSlim`, `loadFull`, `loadAll`) with staged dynamic imports and `Promise.all` fan-out.
- Depends on: Engine package plus many feature packages (for example `bundles/all/src/index.ts`).
- Used by: Apps, demos, and end users importing bundle packages (`tsparticles`, `@tsparticles/all`, etc.).

**Application / Demo Layer:**

- Purpose: Run and demonstrate engine + bundles in runtime hosts.
- Location: `demo/vite/src/main.ts`, `demo/vanilla/app.ts`, `demo/electron/client/client.js`, `demo/vanilla_new/*`.
- Contains: Environment bootstrap, server/electron glue, and sample `engine.load(...)` usage.
- Depends on: Published workspace packages and host runtime frameworks (Vite/Express/Electron).
- Used by: Development, documentation, and manual verification.

**Workspace Orchestration Layer:**

- Purpose: Coordinate multi-package builds, caching, and dependency execution.
- Location: `nx.json`, `pnpm-workspace.yaml`, root `package.json`.
- Contains: Nx target defaults, package globs, root scripts (`nx run-many`, `nx affected`).
- Depends on: Nx + pnpm workspace metadata.
- Used by: CI and local development workflows.

## v5 planning overlay — verified 2026-11-03

This overlay was verified against runtime 4.5.1. The sections below are the April
architecture audit with targeted entrypoint corrections. Check these observations
against the current 4.6.0 checkout before using them.
The target architecture is [the v5 handover plan](../handovers/README.md), not an
already implemented state.

- Current singleton paths: `index.ts` / `index.lazy.ts` → `initEngine()` → global
  reuse or `new Engine()`. Engine already owns its PluginManager and container list.
- Custom random (`MathUtils._random`), scheduler (`_animationLoop`) and logger
  (`LogUtils._logger`) are module state. Removing only `tsParticles` does not
  isolate them. Handover 02 covers transitive uses and shared-state audit.
- `Engine.load()` dynamically imports Container. Core runtime classes including
  Engine, Container and CanvasManager are currently root type-only exports.
- CanvasManager has a resource-level transfer WeakMap; preserve browser resource
  semantics when defining ownership across engines.
- v5 scope: mandatory review of all engine sources, including Particle,
  ParticlesManager, Retina, registries, events, options and utilities. File-level
  coverage is tracked by handover 03; plugin compatibility by 08 and the browser
  namespace/external/bootstrap contract by 09 (initial decisions in 01).
- v5 target: explicit factory, per-engine services, domain folders with selective
  public indexes and import-boundary enforcement. Keep plugin option/type contracts
  reachable and compare actual shipped bytes before claiming a reduction.

## Data Flow

**Runtime Initialization and Animation Flow:**

1. Importing `foundation/engine/src/index.ts` creates the exported singleton via `initEngine()`, which can reuse `globalThis.tsParticles`. The standard index does not itself assign globals; `index.lazy.ts` and `browser.ts` do.
2. Consumer calls `engine.load(...)` (implemented in `foundation/engine/src/Core/Engine/Engine.ts`), which initializes plugin manager, resolves options (including optional URL fetch), creates/replaces a `Container`, and binds/creates canvas.
3. `Container.start()` in `foundation/engine/src/Core/Container/Container.ts` initializes plugins/drawers/updaters, computes effective options, initializes canvas + particles, and starts draw loop.
4. `RenderManager.drawParticles(...)` in `foundation/engine/src/Core/Rendering/RenderManager.ts` clears canvas, updates particles through `ParticlesManager.update(...)`, then renders particles and plugin overlays each frame.
5. Event dispatch (`EventDispatcher`, `EventType`) propagates lifecycle and particle events to plugins and consumers.

**Bundle and Plugin Loading Flow:**

1. A bundle loader (for example `bundles/slim/src/index.ts`) receives `Engine` and validates version with `engine.checkVersion(__VERSION__)`.
2. Bundle dynamically imports required feature loaders and calls each loader.
3. Each feature loader registers behavior using `engine.pluginManager.register(...)` and adds updaters/shapes/interactors/plugins.
4. Registered initializers are materialized per-container via `PluginManager.getEffectDrawers/getShapeDrawers/getUpdaters` when container starts.

**State Management:**

- Engine-level state is centralized in in-memory registries/maps: `Engine.#domArray` (`foundation/engine/src/Core/Engine/Engine.ts`) and `PluginManager` maps/sets (`foundation/engine/src/Core/Utils/PluginManager.ts`).
- Container-level mutable state (running/paused/destroyed/options/plugins) is maintained in instance fields in `foundation/engine/src/Core/Container/Container.ts`.
- Particle-level state is maintained in arrays plus spatial hash grid in `foundation/engine/src/Core/Particles/ParticlesManager.ts`.

## Key Abstractions

**Engine:**

- Purpose: Global orchestrator for containers and plugin lifecycle.
- Examples: `foundation/engine/src/Core/Engine/Engine.ts`, `foundation/engine/src/initEngine.ts`, `foundation/engine/src/index.ts`.
- Pattern: Singleton-like exported instance + reusable `Engine` class.

**Container:**

- Purpose: One rendering/runtime instance bound to one canvas/DOM scope.
- Examples: `foundation/engine/src/Core/Container/Container.ts`, `foundation/engine/src/Core/CanvasManager.ts`, `foundation/engine/src/Core/Retina.ts`.
- Pattern: Stateful lifecycle object (`init/start/play/pause/stop/destroy`).

**PluginManager:**

- Purpose: Registry and instantiation boundary for plugins, shapes, effects, updaters, easings, presets, and configs.
- Examples: `foundation/engine/src/Core/Utils/PluginManager.ts`.
- Pattern: Registry + deferred initializer execution.

**Feature Loaders (`load*`):**

- Purpose: Install one feature package into engine.
- Examples: `shapes/circle/src/index.ts`, `updaters/opacity/src/index.ts`, `interactions/external/repulse/src/index.ts`, `plugins/absorbers/src/index.ts`.
- Pattern: Version gate + `pluginManager.register(...)` + lazy import.

**Bundle Loaders (`loadBasic/loadSlim/loadFull/loadAll`):**

- Purpose: Compose many feature loaders into curated distributions.
- Examples: `bundles/basic/src/index.ts`, `bundles/slim/src/index.ts`, `bundles/full/src/index.ts`, `bundles/all/src/index.ts`.
- Pattern: Dependency fan-out with staged dynamic imports and `Promise.all`.

## Entry Points

**Engine Public Entrypoint:**

- Location: `foundation/engine/src/index.ts`
- Triggers: Package import of `@tsparticles/engine`.
- Responsibilities: Create/reuse singleton engine (`tsParticles`) and re-export public API/types. `index.lazy.ts` and `browser.ts` assign `globalThis.tsParticles`; this current entrypoint behavior is distinct from the planned v5 singleton-removal work.

**Engine Browser and Lazy Entrypoints:**

- Locations: `foundation/engine/src/browser.ts`, `foundation/engine/src/index.lazy.ts`. There is no current `foundation/engine/src/bundle.ts`.
- Responsibilities: Browser/global integration of the existing singleton. `browser.ts` also exposes random/logger globals; `index.lazy.ts` assigns the engine globally.

**Bundle Entrypoints:**

- Location: `bundles/*/src/index.ts` and `bundles/*/src/bundle.ts`
- Triggers: Import of bundle packages like `tsparticles` or `@tsparticles/slim`.
- Responsibilities: Register predefined feature sets and expose one `load*` entrypoint.

**Demo Entrypoints:**

- Location: `demo/vite/src/main.ts`, `demo/vanilla/app.ts`, `demo/electron/client/client.js`, `demo/electron/app/index.js`
- Triggers: Dev server startup or browser/electron app load.
- Responsibilities: Host runtime bootstrapping and `engine.load(...)` invocation.

## Error Handling

**Strategy:** Fail fast on version/runtime contract violations, log recoverable runtime failures, and return `undefined` for optional result paths.

**Patterns:**

- Version mismatch is thrown as `Error` via `Engine.checkVersion(...)` in `foundation/engine/src/Core/Engine/Engine.ts`.
- Runtime loop and recoverable operations use logger-based reporting (`getLogger().error/warning`) in `foundation/engine/src/Core/Container/Container.ts`, `foundation/engine/src/Core/Particles/ParticlesManager.ts`, `foundation/engine/src/Core/Engine/Engine.ts`.
- Optional workflows return `undefined` instead of throwing (for example `Engine.load(...)` fallback path in `foundation/engine/src/Core/Engine/Engine.ts`, particle add failures in `foundation/engine/src/Core/Particles/ParticlesManager.ts`).

## Cross-Cutting Concerns

**Logging:** `getLogger()` from `foundation/engine/src/Utils/LogUtils.ts` is used across engine core for warnings/errors.
**Validation:** Runtime API contract validation is performed via `engine.checkVersion(__VERSION__)` in every loadable package entrypoint (for example `bundles/full/src/index.ts`, `shapes/circle/src/index.ts`).
**Authentication:** Not applicable in core architecture; no auth layer exists in engine packages.

---

_Architecture analysis: 2026-04-10_

## v5 E3 architecture checkpoint — 2026-11-17

The engine source now uses logical `Core/Engine`, `Container`, `Canvas`,
`Rendering`, and `Particles` folders. It remains one publishable package; internal
Core-to-package-entrypoint and Core-to-domain-barrel rules are configured. Typed
contract decisions for Particle, options, extension capabilities, and C0 color are
recorded in [the E3 decisions](../handovers/V5-ARCHITECTURE-DECISIONS.md) and
[color decisions](../handovers/V5-COLOR-DECISIONS.md). E3 is accepted with its
source inventory, API/boundary review, options/registry matrices, public consumer
probes, and C0 baseline recorded in [E3 verification](../handovers/V5-E3-VERIFICATION.md).
Detailed runtime reviews remain assigned to E4–E9.
