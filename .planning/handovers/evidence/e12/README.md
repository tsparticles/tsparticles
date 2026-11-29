# E12 dependency baseline

Captured on 2026-11-27 from revision
`402c21dda3ed08a85cd889327c9b8aa72f639f34` (branch `v5`), before migrating
extension imports or package dependencies. Toolchain: Node `v26.13.0`, pnpm
`12.23.0`. The working tree was clean at the start of E12.

## Nx graph

`NX_DAEMON=false NX_ISOLATE_PLUGINS=false NX_NO_CLOUD=true pnpm nx graph --print`
reported 457 projects. 416 projects have a direct graph edge to
`@tsparticles/engine`. The complete project and root list is in
[`direct-engine-dependents.txt`](direct-engine-dependents.txt).

| Package family by root | Direct engine dependents |
| ---------------------- | -----------------------: |
| Palettes               |                      193 |
| Plugins                |                       49 |
| Interactions           |                       22 |
| Presets                |                       22 |
| Shapes                 |                       21 |
| Wrappers               |                       20 |
| Paths                  |                       14 |
| Updaters               |                       13 |
| Templates              |                       11 |
| Utilities              |                       10 |
| Bundles                |                        9 |
| Effects                |                        5 |
| Websites               |                        3 |
| CLI                    |                        1 |
| Demos                  |                       23 |
| **Total**              |                  **416** |

The planned direct engine composers account for 52 projects: 9 bundles,
20 wrappers and 23 demos. The remaining 364 projects must be individually
classified and migrated or documented as a deliberate exception; E12 does not
assume that every current engine edge is valid.

## Import and manifest search

Repository-wide source searches before migration found:

- 2,217 import lines referencing `@tsparticles/engine` or
  `@tsparticles/engine/lazy` in TS/JS source, excluding `dist` and
  `node_modules`.
- 2,147 static import declarations parsed from TS/JS source. They contain
  4,556 named/default symbol uses across 257 distinct imported symbol names:
  2,968 type-only uses and 1,588 value uses. The machine-readable list is in
  [`symbol-usage.json`](symbol-usage.json).
- 1,040 occurrences of the literal `"@tsparticles/engine"` in package
  manifests (`package.json` and `package.dist.json`). This includes package
  metadata variants and generated distribution manifests, so it is an initial
  search count, not the number of unique packages.

These searches locate the migration surface but do not classify each imported
symbol. E12 still needs a symbol-to-contract/runtime-utility/implementation
inventory covering generated templates, CLI, tests, docs and distribution
metadata.

## Initial package-generation note

The available `@nx/js:library` generator uses Nx release and TypeScript
solution defaults that do not match this repository's `tsparticles-build`,
Rollup, Rolldown and package metadata conventions. A Rollup attempt required a
network fetch of `@nx/rollup`, which was unavailable. The TSC generator created
the initial `core/` skeleton but also changed unrelated root configuration;
those root changes were returned to the captured `HEAD` contents. The package
is adapted to the existing published-package layout.

## First migration slice

The `core/` package follows the workspace package conventions and exports ESM,
CJS, browser and declaration entrypoints. The engine depends on it. Core owns
`IEngine` (including `checkVersion`), `IPluginManager` (including `addEasing`),
the extension loader contract, `EasingFunction`, `ICoordinates`,
`ICoordinates3d`, `IDimension`, `IRgba`, its range and single-or-multiple helper
types, and shared constants and utilities. The engine retains its root palette
type re-export and extends core's coordinate, dimension, and RGBA contracts.

All 193 palette packages and all 14 easing plugins now import contracts from
`@tsparticles/core` and declare it in `package.json`. Their distribution
manifests have no engine dependency. Source and manifest scans found zero
`@tsparticles/engine` references across those families. `@tsparticles/path-utils`
imports `ICoordinates` and `lengthOffset` from core; `@tsparticles/canvas-utils`
imports its coordinate, dimension, RGBA, and helper APIs from core. Both have
no engine source or manifest references. There are 193 core references in the
palette workspace manifests, 28 across easing workspace/distribution
manifests, and two across each utility's manifests.

The standalone `@tsparticles/fractal-noise`, `@tsparticles/perlin-noise`,
`@tsparticles/simplex-noise`, and `@tsparticles/smooth-value-noise` packages
had an engine development dependency but no source import. That unused edge was
removed; source and workspace/distribution manifest scans now find no engine
references in those packages. Nx built all four targets plus 19 shared tasks.
Log: `/private/tmp/e12-noise-utils-build.log`.

Pause and pop interactions now use `IEngine` and `isInArray` from core; they
have no engine source imports or workspace/distribution manifest edges. Nx
built both interactions and the engine, plus 21 dependent tasks. Log:
`/private/tmp/e12-pause-pop-engine-build.log`.

