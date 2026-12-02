# E12 — Engine-independent extensions through `@tsparticles/core`

Status: **accepted for progression**. This follow-up defines a package boundary to prevent
changes to engine internals from triggering builds of the extension ecosystem.
It is separate from E0–E10 and does not change their status or authorize a
release.

Acceptance checkpoint (2026-11-29): the static checker passes; 326 independent
extension packages have no direct engine edge, 22 integrated preset composers
retain engine by design, and `utils/tests` remains the explicit engine test
consumer. The pnpm lockfile passes an offline frozen install. Full Vitest passes
(61 files, 945 tests), BrowserIIFE passes (3 tests), and the full Nx affected
build passes **458/458 tasks** under Node 24 outside the sandbox. The Angular
demo now declares its direct Core workspace dependency. Nx affected sets and
task hashes demonstrate the intended engine/Core boundary, and ESM/CJS/types
exports and output sizes were checked. See
`evidence/e12/final-validation-2026-11-29.md` for the evidence. This accepts E12
for progression; it does not authorize release or publication.

## Goal

Create one small shared package, provisionally named `@tsparticles/core`, for
the contracts, shared types, and reusable runtime utilities needed by the
engine and its extensions. The engine implements the contracts. Plugins,
updaters, effects, shapes, interactions, palettes, and other engine-independent
extensions depend on `core` and must not depend on `engine`. Presets that ship
integrated bundles are engine composers: they depend directly on engine and
export `createEngine` with their preset loader.

Other packages that compose or expose the actual engine include bundles,
wrappers, demo apps, website/template apps, and the CLI empty-project scaffold.
An engine source change should rebuild those consumers, including integrated
presets, without rebuilding independent extensions. Changes to shared contracts
or utilities in `core` are expected to affect their consumers.

## Dependency contract

```text
engine ────────────────────────────────┐
plugins / updaters / effects / shapes ──┤
interactions / palettes ──────────────┴── depend on @tsparticles/core

bundles / wrappers / demos / site templates / integrated presets ── depend on engine
```

Rules:

- `@tsparticles/core` has no dependency on `@tsparticles/engine` or on an
  extension package. Its runtime helpers must be engine-agnostic and accept
  required dependencies explicitly.
- The engine depends on `core`; concrete `Engine`, `Container`, `Particle`,
  and other runtime classes implement the shared interfaces, including the
  public contracts selected for `IEngine`, `IContainer`, and `IParticle`.
- Every engine-independent extension imports shared types and utilities from
  `@tsparticles/core` and has no engine source import or manifest dependency.
  Integrated preset composers are the documented exception: their bundle entry
  exports `createEngine`, so engine remains a direct source and manifest
  dependency. Palettes and all other independent extensions use core.
- Bundles, wrappers, demo apps, website/template apps, the CLI empty-project
  scaffold, and integrated preset composers may depend on engine to construct
  it and compose extensions. These are the intended engine edges.
- Do not use concrete engine classes as extension contracts. Use structural
  interfaces from `core`; keep implementation-only state and classes inside
  the engine.

## Package contents and API design

1. Inventory every symbol imported by extension packages from the engine,
   classifying it as a contract/type, enum or constant, reusable runtime
   utility, or engine implementation detail.
2. Put extension-facing interfaces and structural contracts in `core`,
   including the agreed engine, container, particle, loader, and capability
   contracts. Avoid references to concrete engine classes in those contracts.
3. Move or implement in `core` the shared runtime utilities that extensions
   need. Keep them pure or explicitly parameterized; do not give them hidden
   access to engine state. Keep engine-specific algorithms and lifecycle
   behavior in the engine.
4. Decide which runtime values belong in `core` (for example enums and small
   value classes) based on real extension imports. Keep exports selective and
   avoid deep-importing implementation files.
5. Retain engine-root re-exports where needed for the supported migration
   window, but make `core` the canonical import path for extensions.

The package is not assumed to be output-free: interfaces and type aliases
erase from JavaScript, while runtime utilities and values produce output. Keep
that output minimal and measure its inclusion in representative bundles.

## Work sequence

1. **Baseline and inventory:** Record the current Nx dependency graph and
   affected builds for an engine-only source change. Inventory all extension
   imports and manifest dependencies on the engine, including generated
   templates, CLI generators, tests, docs, and package distribution metadata.
