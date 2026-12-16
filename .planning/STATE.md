## Candidate verification — 2026-12-02

Base revision `79acabd0a383db3fd9a927d77cc2ee8227272afa` with local packaging
and verification changes. Core was rebuilt. The other probes used existing
local build outputs. Repeat on the chosen candidate after the v4 integration.

- The primary test project passed 1,020 tests in 66 files. The E12 dependency
  boundary and structural checks for all nine migration drafts passed.
- The Core distribution manifest now selects its own classic script for
  jsDelivr and unpkg, and drops an install hook whose script was absent.
  Nx now includes the distribution manifest in the build cache inputs.
- Core and Engine tarballs installed together offline in an isolated consumer.
  The CDN entries exist in both archives, the declared engine install hook ran,
  and six root/lazy export probes passed (ESM, CJS and the browser condition).
- In Chrome 158.0.8127.89, Slim plus the separately loaded colorTransitions
  updater rendered opaque red, green and blue pixels at 0, 500 and 1,000 ms
  with the standalone clock and synchronized stops. Run
  `node .planning/handovers/evidence/tools/check-color-transitions-browser.mjs`
  to repeat this SDR smoke test.
- Against the frozen E0 size ceilings, 2 of 19 scenarios passed (helper import
  and browser) and 17 exceeded at least one ceiling. The CJS totals now
  include Core and Engine. See the [per-scenario results and artifact identities](handovers/evidence/candidate-2026-12-02/size-screen.json).
  To reproduce without overwriting historical evidence, pass the same fresh
  output directory to `measure-e7-bundles.mjs`, `measure-e10-installed-package.mjs`
  and `screen-e10-budgets.mjs` (append `--sizes-only` to the last command).
  These scripts live under `.planning/handovers/evidence/tools/`.
- Full workspace build, full runtime budget remeasurement, physical HDR and
  human review of translations are outside this checkpoint.

## Session status — 2026-11-29 — E13 selected scope closed

- Completed selected E13 candidates O1 (links/triangles frequency keys) and O2
  (Connect pair traversal). O1 reduced the measured draw median by 11% at 500
  particles with triangles and 6% at 1,000 particles with triangles; edge and
  RNG counts match, and the all bundle grew by 218 minified bytes.
- O2 replaces per-candidate `query.slice(i + 1)` arrays with indexed traversal,
  preserving pair order. At 437 Connect candidates it avoids 437 arrays and
  95,266 temporary references per interaction tick. Matched browser timings were
  neutral within noise (31.8 ms baseline vs 32.1 ms candidate median at 1,000
  particles / 250 px radius); no frame-time improvement is claimed.
- The Connect package and all-bundle builds pass (157 Nx tasks); the focused
  `InteractionGeometry.ts` test target and 18 matched browser samples pass with
  zero page errors. Raw samples, environment and limitations are in
  `handovers/evidence/e13/README.md`.
- E13 selected scope O1–O2 is complete; O3–O8 remain deferred. Existing E0–E12
  status and separate pre-release verification are unchanged. No commit, version
  bump, release, publication, or deployment.

## Session status — 2026-11-29 — E12 accepted for progression

- The boundary checker passes; 326 independent extension packages have no
  engine edge, 22 integrated preset composers retain engine intentionally, and
  `utils/tests` remains an engine test consumer. Offline frozen pnpm lockfile
  validation passes.
- The full test suite passes (61 files / 945 tests), and BrowserIIFE passes
  (3/3). The full affected build passes **458/458 tasks** with Node 24 outside
  the sandbox, including `@tsparticles/angular-demo:build`. The Angular demo
  declares direct `@tsparticles/core`. Inside the sandbox, Angular's esbuild
  service deadlocked even with a minimal Angular entrypoint; outside the sandbox
  the complete Nx build succeeded.
- Nx reports 99 projects affected by an engine-only source change and 422 by a
  Core contract change. A `shape-cards` task-hash probe is unchanged for the
  engine-only source edit and changes for both a Core contract edit and its own
  source edit. Bundle output sizes and export probes are in
  `handovers/evidence/e12/final-validation-2026-11-29.md`.
- E12 is accepted for progression. No commit, version bump, release,
  publication, or deployment was performed.

## Earlier session status — 2026-11-29 — E12 in progress

- The independent extension package families have been migrated to core. The
  static boundary checker passes; 326 extension packages have no direct engine
  edge, while 22 integrated preset composers retain engine and `utils/tests`
  is the intentional engine test consumer.
- A workspace-wide manifest scan classifies 193 intended direct-engine package
  roots across bundles, wrappers, demos, presets, websites/template apps, the
  CLI empty-project scaffold, and tests. This is not an Nx graph. See
  `handovers/evidence/e12/current-direct-engine-composers.txt`.
- Generated extension scaffolds for effects, interactions, palettes, emitter
  shapes, easings, shapes, updaters, paths, generic/export plugins, and color
  managers now target core or narrow structural contracts. Integrated preset
  scaffolds still depend on engine and export `createEngine`.
- The full baseline symbol inventory is classified, including per-symbol
  dispositions for the 91 rows initially outside the core barrel/composer
  groups. Their remaining engine imports are tests or approved composers;
  see `handovers/evidence/e12/symbol-classification.md` and
  `handovers/evidence/e12/remaining-symbol-dispositions.md`.
- `node scripts/check-e12-boundary.cjs` and `git diff --check` pass. Local Nx
  and TypeScript binaries are missing; an Nx graph attempt failed resolving
  packages because registry DNS was unavailable. A frozen offline install
  confirms the lockfile is consistent but cannot proceed because the local
  store lacks `resolve-package-path@2.0.0`. Current builds/tests,
  affected-set/task-hash comparisons, and runtime-output measurements remain
  open. E12 is in progress; no commit, version bump, release, publication, or
  deployment.

- Captured the initial E12 dependency inventory: 457 Nx projects, 416 direct
  engine dependents, 2,147 static source imports using 257 symbols, and 1,040
  package-manifest engine references. Full details are under
  `handovers/evidence/e12/`.
- Created `@tsparticles/core` with the workspace package build conventions and
  structural engine/plugin-manager, palette, easing, coordinate, dimension,
  and RGBA contracts, plus shared canvas helpers/constants including
  `isInArray`. The
  engine depends on core and retains its root palette type re-export. Migrated
  all 193 palette packages and all 14 easing plugins: source imports and
  workspace/distribution manifests now use core, with zero engine references
  in either family. `@tsparticles/path-utils` and `@tsparticles/canvas-utils`
  also depend only on core. Four standalone noise packages have no engine
  source or manifest references. Pause and pop interactions now use `IEngine`
  and core's `isInArray` with no direct engine imports or manifest edges.
- Nx built all 193 palette targets and their 20 dependent tasks successfully
  (`--skipNxCache`; 19m45s wall time, 2m10s critical path). All 14 easing
  targets and their 20 dependent tasks pass; the engine build passes with the
  expanded core interfaces (21 tasks succeeded).
- Nx built those four noise packages and their 19 shared tasks. The line,
  square, heart, and infinity shapes now use core drawing, registration, and numeric
  contracts; eager/lazy entry points and manifests no longer reference engine.
  Core, engine, and all four shapes passed a combined 25-task build; line with
  shared tasks passed 21 tasks. The graph has 458 projects, 197 direct engine
  dependents (down from 416), and 218 direct core dependents. Remaining edges
  are listed in `handovers/evidence/e12/after-shapes-graph.txt`.
- `shape-matrix` now uses core shape/options/range contracts and range-bound
  helpers; its random source uses a local structural particle type. Engine
  imports and manifest edges are removed. The combined core, engine, and
  matrix build passed 22 tasks. The graph now has 196 direct engine dependents
  and 219 direct core dependents, listed in
  `handovers/evidence/e12/after-shapes-and-matrix-graph.txt`.
- `shape-cog` now uses core shape/range/geometric contracts and a local
  structural container type exposing its random provider; engine imports and
  manifest edges are removed. Core, engine, matrix, and cog passed a combined
  23-task build. The graph now has 195 direct engine dependents and 220 direct
  core dependents, listed in
  `handovers/evidence/e12/after-shapes-matrix-cog-graph.txt`.
- Polygon and triangle now use core drawing, shape-option, coordinate, and
  range contracts; the shared `getRangeValue` preserves seeded random
  behavior. Their package-local particle contract removes engine imports and
  manifest edges. The combined core, engine, matrix, cog, and polygon build
  passed 24 tasks. The graph now has 194 direct engine dependents and 221
  direct core dependents, listed in
  `handovers/evidence/e12/after-shapes-cog-polygon-graph.txt`.
- Rounded-polygon and rounded-rect now use core shape, range, drawing,
  coordinate, and numeric contracts with package-local structural containers.
  Their engine imports and manifest edges are removed. Core, engine, polygon,
  and both rounded shapes passed 24 tasks. The graph now has 192 direct engine
  dependents and 223 direct core dependents, listed in
  `handovers/evidence/e12/after-polygon-rounded-shapes-graph.txt`.