The line, square, heart, and infinity shapes now use core's minimal shape-draw
data, drawer, engine-registration, and shared numeric-constant contracts. Their
eager and lazy entry points import `IEngine` from core, and these packages have
no engine imports or workspace/distribution manifest edges. The combined core,
engine, and shape build passed all 25 tasks; a line-only target with shared
dependencies passed all 21 tasks. The updated graph now has 197 direct engine
dependents and 218 direct core dependents. See
[`after-shapes-graph.txt`](after-shapes-graph.txt).

The matrix shape now imports `IEngine`, shape data/options, range values, and
range-bound helpers from core. Its random source is described by a local
structural particle contract, so the package has no engine imports or
workspace/distribution manifest edge. The combined core, engine, and matrix
build passed all 22 tasks.

The cog shape now uses core's shape, range, and geometric contracts. Its
initialization receives a local structural container that exposes only the
engine random provider, removing all package engine imports and manifest edges.
The combined core, engine, matrix, and cog build passed all 23 tasks.

Polygon and triangle now use core drawing, shape-option, coordinate, and
range contracts. Core's `getRangeValue` helper retains the engine's seeded
random clamping and degenerate-range behavior. Polygon and triangle particle
requirements are expressed through a local structural type; their package
sources and manifests no longer reference engine. Core, engine, matrix, cog,
and polygon passed a combined 24-task build.

Rounded-polygon and rounded-rect now use core shape, range, drawing, coordinate,
and numeric contracts. Their initialization uses package-local structural
container types, and their source and workspace/distribution manifests have no
engine references. Core, engine, polygon, rounded-polygon, and rounded-rect
passed a combined 24-task build.

The squircle shape now uses core drawing, range, numeric, and registration
contracts, with package-local particle/container types. Its source and manifests
no longer depend on engine; core, engine, and squircle passed a combined
22-task build. The final manifest audit also removed the stale engine peer and
development entries from shape-line.

The spiral shape now uses core shape-draw, shape-drawer, shape-values, range,
and engine contracts. Its particle and container types are package-local
structural contracts, and its source and manifests no longer depend on engine.
Core, engine, and spiral passed a combined 21-task build.

The star shape now uses core drawing, shape-values, coordinates, and range
contracts with package-local particle/container types. Its source and manifests
no longer reference engine. Core, engine, and star passed a combined 21-task
build.

Arrow and circle now use core drawing, values, range, coordinate, and engine
contracts with package-local particle/container types. Both source trees and
workspace/distribution manifests are free of engine references. The combined
arrow and circle build passed 22 tasks.

Text now uses core drawing contracts, value selection, and the single-or-
multiple helpers. Those helpers moved to core with the existing seeded random
selection behavior. The text shape uses a package-local particle/container
contract and has no engine source or manifest references. Core, engine, and
text passed a combined 23-task build.

Emoji and path now use core drawing, shape-values, coordinate, and array/range
helpers with local structural particle/container contracts. Path data is copied
by its explicit segment/coordinate structure. Their sources and workspace and
distribution manifests no longer reference engine. The core, engine, emoji,
and path build passed 25 tasks.

Nx successfully built all 193 palette targets plus 20 dependent tasks with
`--skipNxCache` (19m45s wall time, 2m10s critical path); all 14 easing targets
plus their 20 dependent tasks also pass. The engine build passes after the
`IEngine` and `IPluginManager` contracts gained `checkVersion`, `addEasing`, and
the shared `EasingFunction` type (21 tasks succeeded). Build logs are
`/private/tmp/e12-palettes-build.log`,
`/private/tmp/e12-easings-build-final.log`, and
`/private/tmp/e12-engine-final.log`.

The combined `@tsparticles/canvas-utils` and engine build passed (two project
targets and 20 dependent tasks, including core). A standalone canvas-utils
build passed after removing its stale engine entry from distribution metadata.
Logs are `/private/tmp/e12-canvas-utils-engine-build-final.log` and
`/private/tmp/e12-canvas-utils-build-final.log`.

The later combined build of `@tsparticles/path-utils` and `@tsparticles/engine`
also passed (two project targets and 20 dependent tasks, including the updated
`@tsparticles/core` build). A follow-up path-utils build passed after removing
the stale engine entry from its distribution manifest. Logs are
`/private/tmp/e12-path-utils-engine-build-final.log` and
`/private/tmp/e12-path-utils-build-final.log`.

The updated Nx graph has 458 projects, 183 direct engine dependents (down
from the baseline 416), and 231 direct core dependents. The latest project
list is captured in
[`after-cli-shape-template-graph.txt`](after-cli-shape-template-graph.txt).