2. **Design the boundary:** Finalize the package name, directory, exports,
   supported runtime targets, contract ownership, and list of runtime values
   to move. Confirm the dependency graph is acyclic: `core` has no engine edge;
   extensions depend on `core`; only bundles, wrappers, and their demos depend
   directly on the engine.
3. **Create `core`:** Add the workspace package, build/type output, package
   exports, and publish metadata following repository conventions. Move the
   first stable contracts and utilities, with the engine implementing them.
4. **Migrate extensions:** Change source imports and package manifests across
   plugins, updaters, effects, shapes, interactions, palettes, and related
   engine-independent extension families. Move any required engine utility
   into `core` or replace it with an explicit contract. Integrated preset
   composers keep direct engine dependencies for their bundles.
5. **Migrate composition and tooling:** Keep engine imports in bundles,
   wrappers, demos, and integrated preset bundles. Update package generators,
   templates, examples, tests, exports, docs, dependency constraints, and
   release metadata so newly generated engine-independent extensions follow
   the same boundary.
6. **Enforce and measure:** Add a dependency rule that rejects engine imports
   and manifest edges from extension packages, while allowing the approved
   composer/application-template edges. Compare Nx affected sets and task hashes before
   and after an engine-internal change, a `core` contract change, and an
   extension-only change. Measure package and bundle output for moved runtime
   utilities. The CI static boundary check scans independent palette, plugin, shape, path,
   effect, interaction, updater, utility, and core packages plus generated
   scaffolds. It checks integrated presets separately, requiring direct engine
   dependencies and `createEngine` in their bundles. `utils/tests` is excluded
   because it intentionally exercises engine behavior directly.
7. **Close migration:** Record the complete package-family matrix, removed
   engine edges, build evidence, compatibility notes, and any documented
   exceptions here and in the v5 status index.

## Acceptance criteria

- No engine-independent plugin, updater, effect, shape, interaction, palette, or
  other extension package has a source import or declared dependency on engine.
  Integrated preset composers may retain direct engine edges.
- `@tsparticles/core` has no dependency on the engine and exports the stable
  contracts and shared utilities required by extensions.
- The engine's concrete classes implement the shared contracts; representative
  extension consumers compile against those interfaces without concrete engine
  classes.
- The intended direct engine consumers are bundles, wrappers, demos, website
  and template apps, the CLI empty-project scaffold, and integrated preset
  composers. The dependency checker catches accidental engine edges on
  independent extensions and validates preset composer edges.
- An engine-internal-only change does not mark extension packages affected in
  Nx. A change to a contract or shared runtime utility in `core` does mark its
  consumers affected. Bundle, wrapper, and demo builds remain affected by
  engine changes as expected.
- ESM, CJS, browser and declaration outputs resolve through the package's
  public exports. Moved runtime utilities work at runtime and do not introduce
  cycles or unwanted bundle growth.
- Workspace builds, relevant tests, lint, formatting, generated extension
  checks, and representative external-consumer checks pass under the v5
  verification requirements.

## Scope and validation note

This is a workspace-wide dependency migration, not merely a type relocation.
The intended optimization depends on removing engine edges from all extension
packages and relocating the runtime helpers those packages currently import
from the engine. Keep this follow-up separately scoped from E0–E10; it does not
change their acceptance status or authorize publication.

## Progress — 2026-11-27

- Began the required dependency and consumer inventory. The baseline Nx graph
  contains 457 projects and 416 direct dependents on `@tsparticles/engine`:
  193 palette packages, 49 plugins, 22 interactions, 22 presets, 21 shapes,
  14 paths, 13 updaters, 10 utility packages, 5 effects, 1 CLI package, and
  74 intended engine composers (9 bundles, 20 wrappers, 23 demos, and 22 integrated presets), plus
  websites and templates. The complete project list and source/manifest search
  counts are recorded in `evidence/e12/README.md`.
- Source search found 2,217 engine import occurrences and package manifest
  search found 1,040 engine dependency references. These counts include
  generated metadata and require classification before migration.
- A first generator attempt with Rollup stopped because the environment could
  not fetch `@nx/rollup`. The installed `@nx/js:library` generator then created
  an initial publishable `core/` project skeleton, but also proposed unrelated
  root configuration changes. Those root changes were restored from `HEAD`;
  the generated package skeleton is being adapted to the repository's
  `tsparticles-build` conventions.