- `shape-squircle` now uses core drawing, range, numeric, and registration
  contracts with local particle/container types; its sources and manifests no
  longer reference engine. Core, engine, and squircle passed 22 tasks. Removed
  stale engine peer/dev entries from `shape-line`. The graph now has 191 direct
  engine dependents and 224 direct core dependents, listed in
  `handovers/evidence/e12/after-squircle-graph.txt`.
- `shape-spiral` now uses core draw, drawer, values, range, and engine contracts
  with local structural particle/container types. Its sources and manifests no
  longer reference engine. Core, engine, and spiral passed 21 tasks. The graph
  now has 190 direct engine dependents and 225 direct core dependents, listed
  in `handovers/evidence/e12/after-spiral-graph.txt`.
- `shape-star` now uses core draw, shape-values, coordinate, and range contracts
  with local structural particle/container types. Its sources and manifests no
  longer reference engine. Core, engine, and star passed 21 tasks. The graph now
  has 189 direct engine dependents and 226 direct core dependents, listed in
  `handovers/evidence/e12/after-star-graph.txt`.
- `shape-arrow` and `shape-circle` now use core draw, values, range, coordinate,
  and engine contracts with local particle/container types. Their source and
  workspace/distribution manifests no longer reference engine. The combined
  build passed 22 tasks. The graph has 187 direct engine dependents and 228
  direct core dependents, listed in
  `handovers/evidence/e12/after-basic-shapes-graph.txt`.
- `shape-text` now uses core draw contracts and single-or-multiple helpers,
  which preserve seeded random selection. Its particle/container contracts are
  local; source and manifests have no engine references. Core, engine, and text
  passed 23 tasks. The graph has 186 direct engine dependents and 229 direct
  core dependents, listed in
  `handovers/evidence/e12/after-text-shape-graph.txt`.
- `shape-emoji` and `shape-path` now use core draw, values, coordinate, and
  array/range helpers with local structural particle/container contracts. Path
  data is copied by segment and coordinate. Their source and distribution
  manifests no longer reference engine. Core, engine, emoji, and path passed 25
  tasks. The graph has 184 direct engine dependents and 231 direct core
  dependents, listed in
  `handovers/evidence/e12/after-text-emoji-path-shapes-graph.txt`.
- The CLI create utility no longer has an engine runtime dependency. Generated
  shape, palette, and easing sources and package metadata target core, and the
  static create-shape scaffold uses core contracts as well. Generated palette
  options use `IPalette`; shape, palette, and easing loaders use `IEngine`.
  The CLI create-utils and create-shape builds passed six tasks, and a follow-up
  create-utils build passed five tasks (four cached). At that graph checkpoint
  there were 183 direct engine dependents and 231 direct core dependents; later
  path migrations have not been remeasured. See
  `handovers/evidence/e12/after-cli-shape-template-graph.txt`.
- Core now provides `Vector`, `Vector3d`, and `deepExtend`; noise-field and
  fractal/perlin/simplex path consumers use core, and branches/levy/random/
  spiral/zigzag plus Brownian/curl-noise/curves/grid/polygon/SVG now have no
  direct engine source or manifest edges. All 14 path packages passed source
  and manifest scans. Core now also owns coordinate resolution, PixelMode,
  animation enums and structural numeric-animation contracts. The
  animation-utils package and its test no longer import engine directly.
  Static source/manifest/lock checks passed; latest builds remain unverified
  because Nx is absent. Evidence:
  `handovers/evidence/e12/after-path-family-animation-static.txt`.
- Added `pnpm run e12:check-boundary` as a required step in the Node CI job.
  It covers migrated palettes, easings, shapes (excluding cards, image, and
  ribbon, which remain pending), paths, core, selected utilities and
  interactions, plus the generated shape scaffold. The Node check passes;
  Nx build/test and current affected-set measurements remain unavailable
  because dependencies are absent. See `handovers/evidence/e12/README.md`.
- `shape-gif` now imports its engine-independent shape contracts and helpers
  from core, uses local GIF error formatting and structural container/particle
  types, and removes its engine peer/dev dependency. Its workspace and
  distribution manifests plus lock importer now depend on core. The boundary
  checker passes; Nx build and GIF-specific tests remain unverified because
  dependencies are absent.
- Core now owns recursive option partials, the option-loader contract, null
  checks, and range/option property loading; the engine re-exports these APIs
  for compatibility. The external remove interaction now uses those core APIs
  and `IEngine`, removing its direct engine source and manifest edges. Its lock
  importer now depends on core. Static boundary validation passes; Nx builds
  remain unavailable.
- The filter, particle-spawning, and trail effects now use core effect-drawer,
  drawing, range, options, and registration contracts with package-local
  structural particle/container types. Each package dropped its direct engine
  source and peer/dev manifest edge; the lockfile points to core. The boundary
  checker includes all three effects and passes. Builds remain unverified.
- All five emitter-shape packages (canvas, circle, path, polygon, square) now
  use core contracts and shared helpers directly. Their option loaders and
  geometry/color types moved to core imports; registration entry points accept
  `IEngine`; generators use emitter-plugin container contracts where runtime
  access is needed. The path shape resolves its own error messages while
  retaining the engine's development/production message behavior. Workspace
  and distribution manifests plus pnpm importers now link core and no longer
  declare engine. The boundary checker covers all five. Builds remain
  unverified because local Nx dependencies are unavailable. Static details:
  `handovers/evidence/e12/after-emitter-shapes-static.txt`.
- Core now also exports `quarter`, `squareExp`, `degToRad`, `toEnumValue`,
  `isFunction`, and `isString` for the migrated emitter shapes. The rest of the
  plugin, updater, interaction, preset, effect, dependency-enforcement, and
  affected-set work remains open.
- Image, JSON, and video exporter plugins now use core `IEngine` registration
  and local structural views of the container and export result. Their source,
  workspace/distribution manifests, and pnpm importers no longer depend
  directly on engine. Core's plugin manager contract now exposes plugin
  registration by plugin ID. The boundary checker covers all three; Nx builds
  remain unverified locally. Evidence:
  `handovers/evidence/e12/after-export-plugins-static.txt`.
- An earlier parallel E12 migration batch covered these packages: all 10 color plugins;
  external drag, parallax, push, slow, particle, attract, bounce, destroy,
  repulse, cannon, connect, trail, grab, and bubble; particle attract/repulse
  and links; light; updaters wobble, opacity, size, rotate, tilt, life, orbit,
  roll, and twinkle; plugins responsive, poisson, motion, manualParticles,
  canvasMask, blend, sounds, themes, trail, and backgroundMask; effects bubble
  and shadow; and shape cards. Workspace/distribution manifests, lockfile
  importers, and boundary coverage point to core. Core now owns color provider,
  OKLCH/HDR formatting and resolution, OptionsColor, range geometry, distance
  and bounce helpers, animation option classes, and `safeMatchMedia`. Static
  validation passes; Nx builds are unavailable locally. See the three E12
  batch evidence files under `handovers/evidence/e12/`.
- Subsequent runtime-contract batches added 14 packages: zoom, interactivity,
  infection, move, polygonMask, absorbers, emitters, particle collisions,
  outModes, gradient, paint, destroy, image, and ribbon. Core now exposes the
  `IParticleOptionsLoader` capability and color-animation contracts/helpers;
  Engine delegates option creation through the existing loader. Boundary,
  manifest/importer, and diff checks pass. Builds and tests were not run. See
  the runtime-contract, absorbers, emitters, color-updater, and destroy static
  evidence files under `handovers/evidence/e12/`.
- The 22 integrated preset packages intentionally retain direct engine imports
  and dependencies because their bundles export `createEngine`. The basic
  bundle no longer re-exports engine APIs for this purpose. The CLI preset
  generator and scaffold follow the same composer contract, enforced by the
  boundary checker. `utils/configs` now imports option schemas and shared
  runtime values from core. The current extension inventory includes 22
  integrated preset composers and the intentional `utils/tests` engine
  consumer; independent extensions have no direct engine edges. See
  `handovers/evidence/e12/remaining-engine-dependents.txt` and
  `handovers/evidence/e12/after-preset-composer-correction-static.txt`.
- A symbol-classification overlay is available; 91 baseline names still need
  owner/API review. Current manifest inventory and generator migrations are
  recorded, and the static checker passes. Nx affected-set/hash comparison,
  builds/tests, and runtime-output measurements remain open because the local
  Nx/compiler binaries are absent and registry DNS failed. E12 remains in
  progress; no commit, version bump, release, publication, or deployment.

## Session status — 2026-11-27 — E11 complete

- Moved color-manager registration and read APIs to `Engine`, backed by a
  private registry; migrated built-in color plugins and the CLI plugin template.
- Removed `ILegacyColorManager` and `adaptLegacyColorManager` from source,
  exports, migration docs and the adapter-specific test.
- Moved logger construction and partial-override wrapping into `Engine`; the
  logger utility module now contains only its public type.