`@tsparticles/core:build`, `@tsparticles/palette-fire:build`,
`@tsparticles/shape-line:build`, and `@tsparticles/engine:build` pass. The
combined shape build passed 25 tasks; matrix passed 22 tasks, cog passed 23,
and polygon and the rounded shapes passed 24 each; squircle passed 22. The first engine build's final
dist-file step hit `ENOSPC`; after clearing generated local-store data and the
Nx cache, the retry succeeded. E12 is still open: the remaining extension families and
tooling, dependency enforcement, complete symbol classification, and affected
set measurements are not done.

The CLI create utility no longer depends on engine at runtime. Generated
shape, palette, and easing packages now use core contracts and remove engine
peer/development dependencies from their package metadata. Palette templates
use `IPalette`; shape, palette, and easing loaders use `IEngine`. The static
create-shape scaffold uses core as well. `@tsparticles/cli-create-utils` and
`@tsparticles/cli-command-create-shape` passed a combined six-task build; a
follow-up create-utils build passed five tasks (four cached). At that graph
checkpoint there were 183 direct engine dependents and 231 direct core
dependents. Later path migrations have not been remeasured.

The core runtime now also owns `Vector`, `Vector3d`, `deepExtend`, coordinate
resolution, PixelMode, and the shared numeric animation contracts. All 14 path
packages and `@tsparticles/animation-utils` now have no direct engine source or
manifest references. Static scans and lockfile checks are in
[`after-path-family-animation-static.txt`](after-path-family-animation-static.txt).
Their latest Nx builds and a new project graph are pending because the local
`nx` binary and pnpm virtual store are absent. No new graph counts are asserted.

## Boundary enforcement

`shape-gif` now uses core shape contracts, coordinates, dimensions, RGBA data,
and constants. The GIF decoder keeps enum validation and error formatting
local, while its drawer uses local structural container and particle types.
Its package manifests and pnpm importer depend on core and contain no direct
engine edge. The static boundary checker passes; no new Nx build or GIF-specific
test result is claimed because the local dependencies are absent.

Core also owns the generic option-loader and recursive-partial contracts,
null checking, and option/range property-loading helpers. The engine keeps
compatibility re-exports; the external remove interaction now imports these
APIs and `IEngine` from core, with its engine dependency removed from source,
manifests, and the pnpm importer. The static boundary checker covers this
interaction and passes; an Nx build is not claimed.

Core also defines an effect-drawer contract and `IPluginManager.addEffect`.
The filter, particle-spawning, and trail effects use those contracts, core
draw/range helpers, and package-local structural particle/container views.
Their source and workspace/distribution manifests no longer reference engine;
pnpm importers now link core. The boundary checker covers these three effects
and passes. The two color-rendering effects still depend on engine color APIs.

All five emitter-shape packages (canvas, circle, path, polygon, square) now
use core contracts and shared helpers, with no direct engine source or manifest
edges. Workspace and distribution manifests plus pnpm importers link core. The
path shape resolves its own error messages while preserving development
templates and compact production links. The boundary checker includes all five
packages and passes; their Nx builds are pending locally.

The image, JSON, and video exporter plugins now use `IEngine` from core plus
package-local structural container and export result contracts. Their source,
workspace/distribution manifests, and pnpm importers have no direct engine
reference. The boundary checker includes all three and passes; their Nx builds
remain pending locally.

A parallel migration batch added 31 packages to boundary coverage: 10 color
plugins; external drag, parallax, push, and slow; particle attract and repulse;
updaters wobble, opacity, size, rotate, tilt, and life; and plugins responsive,
poisson, motion, manualParticles, canvasMask, blend, sounds, and themes; plus
the external particle interaction. Core gained the color and animation
contracts/utilities these packages use. Their workspace/distribution manifests
and pnpm importers now point to core; `safeMatchMedia` is also available in
core. Boundary, manifest, importer, and diff checks pass. Nx builds remain
unverified because the local Nx installation is unavailable. See
[`after-parallel-extension-batch-static.txt`](after-parallel-extension-batch-static.txt).

The current inventory covers 349 extension packages: 326 have no direct
engine edge, and 23 do. The 22 presets are integrated composers whose bundles
export `createEngine`, so direct engine dependencies are intentional;
`utils/tests` is the intentional test consumer. `utils/configs` now uses core
option schemas and registration contracts. See
[`remaining-engine-dependents.txt`](remaining-engine-dependents.txt) and
[`after-preset-composer-correction-static.txt`](after-preset-composer-correction-static.txt).
The Nx affected-set comparison remains open for independent extensions.