- Created the publishable `@tsparticles/core` workspace package with the
  repository's ESM/CJS/browser/declaration build layout. Core now owns the
  `IEngine`, `IPluginManager`, loader, easing, palette, coordinate, dimension,
  and RGBA contracts, plus shared canvas helpers/constants including
  `isInArray`;
  `Engine` and `PluginManager` implement the structural interfaces, while the
  engine root retains its palette type re-export. All 193 palette packages and
  14 easing plugins now import and depend on core; their workspace and
  distribution manifests have no engine edge. The `@tsparticles/path-utils`
  package now imports `ICoordinates` and `lengthOffset` from core and has no
  engine source or manifest edge. `@tsparticles/canvas-utils` now imports its
  coordinate, dimension, RGBA, and helper APIs from core and has no engine
  source or manifest edge. Four standalone noise packages no longer declare
  engine as a development dependency. Nx built all palette targets
  and their 20 dependent tasks successfully (19m45s wall time; 2m10s critical
  path). All easing targets and their 20 dependent tasks pass, as does the
  engine build with the expanded interfaces (21 tasks succeeded). The first
  engine build hit disk exhaustion at dist-file generation; after clearing
  generated local-store and Nx cache data, the retry passed.
- Nx also built the four standalone noise packages and their 19 shared tasks.
- The pause and pop interactions now use the `IEngine` and `isInArray` exports
  from core. They have no engine source or manifest edge. Nx built both
  interactions and the engine, plus 21 dependent tasks.
- The line, square, heart, and infinity shapes now use core's minimal shape-draw,
  registration, and shared numeric contracts. Their eager/lazy loaders and
  package manifests have no engine edge. Nx built core, engine, and the four
  shapes in a 25-task run; the standalone line target plus shared tasks passed
  in a 21-task run.
- The post-migration Nx graph contains 458 projects, 197 direct engine
  dependents (baseline 416), and 218 direct core dependents. The remaining
  direct engine dependents are recorded in
  `evidence/e12/after-shapes-graph.txt`.
- The matrix shape now uses core's engine, shape-data, and range contracts plus
  shared range-bound helpers. Its particle random source uses a local
  structural contract, removing all package engine edges. Core, engine, and
  matrix built successfully (22 tasks). The graph now contains 196 direct
  engine dependents and 219 direct core dependents; see
  `evidence/e12/after-shapes-and-matrix-graph.txt`.
- The cog shape now uses core shape, range, and geometric contracts. Its
  initializer takes a local structural container that exposes only the engine
  random provider, eliminating its package engine edges. Core, engine, matrix,
  and cog built successfully (23 tasks). The latest graph has 195 direct
  engine dependents and 220 direct core dependents; see
  `evidence/e12/after-shapes-matrix-cog-graph.txt`.
- Polygon and triangle now use core drawing, shape-option, coordinate, and
  range contracts, including a shared `getRangeValue` implementation that
  preserves seeded random behavior. Their local particle contract eliminates
  package engine edges. Core, engine, matrix, cog, and polygon built
  successfully (24 tasks). The graph now has 194 direct engine dependents and
  221 direct core dependents; see
  `evidence/e12/after-shapes-cog-polygon-graph.txt`.
- Rounded-polygon and rounded-rect now use core shape, range, drawing,
  coordinate, and numeric contracts. Their initialization uses local
  structural container types; both packages have no engine source or manifest
  edges. Core, engine, polygon, rounded-polygon, and rounded-rect built
  successfully (24 tasks). The latest graph has 192 direct engine dependents
  and 223 direct core dependents; see
  `evidence/e12/after-polygon-rounded-shapes-graph.txt`.
- Squircle now uses core drawing, range, numeric, and registration contracts
  with local particle/container types. Its source and manifests no longer
  reference engine; core, engine, and squircle passed 22 tasks. The line shape's
  remaining engine peer/dev manifest entries were also removed. The latest graph
  has 191 direct engine dependents and 224 direct core dependents; see
  `evidence/e12/after-squircle-graph.txt`.