- Routed the random path generator and cannon interaction through the owning
  engine provider; `PoissonDisc` now requires a provider instead of defaulting
  to `Math.random`.
- Removed no-provider RNG fallbacks from runtime helpers and migrated randomized
  scaffold examples. Remaining mutable state is classified in the E11 handover;
  mutable configuration is engine-owned, while retained browser resources and
  the Sounds activation latch follow documented platform ownership.
- Verification: 61 test files / 945 tests passed. The engine, affected
  emitter/color packages, CLI generators, portfolio/confetti template
  packages, Vite demo, both standalone sites, Vanilla demo, and a broad build of
  232 projects plus 218 dependencies passed. Electron and Next.js demo builds
  were excluded after network fetch failures; Angular's build process aborted
  in both the full and targeted sweeps.
- E11 is complete. E12 is next; physical HDR and translation sign-off remain
  queued for final plan validation. No commit, version bump, release,
  publication, or deployment.

## Session status — 2026-11-27 — E10 accepted for progression

- Corrected stale E10 migration-draft summaries: all 20 CLI framework scaffolds
  pass; the callback-free renderer follow-up passes all 30 runtime rows. The
  quiet M4/500 update and render meet their E0 ceilings; frame p95 is 7.20 ms,
  0.05 ms above the historical E5 reference.
- Updated 133 CommonJS package README examples that used the removed engine
  singleton to create explicit engines. Reviewed the active core Markdown
  examples for engine ownership and registration API usage. Remaining package
  README singleton spellings refer to local `createEngine()` aliases or the
  published v4 CDN snippets; current website docs remain intentionally v4.
- The workspace consumer-documentation audit is complete. Structural alignment
  passes for all nine migration drafts. By the user's direction, physical HDR
  display verification and human-language sign-off for all nine drafts are
  queued for final validation after E11/E12; they do not block further plan work.
- E10 is accepted for progression. E11 is complete and E12 is the next planned gate;
  this acceptance does not establish release readiness or authorize publication.
- No commit, version bump, release, publication, or deployment.

## Session status — 2026-11-25 — E10 in progress

- A focused renderer optimization caches only plugins that implement
  `drawParticleTransform` (1 of 13 container plugins), removing the 13-plugin
  scan from each particle draw. The matched 21-repetition Chrome 158 M6/500
  result improves median frame p95 from 1.8 to 1.7 ms SDR and 2.2 to 1.9 ms
  forced HDR; SDR meets 1.87 ms, HDR remains 0.03 ms over. Candidate and control
  artifacts are in `handovers/evidence/e10/drawhook-ab/`.
- Removed the per-particle callback wrapper in `RenderManager.drawParticle`;
  it now reads the already-owned canvas context directly while preserving the
  null-context guard, nested save/restore and `try/finally` cleanup. The 9-run
  Chrome 158 follow-up passes all 30 E0 runtime rows: the 18-row main matrix
  and 12-row SDR/HDR extended matrix. M6/500 frame p95 medians are 1.5 ms SDR
  and 1.8 ms forced HDR against the unchanged 1.87 ms ceiling. Bundle SHA-256
  and row results are in `handovers/evidence/e10/budget-screen-callback-fastpath.json`.
  The quiet M4/500 E0 update/render ceilings also pass; its 7.2 ms frame p95 is
  0.05 ms above the historical E5 reference. Physical HDR and documentation
  reviews keep E10 in progress; the CLI scaffold consumer gate is now complete.
- The focused rendering lifecycle tests pass (15). The full Nx test run has 946
  passing tests across 61 files; four server-based targets passed when retried
  with local-port access. The broad build succeeded for 232 of 235 projects;
  the three Electron, Angular and Next.js demo targets then passed with their
  91 dependency tasks on retry. Angular reported its existing component-style
  budget warning. Bundle and installed-package evidence has been refreshed
  after the engine build. The callback-free draw follow-up now passes the HDR
  row and all 30 E0 runtime rows; hardware HDR and other release gates are
  still open.
- Repeated the packed-template retirement check after the rebuild: all nine
  template archives still contain zero retired Vue 2/Nuxt 2/Nuxt 3 variants,
  matching the existing E10 evidence byte-for-byte. Engine and test-project
  lint pass after the renderer change.
- Re-ran the MCP consumer and CLI Vanilla scaffold against fresh package builds.
  Added isolated CLI scaffold checks for React, Vue 3, Solid, Lit, Svelte, Riot
  and Astro. Fixed the Web Components scaffold, which registered its custom
  element but supplied no options; the Riot scaffold, which omitted component
  registration and engine state; and Astro, whose scaffold omitted its
  component and whose wrapper did not pass its element to the engine, creating
  a second canvas. The jQuery consumer exposed an ESM/UMD global mismatch;
  updated the scaffold to bind the imported jQuery instance before dynamically
  loading its plugin. The Riot consumer also exposed missing package declarations;
  added and shipped types for the wrapper API. Added consumer checks for the
  remaining ten frameworks and fixed the Angular builders, Preact declarations,
  Stencil host page, Next.js React-wrapper dependency/favicon, Nuxt 4 package
  dependency/client-only component registration, and Ember engine module/argument.
  All twenty CLI frameworks pass type checking, production build and Chrome
  one-canvas smoke without browser or console errors. Riot and Astro wrapper
  tests pass; no generated scaffold consumer checks remain open.
- Continued the wrapper README audit: corrected stale initialization and
  missing-engine examples or install instructions in Riot, Ember and Svelte;
  added the required engine to Stencil and Web Components examples; and
  corrected singleton-based load descriptions in Angular, Vue, Solid, Svelte
  and Stencil. A wrapper README scan now finds no `tsParticles.load` references.
  The Astro README's server-side initialization and invalid import-map example
  were replaced with valid Astro frontmatter plus client-side engine
  registration and property assignment. Astro's 4 tests and direct `build:ci`
  passed. Wrapper README installation commands were also cross-checked against
  their imports; the affected React, Angular, Vue, Inferno, Next.js, Nuxt,
  Qwik, Stencil, Svelte and Web Components examples now install the engine and
  their feature loader, while Angular Fireworks installs its direct engine
  peer. Preact, Solid and Lit now install `tsparticles` for `loadFull`.
  Targeted Angular, Vue, Svelte, Stencil, Web Components and Solid tests pass;
  the Web Components package's direct `build:ci` also passes. Its Nx build
  target remains blocked by pre-existing Prettier failures in the Rollup
  plugin dependency. Broader consumer documentation review remains open.
- Added internal first-pass v5 migration drafts for all nine supported locales.
  The structural checker verifies each section hierarchy, all five unchanged
  code examples and resolving local links. Native-language review remains
  open; eight drafts still have stale scaffold-coverage summaries to correct
  during review. The current v4 website documentation is unchanged.
- Tested a semantically equivalent Canvas2D transform reset in a 21-run HDR
  comparison. The variant's 1.9 ms median did not establish a stable win over
  the current 2.0 ms run or clear the 1.87 ms limit; it is archived and not
  adopted. The reset preserves renderer state across plugin/shape hooks and
  thrown draws, so no further source change was justified by this experiment.

- Removed the deprecated engine RGB/HSL CSS helpers, HSV formatter and OKLCH
  plugin-local formatter after confirming no workspace runtime callers. The
  migration guide and package changelogs document the replacements. Color plugin
  suites pass (35 tests total), the primary suite passes 946 tests across 61
  files, and the engine bundle fell 854 bytes. A 420-task package build found
  three missing `override` modifiers, now fixed and rebuilt. The initial
  sandboxed Next.js demo build could not fetch Google Fonts; its authorized
  retry passed, as did the Electron and Angular demo build retries.