Core geometry and physics plus the four interaction migrations are recorded in
[`after-geometry-interactions-static.txt`](after-geometry-interactions-static.txt).

The subsequent color/HDR batch added 15 packages across interactions, effects,
shapes, updaters, and plugins. Its package list and static checks are in
[`after-color-consumer-batch-static.txt`](after-color-consumer-batch-static.txt).

The runtime-contract batch and follow-up then migrated nine packages: zoom,
interactivity, infection, move, polygonMask, particle collisions, outModes,
image, and ribbon. Package manifests and pnpm importers now point to core, and the boundary checker covers
them. Static source/manifest inventory is in
[`after-runtime-contract-batch-static.txt`](after-runtime-contract-batch-static.txt).

The subsequent checkpoints migrated absorbers and emitters. Core now owns the
color-animation contracts and helpers used by gradient and paint, with engine
compatibility exports preserved. Evidence is in
[`after-absorbers-static.txt`](after-absorbers-static.txt),
[`after-emitters-static.txt`](after-emitters-static.txt), and
[`after-color-updaters-static.txt`](after-color-updaters-static.txt). At that checkpoint the remaining inventory had 25 packages.

`pnpm run e12:check-boundary` scans all palette, plugin, shape, path, effect,
interaction, updater, and utility packages, plus core, the five emitter-shape
packages, and the generated create-shape scaffold. `utils/tests` is explicitly
exempted as an engine test consumer. Integrated preset packages are checked
separately: both manifests and their bundle entry must directly depend on
engine and import `createEngine` from it. The CLI preset generators are checked
for the same direct-engine composer contract.
The Node.js CI job runs this check after dependency installation. The checker
passed locally with Node; Nx builds and graph
measurements are not implied by this static result.

The destroy updater then moved to core through the new `IParticleOptionsLoader`
capability, which delegates to the engine's existing option loader. Evidence is
in [`after-destroy-static.txt`](after-destroy-static.txt); the current remaining
inventory at that checkpoint was 24 packages.

The 22 presets are integrated engine composers and retain direct engine imports and dependencies. Their bundles import `createEngine` from engine; the basic facade no longer re-exports engine APIs for preset use. The CLI generator and scaffold preserve this contract. See [`after-preset-composer-correction-static.txt`](after-preset-composer-correction-static.txt).

The configs package now imports `ISourceOptions`, option interfaces, shared enum values, and the `IEngine`/config-registration contracts from core. Engine re-exports `ISourceOptions` and the migrated enum values for compatibility. Its workspace and distribution manifests and pnpm importer now depend on core instead of engine. The CLI preset generator emits core-only source and removes engine from generated package manifests; the boundary checker checks that template. See [`after-configs-core-static.txt`](after-configs-core-static.txt).

## Current status — 2026-11-29

The workspace-wide manifest inventory now finds 193 direct engine package
roots, all classified as bundles, wrappers, demos, integrated preset
composers, website/template apps, the CLI empty-project scaffold, or
`utils/tests`. The 349 extension-package inventory has 326 independent
packages with no engine edge; its 22 remaining direct edges are the integrated
preset composers. See
[`current-direct-engine-composers.txt`](current-direct-engine-composers.txt)
and [`remaining-engine-dependents.txt`](remaining-engine-dependents.txt).

The CI boundary checker passes and enforces the workspace-wide direct engine
manifest classification. It also requires packages that import core in source
to declare it in workspace/distribution manifests and pnpm importers; this
found and fixed a missing `utils/noiseField` distribution dependency and lock
importer. The baseline symbol overlay classifies 159 symbols as core exports,
two as composer APIs, five as implementation details, and the remaining 91
have per-symbol source dispositions in
[`remaining-symbol-dispositions.md`](remaining-symbol-dispositions.md). Generator changes and
the Nx graph attempt are documented in the E12 plan and
[`after-migration-graph.txt`](after-migration-graph.txt).

Final validation on 2026-11-29 confirms **99 projects affected** by an
engine-only source change and **422 projects affected** by a Core contract
change. A `shape-cards:build` task-hash probe stayed unchanged for an
engine-only edit and changed for both a Core contract edit and a package-local
edit. The offline frozen lockfile check passes for all 459 workspace projects;
the full Vitest suite passes 945 tests, and BrowserIIFE passes all three tests.
the full affected build passes **458/458 tasks** with Node 24 outside the
sandbox, including the Angular demo after its direct Core dependency was added.
Inside the sandbox, esbuild deadlocked even on a minimal Angular app; outside
the sandbox the complete Nx build passed. Details and output-size measurements
are in [`final-validation-2026-11-29.md`](final-validation-2026-11-29.md). E12
is accepted for progression.