- Spiral now uses core shape-draw, drawer, shape-values, range, and engine
  contracts with package-local particle/container types. Its source and
  manifests no longer reference engine; the combined core, engine, and spiral
  build passed 21 tasks. The graph now has 190 direct engine dependents and 225
  direct core dependents; see `evidence/e12/after-spiral-graph.txt`.
- Star now uses core drawing, shape-values, coordinates, and range contracts
  with package-local particle/container types. Its source and manifests no
  longer reference engine; core, engine, and star passed 21 tasks. The graph now
  has 189 direct engine dependents and 226 direct core dependents; see
  `evidence/e12/after-star-graph.txt`.
- Arrow and circle now use core drawing, shape-values, range, coordinate, and
  engine contracts with local particle/container types. Their sources and
  workspace/distribution manifests no longer reference engine. The combined
  build passed 22 tasks; the graph now has 187 direct engine dependents and 228
  direct core dependents. See `evidence/e12/after-basic-shapes-graph.txt`.
- Text now uses core shape contracts and single-or-multiple selection helpers;
  those helpers preserve seeded random selection. The shape uses local
  particle/container contracts and no longer references engine in source or
  manifests. Core, engine, and text passed 23 tasks; the graph now has 186
  direct engine dependents and 229 direct core dependents. See
  `evidence/e12/after-text-shape-graph.txt`.
- Emoji and path now use core drawing, shape-values, coordinate, and array/range
  helpers with local structural particle/container contracts. Path data is
  copied by segment and coordinate. Their source and workspace/distribution
  manifests no longer reference engine. Core, engine, emoji, and path passed 25
  tasks; the graph now has 184 direct engine dependents and 231 direct core
  dependents. See `evidence/e12/after-text-emoji-path-shapes-graph.txt`.
- The CLI create utility no longer has an engine runtime dependency. Generated
  shape, palette, and easing projects use core contracts and package metadata;
  generated palette options use `IPalette`, and these loaders use `IEngine`.
  The static create-shape scaffold targets core as well. The CLI create-utils
  and create-shape builds passed six tasks; a follow-up create-utils build
  passed five tasks (four cached). The graph has 183 direct engine dependents
  and 231 direct core dependents. See
  `evidence/e12/after-cli-shape-template-graph.txt`.
- Core now owns the shared `Vector`/`Vector3d` value classes and `deepExtend`;
  the engine root re-exports the vector classes and the existing engine utility
  API delegates to core. `noise-field` and its fractal, perlin, and simplex
  path consumers now use core contracts and utilities. Core, engine,
  plugin-move, noise-field, and the three noise path projects passed the
  recorded builds.
- All 14 path packages now use core contracts or runtime values and
  plugin-move interfaces without direct engine source or manifest edges. SVG
  path support required moving PixelMode, coordinate resolution, and shared
  range use to core. The engine re-exports PixelMode and delegates getPosition
  to core. Source, manifests, lock importers, and project-wide path scans pass
  static validation; latest builds remain pending because the local Nx
  installation is absent.
- `@tsparticles/animation-utils` now depends on core. Core exports its shared
  animation enums, numeric animation state, ranged animation options, and
  minimal particle capability; the engine enum modules re-export those values.
  The package source and test no longer import engine. Its package and lockfile
  metadata pass static validation; builds and tests are not claimed.
  Static audit: `evidence/e12/after-path-family-animation-static.txt`.
- `shape-gif` now uses core drawing/options/coordinate contracts and constants,
  package-local RGB, enum, and error helpers, and local structural container
  and particle types. Both entry points accept `IEngine`; workspace and
  distribution manifests and the pnpm importer depend on core instead of
  engine. The boundary checker passes. Nx build and GIF-specific test results
  remain pending because local dependencies are unavailable.
- Core now owns `IOptionLoader`, `RecursivePartial`, `isNull`, and generic
  option/range property loaders, with engine-path compatibility re-exports.
  The external remove interaction now imports these helpers plus `IEngine`
  from core and has no direct engine source or manifest edge. The checker
  includes it and passes; builds remain unverified locally.
- Core now exposes the effect-drawer contract and registration capability.
  The filter, particle-spawning, and trail effects use these shared APIs plus
  local structural runtime views; all three packages removed direct engine
  source and manifest edges. The static boundary checker covers them. Nx build
  validation is pending.