- The user prioritizes runtime performance and accepts justified v4-to-v5
  payload growth. The size review is complete under that criterion. E0 payload
  ceilings remain recorded as diagnostics, and runtime, allocation and retention
  criteria remain in effect. [Acceptance update](handovers/V5-10-SIZE-MIGRATION-RELEASE.md#e10-acceptance-criteria-update--2026-11-24).
- Removed no-op interactor lifecycle work from the hot path. In nine
  repetitions on the rebuilt production bundle, M6/500 frame p95 improved to
  1.70 ms SDR and 1.90 ms HDR. The HDR row still exceeds its 1.87 ms ceiling.
  Quiet M4/500 update and draw meet E0. [Runtime evidence](handovers/evidence/e10/README.md#interactor-lifecycle-optimization).
- Repeated the extended M6/500 candidate check 21 times per output mode. The
  medians remain 1.90 ms SDR and 2.20 ms HDR against 1.87 ms; HDR used
  Display-P3/float16. Lifecycle, DOM and RNG checks pass, but both E0 runtime
  rows stay open. Raw samples are under
  `handovers/evidence/e10/runtime-21/`.
- Reused the existing sRGB-to-Display-P3 path and removed the deprecated
  `colorMix()` engine export. The rebuilt Engine saves 188 gzip and 140 Brotli
  bytes. The 16 previously failing rows that were remeasured remain over
  budget. [Probe and migration evidence](handovers/evidence/e10/README.md#engine-color-changes-after-the-checkpoint).

- Added local Firefox 138.0.1 and Safari 27.2 color fixture evidence. Firefox
  passed 4/8 strict cases because P3 contexts fell back to sRGB; Safari passed
  5/8, with its P3 SDR cases passing and three HDR cases lacking an effective
  float16 context. The All-bundle fallback smoke passes in both browsers, with
  one canvas, sRGB output, and HDR disabled when the host reports no P3/high
  dynamic range. Physical HDR remains open. See
  `handovers/evidence/e10/browser-color-matrix.json`.
- Reconciled the four architecture decisions with their implementation and
  consumer evidence. The engine audit inventory matches all 161 tracked source
  paths. Repacked all nine template families and confirmed the retired framework
  variants are absent. Removed the remaining Vue 2 issue contact.
- Updated the React Confetti example across all ten locale trees and checked it
  against the built package declarations. Migrated all eight Qwik examples in
  the same ten locale trees and verified their types. The lazy example builds
  and mounts its canvas in Chrome. The Riot and Ember web guides now use the
  explicit engine in all ten locale trees. The full Riot example runs in
  Chrome; Ember passes strict TypeScript, template parsing and its production
  demo browser check. The Ember demo renders two scenes and adds a third when
  Confetti is enabled. Broader wrapper documentation still needs review, but
  all twenty generated CLI framework consumers now pass. Deprecated API
  retirement and browser/hardware coverage also remain open.
- The maintained React demo production build passed (62 tasks, 13 cached), and
  Chrome 158 mounted one canvas from the built artifact without page or console
  errors. Reproduction and output are recorded in the E10 evidence README and
  `react-demo.json`.
- The React Confetti guide example now passes in Chrome 158: one canvas, 50
  particles after emitter start, and no page or console errors. Its 43-task
  preset build exposed two missing `override` modifiers in `EmittersInteractor`;
  adding them restored the package build. See `react-confetti.json` and the
  reproduction steps in the E10 evidence README.
- The Web Components demo passed its 21-task Nx CI build. Chrome 158 mounted
  one canvas with the explicit engine assigned, no page or console errors, and
  no external requests. The wrapper target passes all 9 tests. Reproduction
  and output are in the E10 checkpoint.
- The Confetti website examples now use `count` and percent-based `position`;
  its 284-task Nx CI build passed. A local Chrome run exercised cannon,
  fireworks, snow and continuous effects. A repeatable browser check now allows
  only localhost and blocks all external requests before dispatch; Chrome 158
  reports no page or application console errors. See
  `handovers/evidence/e10/confetti-website.json` and the E10 evidence README.
- Removed deprecated Confetti and Ribbons option aliases, loader fallbacks, and
  accessors; updated active demos, English docs, all nine translations, README,
  migration inventory, and v5 changelog. Both bundle builds and all four bundle
  tests pass; generated declarations no longer expose the aliases. Ribbons'
  minified output fell 916 bytes. The retained PJS compatibility API and Stencil
  v4 loader declaration still carry deprecations; the broader E10 gates remain
  open. See [E10 evidence](handovers/evidence/e10/README.md).
- The frozen checkpoint budget screen records 17 size rows over diagnostic
  references, including three CJS graphs, and two extended runtime failures
  before the callback-free renderer follow-up. The current nine-repetition
  follow-up passes all 30 E0 runtime rows; the quiet M4/500 frame p95 remains
  0.05 ms above the historical E5 reference. See the
  [E10 checkpoint](handovers/evidence/e10/README.md).

## Session status — 2026-11-24 — E9 accepted; E10 open

- Installed engine/Basic package checks pass for ESM, CJS, browser, and lazy
  conditions, including types, augmentation, custom plugin registration, and
  independent engines. Basic bundle builds pass for Rollup, Rolldown, and
  Webpack. See [E9 evidence](handovers/evidence/e9/README.md).
- Rolldown's Terser compatibility plugin did not minify its generated `.min.js`
  artifact. Native Rolldown output minification fixed the output from 170,185
  to 122,777 raw bytes; final Rollup is 121,216 bytes. Chrome passed the same
  100-particle scene through Rollup, Rolldown, minified/unminified Webpack, and
  external Webpack compositions. Selective, standalone, and external totals are
  in [composition evidence](handovers/evidence/e9/composition-comparison.json).
- Retired Vue 2, Nuxt 2, and Nuxt 3 names were removed from active Japanese and
  Chinese demo indexes. Deprecated API migration paths are inventoried;
  Stencil v5's official guide resolves `applyPolyfills()` by removing the call
  and awaiting `defineCustomElements()` when registration must precede hydration.
- Desktop Chrome passed repeated-load/two-engine, local HTTP classic, and local
  module-script checks. Browser findings fixed duplicate IIFE execution,
  Webpack namespace replacement, and missing `animation.utils` bootstrap
  scopes. The documented jsDelivr URLs return 200, but published 4.6.0 exposes
  only the legacy singleton ABI without `createEngine`. Chrome also imported
  both existing jsDelivr `+esm` URLs (HTTP 200); that earlier engine build has
  no `createEngine` and writes the legacy `tsParticles.pluginManager` global.
  These URLs are not the candidate tested from the current checkout. E9 closes
  on local HTTP candidate, installed-package and browser evidence. E10 remains
  open; after E10, additional pre-release checks and a follow-up plan must be
  agreed. No release or publication is included in E0–E10.

## Session status — 2026-11-24 — E8 accepted

- E8 ecosystem audit closed. The 349-manifest inventory was reconciled to Nx
  build targets; family source scans, G1–G7 findings, and ARCH-04 decision are
  recorded in [V5-PLUGIN-AUDIT.md](handovers/V5-PLUGIN-AUDIT.md#e8-closure--2026-11-24).
- Custom extension registrations, concurrent/reversed two-engine loading,
  optional path isolation, background-context state, and seeded Fisher–Yates
  order have regressions. `@tsparticles/tests:build` passes with **959 tests / 61 files**.
- The workspace compatibility run covered 457 build tasks; Electron and Angular
  demo sandbox/network failures passed on authorized retries. E8 deltas were
  rebuilt in the tests package. A redundant, silent workspace rerun was stopped.
- E9 browser/CDN and matched payload composition, and E10 final budget/release
  checks remain open. No commit, merge, or publication was performed.

## Session status — 2026-11-24 — E7 accepted (before E8 start)

- The user accepts E7 closure: “sì va bene che E10 faccia i check finali”.
  Rendering/lifecycle implementation, full review and matched incremental checks
  are complete. **953 primary tests / 85 test targets / 453 build tasks** pass.
- Final absolute-budget checks are explicitly retained in E10. Original E0
  ceilings, recorded exceedances and earlier E5/E10 obligations remain unchanged;
  no release-budget waiver, release or publication is authorized.
- See [E7 acceptance](handovers/evidence/e7/closure/README.md) and
  [checkpoint](handovers/V5-E7-STATUS.md). E0–E8 are complete; E9 is next.
  E9–E10 remain pending. This update changes acceptance records only.

## Session status — 2026-11-24 — E7 technical work complete; acceptance pending

- Full CanvasManager/RenderManager method and ownership review is complete.
  Numeric layers retain live hooks; stale canvas callbacks, exceptional/nested
  drawing, zero-size resize, worker DOM guards and invalid zLayers are repaired.
- **953 primary tests / 85 workspace test targets / 453 build tasks** pass.
  Twelve full-surface pixel matches, eight color cases, 135 matrix snapshots,
  two 189-snapshot confirmations and extended HDR/retention checks pass.
- All grows **164 gzip / 265 Brotli bytes**; minimal **130 / 140**. Helper and
  chunk counts are unchanged. Relative runtime screens pass after confirmation.
- Original E0 absolute ceilings still have exceedances, including fresh E6
  control exceedances under Chrome 158 and Chrome for Testing 157. No new waiver
  or automatic extension of the E5 exceptions is inferred. The user's decision
  on technical E7 acceptance with absolute checks retained in E10 is pending.
- See [E7 technical completion](handovers/evidence/e7/closure/README.md),
  [review](handovers/V5-E7-REVIEW.md), [status](handovers/V5-E7-STATUS.md).
  E7 remains formally open; E8–E10 remain pending. No commit/merge/publication.

## Session status — 2026-11-23 — E7 started

- E7's first repair prevents nonfinite particle coordinates when resizing a
  previously zero-size DOM canvas. Five regression cases cover zero-size axes;
  the initial three reproduce the defect on the pre-repair compiled engine.
- Checks: **59 files / 931 primary tests** pass; downstream build targets pass
  across the broad run and successful outside-sandbox retries of Electron and
  Angular demos. Engine build, test lint and changed-file formatting pass.
- See [E7 checkpoint](handovers/V5-E7-STATUS.md) for the review queue and checks.
  Full rendering review, browser evidence and performance acceptance remain open.
- Existing E6 edits and evidence are preserved; no commit/publication.

## Session status — 2026-11-23 — E6 complete; E7 next

- E6 completes the manager/grid/range method review and P1–P4/S1–S4 decisions.
  The final source repair freezes draw membership/ID order, preserving live
  particle state while preventing callback skips, duplicates and recycled entries.
- Current merged-tree checks: **59 files / 926 primary tests**, all **85 test
  targets** and **453 downstream build tasks** pass. A stale v4 test import was
  adapted; missing local dependency files were restored without lockfile changes.
- Chrome: **135 matrix + 108 confirmation snapshots match**. All relative
  timing screens pass. Four initial E0 update flags pass nine-repeat matched
  confirmation; originals remain recorded. Extended RNG/counts and 30-cycle
  retention pass, with **114,908-byte** post-peak heap drift.
- Full bundle delta vs accepted E5: **+1,144 gzip / +956 Brotli bytes**; final
  draw repair vs preceding E6: **+109 gzip / +84 Brotli bytes**. Existing E5
  M4/500, bundle and inherited M6 follow-ups remain E10 obligations.
- See [E6 completion](handovers/evidence/e6/closure/README.md) and
  [method review](handovers/V5-E6-REVIEW.md). E7 is next; E8–E10 remain pending.
  No commit/publication by this continuation. Earlier checkpoints are historical.

## Session status — 2026-11-23 — E5 accepted; E6 started

- E0–E5 are accepted. C1–C4 and the Particle/options review are complete;
  ARCH-01/03 and IMP-05 record the measured model/cache decisions.
- E5 verification: full build:ci passes 457 projects; all 85 workspace test targets pass,
  including 817 primary tests. Eight formatter pixel cases and four exact
  link scenes pass on the archived compiled artifact.
- The 45-sample matrix matches 135 E4 scenes and passes all 30 E0 update/draw
  checks. M4 draw is 2.40/8.30 ms at 500/1000 particles. Quiet confirmation
  still finds M4/500 update 3.70 vs 3.52 ceiling and frame p95 7.50 vs E4
  6.50 (screen 7.15). The user explicitly accepts this deviation for E5,
  with final verification in E10. No runtime budget is reported as passing
  because of that exception. The earlier bundle-growth exception also persists.
- M6/500's inherited release issue remains: p95 2.10 vs 1.87 ceiling; fresh
  prior-E5 control 2.30. Final M6/M8 RNG and 30-cycle retention checks pass.
- E6 includes geometry/cell-size fixes, live sparse queries, callback-safe
  traversal and pooled identity tracking, nested initialization admission,
  ordered buckets and bounded invalid-count handling. The continuation passes
  910 primary tests, all 85 test targets and a fresh 453-task downstream build.
  P1–P4/S1–S4 tradeoffs and live-pool retention are measured and documented.
  The browser matrix matches 135 snapshots; initial M7 and E0 timing flags
  have matched nine-repeat confirmations (81 further snapshots). Extended RNG,
  counts and 30-cycle retention pass, with 116,744-byte post-peak heap drift.
  The earlier increment remains historical; E6 acceptance is open.
  See [E6 checkpoint](handovers/V5-E6-STATUS.md). E7–E10 follow in order.
  No commit/publication. See [E5 acceptance](handovers/evidence/e5/closure/README.md).
  Earlier checkpoints below retain their original historical measurements.

## Session status — 2026-11-22 — E5 cache/RNG increments verified; acceptance open

- Recovered the recorded E4 all-bundle and captured matched E4/pre/post-cache
  E5 profiles. All 135 scene snapshots agree. M4/1,000 draw improves from 12.40
  to 9.60 ms and sampled frame allocation falls 26.1%; residual M4 draw budgets
  and M7 dispersion still need investigation. T1–T4 cost decisions remain open.
- Bounded color-style caches and verified color mutations, gamut, alpha, HDR
  mode and peak. Corrected Ember/Riot engine imports and absorber placement/
  recycling that had used ambient randomness instead of the owner's RNG.
- Final build passes 453 targets; all 85 test targets pass, including 813
  primary tests. Eight browser pixel cases pass and match the current formatter.
- Fresh M6/M8 runs pass RNG stability and lifecycle assertions across 18 samples
  and 30 retention cycles: stable DOM/listeners, 114,876-byte heap drift. M6/500
  p95 remains 1.90 ms vs its 1.87 ceiling; old unseeded M6 runs are historical.
- See [current E5 checkpoint](handovers/V5-E5-STATUS.md) and matched evidence.
  E5 remains open. Bundle growth is waived; no commit or publication performed.

## Session status — 2026-11-17 — E4 accepted

- E0–E4 are accepted. E4 lifecycle cleanup has focused regressions, compressed
  sizes within the 2% allowance, and matched headless Chrome timing plus CDP
  forced-GC retention evidence. Across 30 retention cycles the DOM remains at
  9 nodes, media listener counters remain zero, and post-warm-up heap drift is
  104,052 bytes (<1 MiB). See [E4 measurements](handovers/evidence/e4/measurement-status.md).
- Headless frame p95 is slightly over the E0-derived ceiling for M6/500 (2.0
  vs 1.87 ms) and M8/500 (1.7 vs 1.65 ms); both are carried to E10's release
  performance gate. After the final WeakMap cleanup adjustment, the primary
  suite, test-package lint, CI formatting, and changed-file Prettier checks all
  pass. E5–E10 remain open and the optional plugin backlog (now E13) is excluded.
- Corrected the root and basic/slim/full/all bundle READMEs to describe explicit
  engine creation and avoid claiming that classic bundles expose the old default
  singleton. The root CDN example now creates an engine and loads Basic before
  starting the scene.
- Fixed Webpack config generation to use the package directory and omit the
  nonexistent `bundle.lazy.js` entry. Added standalone and external-engine UMD
  compile/runtime regressions; the Webpack CLI tests pass 6/6. Webpack plugin
  and CLI CI builds pass.
- The Web Components demo browser smoke passes: its custom element rendered a
  canvas and animated particles.
- Repeated M6 extension frame p95 is 1.90 ms vs the E0-derived 1.87 ms ceiling
  (E0 measured 1.70 ms). This is documented as a regression and carried to E10's
  release budget gate, not reported as passing. No workload tuning was used.
- No commit or publication performed. See [E1 acceptance](handovers/V5-E1-ENGINE.md).

> Historical checkpoint (superseded 2026-11-17): E1 factory and consumer migration are implemented in
> the working tree, with acceptance still open. Main suite: 686 tests; installed
> ESM/CJS/browser purity and real Chrome two-bundle canvas ownership pass.
> Final combined tests pass: 23 projects / 1,099 tests. Rebuild failures were
> corrected; consumer/distribution closure and one repeated timing exceedance
> remain open before accepting E1.
> At that 2026-11-14 checkpoint, E2 was complete and E1 acceptance and E3–E10
> were still open; the optional plugin backlog (then E11, now E13) was excluded.
> No commits or publications.
> See [current engine work](handovers/V5-E1-ENGINE.md). Earlier retirement-only
> results below describe the preceding verified checkpoint.

## Session status — 2026-11-15 — E2 accepted

- Completed E2 engine-owned runtime services after the ongoing E1 consumer migration. RNG, logging and animation scheduling now resolve from the owning engine; runtime callsites across core, plugins, shapes, paths, updaters and interactions were migrated.
- Updated migration guidance and all localized plugin-customization pages. Added targeted engine-isolation, logger, scheduler, boundary and consumer regressions.
- Engine build passes and direct builds succeeded for all 75 changed library packages, the Lit/Angular/Web Components wrappers and demo, and website docs. The primary suite passes (51 files / 688 tests), including 127 focused E2 tests and async logger ownership coverage. Installed ESM/CJS/lazy/browser package probes passed; changed package lint/format checks and final changed-file Prettier passed. Nx stalls before task output, so direct package builds were used. The engine-only bundle delta is recorded. See [E2 acceptance](handovers/V5-02-ENGINE-SERVICES.md).
- Shared caches/registries were classified. The sounds user-activation latch is intentionally realm-scoped browser state, shared by engines in one window and isolated across windows. E2 is complete. No commits or publications.
- Downstream Nx follow-up fixed remaining framework wrappers using the removed global logger. The requested build graph passed 199/199 tasks; wrapper tests passed 10/10 targets and the primary suite remained green at 688 tests. See the follow-up in [E2 acceptance](handovers/V5-02-ENGINE-SERVICES.md).

## Project Reference

See: .planning/PROJECT.md (initialized)

**Core value:** Provide a small, high-performance, and extensible particle engine that developers can integrate into web projects with minimal configuration.

**Current focus.** v5 E6 collections and spatial index on branch `v5`, with package version `4.6.0`.

## Session status — 2026-11-14 — E0 closed, E1 retirement verified

- Resumed at `f17e249212` (the preceding checkpoint was committed outside this
  execution). No commits or publications performed by this agent.
- Closed E0 with installed-tarball/CJS accounting, 18 additional runtime runs,
  30 retention cycles and inspected SDR/P3/float16 color fixtures. Recorded the
  absent classic lazy product and fixed payload/runtime budgets.
- Confirmed one leaked reduced-motion listener per container lifecycle and
  corresponding retained heap; assigned to E4/G2. Alpha fixtures record the
  v4 parser-alpha loss for required E5 migration.
- E1 first increment removes Vue 2/Nuxt 2/Nuxt 3 integrations: six Nx projects,
  24 starter variants and active references. pnpm removes 493 package versions;
  no new package-version entries. Nine packed template archives retain supported
  variants and exclude retired ones.
- Main suite: 50 files / 680 tests passed; create-app: 11 tests, CI build passed;
  primary test-package lint passed. New installer tests cover semver prefixes,
  retired frameworks, existing wrappers and continued detection.
- Next: factory/entrypoint and supported-consumer migration in E1. The singleton
  is still present. E1 is not complete; E2–E10 pending; optional plugin work
  (now E13) excluded.

## Session status — 2026-11-13 — E0 execution checkpoint

- Started from clean `1944fa0f5c202b8af82841b5de9b2315f758a258` after reading
  AGENTS, the handover index, execution sequence, source review and E0 owners.
- Captured fresh Rollup artifacts, ten consumer graphs, numeric payload budgets,
  six package-condition checks, classic-CDN cold/warm HTTP checks, 54 seeded
  runtime runs and an inspected SDR color reference. See
  [the report and exit checklist](handovers/V5-BUNDLE-REPORT.md).
- Created inventories for 153 engine source files and 349 extension/utility
  manifests, the consumer matrix, migration draft and decisions including G1–G7,
  retirement scope and browser age/usage policy. Inventory is not completed audit.
- Fixed import ordering and an empty logger mock in the existing BackgroundMask
  test to unblock baseline builds. No library runtime changes. Main suite:
  49 files / 668 tests passed; BackgroundMask: 16 tests passed. Earlier overlapping
  build/test runs are explicitly invalidated and their logs retained.
- E0 remains open: finish CJS/installed-consumer accounting and lazy-CDN
  disposition, emitter/absorber/retention, HDR/layers/resize and broader visual
  baseline evidence. E1–E10 have not started; do not skip the evidence gate.
- No commits, version bumps, publications or optional plugin backlog work
  (now E13).

## Session status — 2026-11-13 — source-based coverage check

- Reviewed current source at `6ef62b21869b2e08de8f80911e1f9192c18d451c`, with
  Nx project discovery and selected existing regression tests. Added
  [G1–G7](handovers/V5-CODE-REVIEW.md) to the mandatory stage acceptance checks.
- Concrete ownership targets include the shared emitter-shape registry and
  noise/motion listeners. Added explicit async failure, time/numeric, sampling,
  spatial-snapshot and public-lifetime decisions, preserving existing tests.
- Appended [optional E13](handovers/V5-13-OPTIONAL-PLUGINS.md) after E10 for
  measured plugin improvements. Mandatory fixes remain in E1–E8/E10.
- Source review and planning only; no implementation, runtime verification or
  performance result claimed. Full per-file audit and E0 baseline remain pending.

## Session status — 2026-11-13 — v5 execution reordering

- Added the authoritative [E0–E10 sequence](handovers/V5-EXECUTION.md), with
  dependencies, difficulty, impact, implementation increments and exit gates.
  Handover 01–10 filenames remain stable topic/ownership references.
- Baseline and retirement/browser scope precede runtime changes. Explicit engines
  remain first, immediately followed by isolated services. Shared contracts and
  lifecycle precede Particle/options plus the complete OKLCH migration; collections
  and rendering optimizations follow the resulting model.
- Plugin and browser migration now explicitly accompany every breaking change;
  final ecosystem/distribution stages close coverage rather than postpone repairs.
- Next action: E0 baseline and inventories. All runtime stages remain pending.
  Documentation-only revision; no runtime tests, builds or measurements claimed.

## Session status — 2026-11-13 — v4.6.0 merge

- Merge `201b8e8d33` brought `main` at `eab131e13a`, including the
  `v4.6.0` tag at `8c572f3f97` and subsequent publishing fixes. The first
  major runtime handover and its clean measurement baseline remain pending.
- The 4.6.0 release is complete. Collect the outstanding V4-S01 Rollup and CDN
  measurements in the v5 baseline. V4-S03 remains deferred under its first-use
  and standalone All compatibility criteria.

## Session status — 2026-11-08 — Post-merge documentation review

- Merge `e9c7a7378d` brought v4 tip `5aba15652a` into `v5`. Both root and engine
  manifests report `4.5.3`. The engine still exports the singleton, so the first
  major runtime handover remains pending.
- Aligned the current roadmap, requirements, handover sequence, and release gates.
  The original `4.5.1` reconnaissance and `4.5.2` architecture/color review remain
  historical. Capture a clean measurement baseline from the implementation
  starting commit before any major runtime changes.
- Translated the v5-only architecture and OKLCH plans and their handover
  additions into English. This pass checked documentation and source references.
  Runtime tests and measurements were not rerun.

## Session Status — 2026-11-06 — v5 OKLCH color planning

- Added [V5-COLOR detailed plan](handovers/V5-COLORS-OKLCH.md), phases C0–C5,
  runtime/input contracts, migration matrix and numerical/browser/performance gates.
- Confirmed early sRGB clipping/8-bit rounding in the current OKLCH manager and
  RGB → HSL normalization for particle state; also identified P3/HDR coupling.
- Proposed canonical IOklch, h/c/l animation, explicit alpha and gamut/HDR handling;
  old color values remain supported, HSL animation semantics need explicit migration.
- Integrated with handovers 03/05/07/08/09/10 and V5 requirements/roadmap.
- Documentation only: no runtime changes, test runs, builds or benchmark claims.

## Session Status — 2026-11-06 — v5 architecture planning

- Added [four dedicated architecture evaluations](handovers/V5-ARCHITECTURE.md)
  with source evidence, alternatives, initial recommendations, ownership,
  experiments, acceptance criteria and migration considerations.
- Particle: evaluate explicit snapshots and separation of state/behavior without
  moving every method into ParticlesManager. Full runtime serialization is not assumed.
- Engine: compare internal domains, selective subpaths and publishable packages.
- Options: separate input, resolved configuration and mutable runtime state;
  investigate normalization, extension contributions and cache invalidation.
- Extensions: evaluate common registration/lifecycle with typed capabilities and
  specialized frame pipelines, including all extension families in the audit.
- Integrated evaluations with handovers 03/06/07/08/09/10 and IMP plans; final gate
  requires a decision and evidence for each theme. Runtime experiments remain pending.
- Source/package baseline inspected today is `4.5.2`; original `4.5.1` plan
  evidence below remains historical. No runtime change, build or benchmark performed.

## Session Status — 2026-11-03 — v5 planning

- Prepared [ten ordered implementation handovers](handovers/README.md): explicit
  engines first, per-engine services, core boundaries, Container, canvas/render,
  ParticlesManager, Particle/Retina, ecosystem plugin audit, browser/CDN refinement
  and size/migration gate, plus measured performance/bundle-size candidates in
  [V5-IMPROVEMENTS.md](handovers/V5-IMPROVEMENTS.md). Mandatory file-level review covers all of engine/src.
  No runtime implementation was performed in this session.
- Verified singleton creation/global reuse, module-level random/logger state,
  type-only core class exports and current build CLI behavior against source.
- Expanded the performance/size plan into six linked technical documents under
  `handovers/improvements/`, integrated into the relevant handovers and final gate.
  Runtime experiments and measurements remain pending.
- Baseline bundle measurement and numeric budgets are deliberately pending until
  the implementation agent builds the unmodified baseline. No size reduction claimed.
- Updated PROJECT, REQUIREMENTS, ROADMAP and relevant architecture/structure/stack
  notes. Other April codebase/research audits remain historical and require verification.
- Nx project discovery succeeded using `NX_DAEMON=false NX_ISOLATE_PLUGINS=false`;
  default discovery was blocked by sandbox socket permissions.
- Next action: start V5-01 with baseline capture, then remove the singleton and
  migrate all active consumers. See individual handovers for tests and exit gates.
- Historical “v5 fluid plan” below means solver revision 5, not product major v5.

## Session Status — 2026-11-03

### 4.5.0 / 4.5.1 — Final plan re-check & website gate

- **Re-checked every handover against `v5`**: all 4.5.0 features are implemented and shipped — fluid as
  `collisions.mode`, MCP `generate_code`, emitters draw/drag, absorber split + multi-absorber, engine
  particle/group tests, workspace test coverage (waves 1–6), error codes/messages,
  code review fixes. No feature work is left over; the only open items are the ones listed
  at the end of this section.
- **Tests:** `pnpm --filter @tsparticles/tests test` → **45 files / 612 tests green** (2026-11-03).
- **Error-code bundles:** every `bundles/*/dist/*.min.js` ships `TSP-xxxx` codes with no full message
  sentence; `engine/dist/tsparticles.engine.js` keeps the full message. This closes the previously
  blocked error-code bundle spot-check.
- **Website gate (executed last):** all three sites resolve the 4.5.1 workspace packages; the EN docs
  already covered fluid, absorber split, emitter draw/drag, error codes and the MCP tool. Found and
  fixed one drift caused by 4.5.1: `emitters.draw` default flipped `true` → `false`, but the site still
  documented `true`.
  - `websites/website/docs/options/plugin-emitters.md` — default `false`, notes reworded.
  - `websites/website/docs/options/plugin-emitter-shapes.md` — draw no longer described as default.
  - `markdown/Options/Plugins/EmittersShapes.md` — same correction.
  - Verified: `vitepress build docs` green (108.95s) and Prettier clean on the touched pages.

### Still open (not blocking release)

- **Fluid visual validation in a real browser** — never done (same limitation recorded on 2026-10-02).
- **Deployment** of the websites — external to this workspace, not run.
- **Localized docs** (zh, ja, hi, ru, pt, fr, de, es, it): **all** localized pages are now in sync
  with the EN source. Beyond the 4.5.x pages and the missing `errors/index.md`, the following were
  aligned too: `migrations/particles-js`, `migrations/option-rename-matrix`, `migrations/from-v1/v2/v3`,
  `showcase/index`, `demos/shapes`, `demos/palettes`, `guide/color-formats` and `guide/wrappers`
  (missing sections translated, heading levels/structure aligned, `gaming` palette group added,
  "see also"/checklist/references sections added). Verified with a heading-structure audit across all
  9 locales: **zero mismatches**; `vitepress build docs` green.

## Session Status — 2026-10-02

### 4.5.0 — Fluid settling rework

**Goal:** make the fluid actually come to rest instead of endlessly bouncing on the pool bottom.

- **Energy blowup fixed.** Velocity reconstruction from the pre-advection snapshot was the source: it fed the solver's own positional corrections back as velocity (`~1255 px/frame`). Removed, together with the `FluidParticleData` / `prevPos` state it needed. Mean speed fell to `~5 px/frame`.
- **OutMode.clamp added, then rejected and fully removed.** It reduced the movement but never settled the pool (`1142/1500` still moving at 400 frames), and the user did not want a new out mode for it. Reverted from engine, updater, config, tests, docs and the tests dependency; `bounce` is back in the fluid config.
- **Contact damping added.** `#dampContacts()` bleeds off the velocity of a particle supported by enough neighbors, since the non-penetration projection only corrects positions and gravity would otherwise keep accumulating velocity on a resting particle. Damping is isotropic: removing velocity along contact normals sums one push per neighbor and launched the cloud across the canvas.
- **`supportContacts = 5` chosen empirically.** The contact count cannot distinguish a falling cloud from a resting pool, both hold a similar number of neighbors, so the value balances the two failure modes. Measured over 1500 particles at 2000 frames:

  | `supportContacts` | pool height          | mean speed | calm    |
  | ----------------- | -------------------- | ---------- | ------- |
  | 2                 | 1130 (suspended)     | 0.45       | 1200    |
  | 4                 | 600 (half suspended) | 1.65       | 580     |
  | **5**             | **240 (pooled)**     | **3.58**   | **365** |
  | 6                 | 220 (pooled)         | 4.55       | 362     |
  | no damping        | 238 (pooled)         | 4.91       | 251     |

  `restDensity` was verified not to affect the suspension (1 / 3 / 8 all behave the same), so attraction is not the cause.

- **Residual overlap accepted.** ~3400 overlapping pairs of ~1.1M in the densest region, handled by per-pair hard projection; the test thresholds were relaxed to `0.008` / `0.7` and the docs state it honestly. A global relaxation pass in `IContainerPlugin.postUpdate` was considered and rejected by the user.
- **Validation:** tests package 302/302, `Successfully ran target build for 463 projects`. The 6 failing `lint` tasks (`ember`, `svelte-kit`, `ionic`, `nuxt2/3/4` demos) fail identically on a clean tree: a broken `demo/ionic/eslint.config.mjs`.
- **Not verified:** behavior in a real browser.

## Session Status — 2026-06-29

### 4.5.0 — Feature A implemented (fluid as collision mode)

**Fluid-as-collision-mode runtime shipped** inside `@tsparticles/interaction-particles-collisions`, no new package/interactor:

- `CollisionMode.fluid`, `ICollisionsFluid` / `CollisionsFluid` (radius 30, stiffness 0.5, nearStiffness 0.5, restDensity 3, maxForce 2.5, maxNeighbors 64), wired in `Collisions.load()`
- `src/Fluid.ts`: `FluidSolver` DDR neighborhood solver (q²/q³ density, focal-only pair displacement, `maxForce` clamp, `maxNeighbors` cap), soft wall spring + hard boundary clamp, contact damping, wall velocity cancellation
- `Collider`: `reset()` snapshots the position for fluid particles, `interact()` branches on the mode (classic path untouched), `maxDistance` tracks the fluid radius
- `CollisionParticle.fluid` lazy runtime state, `ResolveCollision` explicit fluid no-op
- Docs: `markdown/Options/Particles/Collisions.md` (mode list, `collisions.fluid` table, mutual exclusivity, migration from the old `particles.fluid` draft)
- Tests: 8 new tests in `utils/tests/src/tests/Collisions.ts` (defaults, partial load, repulsion, bounds, pre-advection snapshot, classic-mode isolation, neighbor cap, disabled collisions)
- Validation: collisions build green, tests package 301/301 green, `@tsparticles/all` + `@tsparticles/slim` bundles green

### 4.5.0 — In progress (Feature B implemented)

**MCP `generate_code` tool — implemented.** Deterministic codegen for `@tsparticles/mcp-server`:

- `src/tools/generateCode.ts` (keyword extraction, priority-ordered bundle matching, template+override options, 5-framework codegen, HTML + install command)
- Types/validation added (`src/types.ts`, `src/validation.ts`); tool registered in `src/index.ts`
- 44 new tests in `src/tools/generateCode.test.ts` — full mcp-server suite green (146 tests, 8 files); build passes
- README tools table updated (`generate_code` + `diagnose_issues`)
- Checklists and Feature B phases recorded as completed

Remaining for 4.5.0: nothing pending for Feature A (fluid-as-collision-mode). All 4.5.0 features are
now shipped — see the 2026-11-03 session above for the final re-check.

### 4.3.0 — Released ✅

All 6 features implemented and gate checks passed:

- A: GIF Shape — new `@tsparticles/shape-gif` package
- B: Background Canvas — layered background pipeline
- C: Background Mask Dynamic — `cover.element` + `cover.draw`
- D: Draw Layer System — 8 named layers replacing 11 arrays
- E: Particle Modifier System — generic `IParticleModifier` API
- F: HDR Precision — floating-point RGB pipeline

Build: 461 projects ✅ | Tests: 152/152 ✅ | No blocking issues.

### 4.4.0 — HDR Color Fix & Rendering Modes ✅

4.4.0 scope re-assigned: HDR color fidelity fixes (tone mapping, linear-space mixing, `peakNits`, `hdrMode` presets) + code review fixes.

**Status: implemented.** Engine HDR pipeline (ACES tone mapping, linear-space `colorMix`, `HdrMode` presets, display listeners) fully threaded through all consumer packages. Code review fixes verified applied, including the remaining `ribbons.lazy.ts` fallback bug. Full suite green (168/168 tests). Remaining verification step re-run clean.

Fluid-in-collisions work moved to 4.5.0.

**v5 fluid plan drafted** (fluid as collision mode). Key changes from v3:

- Velocity reconstruction added (critical fix)
- Correct `q` factor in DDR displacement formula
- Explicit boundary handling (soft spring + hard clamp) instead of outModes
- Per-particle `prevPos` state for velocity reconstruction
- Confirmed ParticlesInteractorBase is the correct integration point with these fixes

**MCP `generate_code` tool** drafted for 4.5.0: deterministic codegen for `@tsparticles/mcp-server`, specialized-bundle-first selection.

### Outcome

**S1 (Vue 3 wrapper) completed**: wrapper reactivity implemented (`id`/`options`/`url` → destroy+reload, `theme` → safe `loadTheme`), demo aligned with reactive config switching, README fully documented.

**S2 (Vue 2 wrapper) completed**: wrapper reactivity + `tsParticles.init()` fix in event-bus + `theme` prop + fixed `particlesLoaded` type + removed stale `IParticlesProps` export.

**S3 (Angular wrapper) completed**: added `OnChanges` for `id`/`options`/`url`/`theme` reactivity, `theme` `@Input()`, fixed `particlesLoaded` type to `Container | undefined`, added `tsParticles.init()` in service, demo has config switch button, README fully documented with API table and theme caveat.

**S4 (Solid wrapper) completed**: wrapper reactivity with `createEffect`/`on` tracking `id`/`options`/`url`; `theme` prop added; `particlesLoaded` callback signature fixed to `(container?: Container) => void`; demo aligned removing conditional mount.

**S5 (Qwik wrapper) completed**: wrapper reactivity implemented with `useVisibleTask$` + `track()` for prop changes; `theme` prop added; demo aligned (conditional removed, `initParticlesEngine` moved to module level); README fully documented with theme caveat.

**S6 (Astro wrapper) completed**: wrapper rewritten from constructor-only to `connectedCallback` + `attributeChangedCallback` + `disconnectedCallback` pattern with `observedAttributes` (`data-id`, `data-options`, `data-url`, `data-theme`). Race-condition guard via `#loadId` counter. `theme` prop added with safe `loadTheme` call. Demo has interactive "Switch Config" button demonstrating attribute-driven reactivity. README updated with `theme` prop, reactivity contract, and optional theme plugin caveat. Build passes.

**S11 (React docs) completed**: README props table updated with `particlesLoaded`, demo/template alignment verified.

**S12 (Preact wrapper) completed**: wrapper reactivity (`theme` prop, `loadTheme` in `loadParticles` + selective `componentDidUpdate` without refresh for theme-only changes), `container` ref type fixed to `Container | undefined`, `particlesLoaded` callback fixed with optional container param, demo keeps original constructor init + conditional render (module-level init + unconditional render causes Preact page freeze — Preact-specific limitation), README updated with `theme` prop and plugin caveat. Build passes.

### Key Findings (S22)

- `Container` type in `@tsparticles/engine` does not declare `loadTheme()` — it is injected at runtime by optional `@tsparticles/plugin-themes`. Any
  theme-prop implementation must use a type cast (`as unknown as { loadTheme?: ... }`) or bracket access.
- `tsParticles.load()` returns `Container | undefined`. All `particlesLoaded` callbacks and
  container-access code must guard against undefined.
- Six wrappers need modification: Vue 3 (Composition API), Vue 2 (class component + decorators), Angular (OnChanges), Solid (createEffect), Qwik (useVisibleTask$), Astro (custom element).
- Vue 3 guide (`websites/website/docs/guides/vue3.md`) references `:init`, `@particles-init`, and
  `particlesInit` that do not exist on the wrapper component — these must be removed from both the English source and all 9 translations.
- `export type IParticlesProps = ISourceOptions` in `vue-particles.vue` (Vue 2) causes `TS2528: multiple default exports` in the SFC compiler context — must be removed or inlined.
- **S22 findings**: All 16 wrapper guide pages lack `theme` prop documentation (even though all wrappers now support it). Reactivity contracts (id/options/url → destroy+reload) are missing from 15/16 guides. Cleanup/teardown docs missing from 15/16 guides. Nuxt guide still documents stale `@particles-init`/`@particles-destroy` events removed in S18. Solid and Svelte guides describe reactivity incorrectly (as "targeted updates" or "without recreating the instance" vs actual destroy+reload).

### Next Steps

1. ✅ **S1 Vue 3** — done
2. ✅ **S2 Vue 2** — done
3. ✅ **S3 Angular** — done
4. ✅ **S4 Solid** — done
5. ✅ **S5 Qwik** — done
6. ✅ **S6 Astro** — done: wrapper rewritten from constructor-only to `connectedCallback` + `attributeChangedCallback` + `disconnectedCallback` + `observedAttributes`, `theme` prop added, demo has reactive config switch button, README has reactivity docs.
7. ✅ **S7 Inferno** — done (callback invocation + theme support)
8. ✅ **S8 Lit** — done (theme property + particlesLoaded event + selective reactivity in update())
9. ✅ **S9 Riot** — done (onUpdated/onUnmounted lifecycle hooks, theme support, loadId race guard, demo with config switch, README aligned)
10. ✅ **S10 WebComponents** — done (`data-id`/`data-theme` added to `observedAttributes`, `attributeChangedCallback` handles both, `id` setter syncs to `data-id`, deprecated `particlesInit` event removed, README documented with observed attributes table and theme caveat, build passes)
11. ✅ **S11 React docs** — README props table updated with `particlesLoaded`, demo/template check passed
12. ✅ **S12 Preact** — wrapper (theme prop, loadTheme, selective componentDidUpdate without refresh for theme-only changes), demo (constructor init + conditional render — the original pattern was retained because module-level initialization froze Preact), README aligned
13. ✅ **S13 Svelte** — wrapper reactivity (`theme` prop, `afterUpdate` → reactive `$:` statements with `loadKey`, `loadTheme` on initial load + theme change), demo alignment (`particlesInit` → `initParticlesEngine`, Svelte 5 `mount()` API, SSR-safe dynamic imports), README with props table, reactive behavior docs, theme plugin docs. Svelte demo + SvelteKit demo both verified working by the user.
14. ✅ **S14 Stencil** — done (`theme` prop + `particlesLoaded` event + `@Watch("theme")` + demo with theme toggle + `@tsparticles/plugin-themes` installed, build passes).
15. ✅ **S15 Ember** — done (`theme` prop, `#container` instance tracking for memory leak fix, `registerDestructor` called once, `particlesLoaded` type fixed to `(container?: Container)`, template `particles.hbs` updated with `theme=@theme`, demo with config switch + theme toggle buttons, README with args table and optional plugin caveat, build passes).
16. ✅ **S16 jQuery** — done (`setTheme` method added to `ParticlesResult` type, `WeakMap<Element, Container>` for per-element container tracking, `load`/`ajax` track containers, `setTheme` method with safe `loadTheme?.()` optional plugin invocation, README updated with `setTheme` docs and theme plugin caveat, build passes).
17. ✅ **S17 Angular-fireworks** — done: `OnChanges` implemented for `id`/`options` reactivity, `#destroyed` guard prevents post-destroy execution, `#startFireworks` stops previous instance before creating new one, `ngOnDestroy` calls `.destroy()` (not `.stop()`), demo N/A (no standalone demo dir), templates N/A (no templates dir), README updated with `OnChanges` behavior docs, build passes.
18. ✅ **S18 EN docs (vue3.md)** — done: removed stale `:init`, `@particles-init`, `particlesInit` from EN guide (all examples + API table); removed Component-Level Init section; fixed `useParticles` → `useParticlesProvider`; added `theme` prop to API table with optional plugin caveat; added `theme` prop docs in Theme Switching section. File reduced from 622→575 lines.
19. ✅ **S19 9 translations (vue3.md)** — done: mirrored all S18 changes across zh, ja, hi, ru, pt, fr, de, es, it. Each file reduced from 622→~576 lines. Zero stale patterns remaining across all 10 files.
20. ✅ **S20 Validation** — done: all 13 affected wrappers build successfully, stale-pattern grep on Vue3 guides (EN + 9 translations) returns zero hits for `:init`/`@particles-init`/`particlesInit`; README consistency scan completed. All contract points documented in all 16 wrapper READMEs.
21. ✅ **S21 Final handoff** — done: README documentation gaps fixed for preact (reload contract + cleanup), stencil (safe no-op + reactivity + cleanup), ember (cleanup), jquery (reload + loaded callback + cleanup), angular-fireworks (lifecycle). All builds pass.
22. ✅ **S22 EN wrapper guide audit** — completed: all 16 EN wrapper guide pages audited against wrapper READMEs. Gap matrix produced: all 16 guides have missing `theme` prop docs, missing reactivity contracts, missing cleanup docs, or stale patterns (see S22 gap matrix in conversation). Vue3.md already clean from S18. Nuxt guide has stale `@particles-init`/`@particles-destroy` events. Solid and Svelte guides have misleading reactivity descriptions.
23. ✅ **S23 Translation alignment** — completed: all 16 EN wrapper guides fixed with `theme` prop docs, reactivity contract, cleanup docs, fixed `Container | undefined` callback types, stale Nuxt events removed, misleading Solid/Svelte descriptions corrected. Changes mirrored to all 9 translation directories (zh, ja, hi, ru, pt, fr, de, es, it) — 144 translation files updated.

## Session status — 2026-11-17 — E0–E3 accepted; E4 next

- E1 is accepted (see `handovers/V5-E1-ENGINE.md`); the M6 p95 exceedance remains an E10 budget issue. E0 and E2 are accepted.
- E3 accepted: recorded ARCH-01–04 and C0 decisions, moved Core files into five logical domains, added selective type barrels and import rules, synchronized the 159-file audit inventory, and documented option/registry mutation matrices.
- Public consumer type/runtime checks pass, including root and lazy ESM/CJS imports, browser-condition import, and rejection of consumer deep imports. Engine CI passed (20 tasks); representative consumer builds passed (158 Nx tasks, cached); the full tests passed (52 files, 695 tests); tests-package lint and format checks passed.
- The full workspace `build:ci` command was stopped after six minutes without further output. Representative Nx consumer builds and the engine CI build passed; Nx Cloud remote cache was unavailable (`ENOTFOUND`). No commit or publication.