- All five emitter-shape packages (canvas, circle, path, polygon, square) now
  use core contracts and shared helpers, with no direct engine imports or
  manifest edges. Their workspace/distribution manifests and pnpm importers
  point to core. The path shape keeps its error-code catalog local and
  preserves the engine's development/production formatting. The checker
  covers all five; Nx builds remain unverified locally.
- Core additionally exports `quarter`, `squareExp`, `degToRad`, `toEnumValue`,
  `isFunction`, and `isString`, which the emitter-shape migration required.
- Image, JSON, and video exporters now use `IEngine` from core for registration
  and package-local structural container/export contracts. Their workspace and
  distribution manifests and pnpm importers no longer contain direct engine
  dependencies. Core's plugin manager contract now exposes plugin registration
  by plugin ID. The checker covers all three; builds are still unverified.
- An earlier parallel E12 migration batch covered packages across colors,
  interactions, updaters, plugins, effects, and shapes. This includes the 10
  color plugins; 14 external interactions, three particle interactions and
  light; nine updaters; 10 plugins; two effects; and shape cards. Their source,
  workspace/distribution manifests, pnpm importers, and checker entries now
  use core. Core owns the color provider, OKLCH/HDR resolution/formatting,
  `OptionsColor`, range classes/enum, distance and bounce helpers, plus the
  animation contracts/utilities introduced earlier. Static checker,
  manifest/importer validation, and `git diff --check` pass. Nx builds are
  unavailable locally. Evidence:
  `evidence/e12/after-parallel-extension-batch-static.txt`,
  `evidence/e12/after-geometry-interactions-static.txt`, and
  `evidence/e12/after-color-consumer-batch-static.txt`.
- Subsequent runtime-contract batches added 14 packages: zoom, interactivity,
  infection, move, polygonMask, absorbers, emitters, particle collisions,
  outModes, gradient, paint, destroy, image, and ribbon. Core now exposes the
  `IParticleOptionsLoader` capability and color-animation contracts/helpers;
  Engine delegates option creation through the existing loader. Boundary,
  manifest/importer, and diff checks pass. Builds and tests were not run. See
  the runtime-contract, absorbers, emitters, color-updater, and destroy static
  evidence files under `handovers/evidence/e12/`.
- Integrated presets are intentional engine composers: all 22 retain direct
  engine imports and dependencies because their bundle entrypoints export
  `createEngine`. The basic bundle no longer re-exports engine APIs for this
  purpose. The CLI preset generators and scaffold follow the same direct-engine
  composition contract, and the checker verifies it. `utils/configs` now uses
  core option schemas and registration contracts. Current extension inventory
  has 22 integrated presets plus the intentional `utils/tests` engine consumer;
  independent extensions have no direct engine edges. See
  `evidence/e12/remaining-engine-dependents.txt` and
  `evidence/e12/after-preset-composer-correction-static.txt`.
- The symbol overlay classifies 159 names as exported from core, two as engine
  composition APIs, and five as concrete implementation details. A second
  table now gives a disposition and current source location for each of the 91
  remaining baseline names; current engine references in that set are tests or
  approved composers. See `evidence/e12/symbol-classification.md` and
  `evidence/e12/remaining-symbol-dispositions.md`.
- Generated extension templates for effects, interactions, palettes, emitter
  shapes, easings, shapes, updaters, paths, generic/export plugins, and color
  managers now use core contracts or local structural views. Integrated preset
  and bundle templates retain engine composition APIs. The checker scans the
  static create-plugin scaffold; generator tests cover the independent template
  families and their core manifests.
- `node scripts/check-e12-boundary.cjs` and `git diff --check` pass. The checker
  rejects direct engine imports/dependencies in independent extensions,
  validates core imports against workspace/distribution manifests and lockfile
  importers, scans workspace manifests, and validates every integrated preset
  composer.
  The 193-root manifest scan is not an Nx project graph.
- Nx and TypeScript binaries are absent in the checkout. An Nx graph attempt
  failed while pnpm resolved missing packages because registry DNS was
  unavailable; no current build, test, lint, format, or runtime-output result
  is claimed. See `evidence/e12/after-migration-graph.txt`.
- E12 remains in progress pending representative package and external-consumer
  builds/tests, output-size/runtime checks, and Nx affected-set/hash verification.
  No commit, version bump, release, publication, or deployment.
