# Worker handoff verification

## Source selection before canvas acquisition

`Engine.load` now calls the internal `selectLoadOptions` helper before looking up, creating or transferring a canvas. Explicit indices, random URL and config selections, fetch fallback and the engine logger retain their existing semantics. Selection now precedes the canvas ownership check, so a randomly selected config can consume a draw even if the canvas is subsequently rejected.

`LoadOrdering.ts` verifies that malformed JSON, a non-object array entry and an HTTP failure each select the fallback array exactly once while the host is still empty. A separate race completes a stale JSON request without AbortController and checks that it consumes no selection draw and creates no DOM node.

Verification passed for all 1,039 tests in 67 files, the downstream builds, the real two-worker Chrome fixture and the packed host consumer.

## Shared load admission and local continuation

`Engine.prepareLoad` now admits a load, resolves its ID and source, and records the load generation and cancellation signal before canvas lookup or transfer. `Engine.continueLoad` consumes the request's already-selected options locally and rechecks the generation after every async boundary. An undefined selected value remains a valid request for default options rather than being mistaken for supersession.

`ILoadRequest` publishes the stable ID, monotonically assigned generation, cancellation signal and selected options for future host and worker routing. `Engine.load` keeps the existing public signature and delegates to the same prepare/continue pair. The local continuation retains anonymous element ID reuse and the previous canvas owner rollback on startup failure.

`LoadOrdering.ts` now covers an indexed/selected remote array, malformed-JSON fallback array, an empty remote array as default options, and two concurrent same-ID loads. The stale request performs no second selection or canvas transfer; the surviving request remains the only engine item.

Checkpoint verification: 67 Vitest files and 1,043 tests passed, the engine build passed, and 455 downstream build tasks passed.

## Minimal managed Basic transport

The core options now include `worker?: boolean`. `createSceneHost` at `@tsparticles/engine/host` admits `Engine.prepareLoad` requests, routes `worker:true` to a profile, transfers the HTML canvas, and exposes `pause`, `play`, `updateMetrics` and `destroy` through `WorkerSceneHandle`. `worker:false` and absent profiles continue through `Engine.continueLoad` locally.

`@tsparticles/engine/worker` provides `installWorkerRuntime`, and `@tsparticles/basic/worker-profile` exports the Basic profile plus a configurable URL factory. The Basic worker entry registers `loadBasic` inside the dedicated runtime.

The Chrome/158.0.8127.108 fixture now passes with the real managed Basic worker and host metrics. Page and worker Retina-off traces match backing and visible pixels; the Retina-on worker matches the page baseline. The host metrics fixture observes two scenes, coalesces writes and retains only the survivor after teardown.

Preflight and contract registry coverage is included in `WorkerRendering.ts`. Verification passed for 67 Vitest files and 1,058 tests, including call/watch transport, local fallback and worker transport cases. Engine and Basic builds pass, and the packed host consumer passes ESM, CommonJS, SSR and TypeScript checks.

The missing-provider fallback now passes `allowCanvasTransfer=false` through `ILoadRequest` to `CanvasManager.loadCanvas`. A local HTML scene uses the original canvas directly and does not call `transferControlToOffscreen`. Required provider declarations, competing registrations and preflight errors are covered by WorkerRendering tests.

The host contract registry now exposes cancellable call and latest-value watch primitives. Calls use operation-qualified IDs and watch subscriptions return a current snapshot with idempotent close/dispose behavior.

The managed host now forwards `host-call` and `host-watch` messages to the scene registry, routes results and updates back to the worker, and closes all host subscriptions on destroy or attach failure. The worker runtime provides a `WorkerHostClient` to plugin registration and resolves watch initial state on the host reply.

Host calls now carry AbortSignal cancellation, pending call/watch entries have bounded teardown, and close/destroy drains host subscriptions and aborts outstanding calls.

When the managed bridge closes, pending host calls receive `Host bridge closed` immediately and watch subscriptions drain without late updates.

D1 external-provider isolation is covered in `WorkerRendering.ts`: a provider present in one scene registry admits worker attach, while a separate registry missing the same contract falls back locally with zero canvas transfer. The two scenes use independent engines/registries and do not share workers or ownership.

The page host now forwards `visibilitychange` into the managed worker command queue and removes the listener on destroy or failed attach. Worker runtime state applies `pageHidden` and preserves the existing pause-on-blur policy.

F1 normalized input starts in the managed host: `WorkerPointerRecord` carries kind, sequence, layout revision, pointer identity and optional coordinates. Worker runtime rejects stale layout/sequence records and tracks move/down/up/leave state without porting application click modes.

F2 canvas/window normalization uses the canvas client rect and display DPR for the canonical (7,11)→(14,22) at DPR 2. Invalid finite-coordinate and pixel-ratio inputs reject with RangeError before worker state mutation.

F3 adds interaction ID, click time and tap duration fields to normalized pointer records. Worker state tracks down/up leave cleanup and rejects stale interaction cleanup by layout revision/sequence.

F5 adds normalized wheel records and a pure `normalizeWheelZoom` helper for ctrl/meta, canvas containment, 0.95/1.05 direction, display DPR center and zoom clamping. Native preventDefault and touch-pinch replay remain separate browser evidence.

G1 defines cloneable audio cue/state types and cancels a locked queued cue through the host call/watch registry. Real Web Audio activation remains page-owned and Basic providers remain opt-in.

G1 export now exposes `WorkerSceneHandle.export(type, options)`; worker runtime runs `container.export`, returns a cloneable Blob and rejects unsupported formats through the same ack/error boundary. Transfer failure cleanup remains page-owned.

H1 packed consumer checks now cover `@tsparticles/engine/host` and `@tsparticles/engine/worker` in ESM/CommonJS/SSR and TypeScript callers. Basic package export maps require both `./worker-profile` and `./worker`.

D-BR capability evidence is collected before visible canvas transfer: Worker, dynamic module import, MessageChannel, OffscreenCanvas, transferControlToOffscreen, worker 2D context and rAF are reported together.

The packed worker-only TypeScript caller compiles with `ES2022,WebWorker` and imports `WorkerHostClient`/`WorkerRuntimeProfile` from `@tsparticles/engine/worker` without DOM declarations.

F4 adds an immutable click-hit subscription primitive: each subscription has an ID, idempotent close and bounded `query(record)` returning cloneable hit summaries. The host answers zero-hit/unsupported queries explicitly; no native Event or live Particle crosses realms.

**Completed handoff state.** Shared load admission, `Engine.continueLoad`, the local fallback and the managed host/Basic transport are implemented. The remaining work is the provider handshake, service calls/watches and the production session protocol. Preserve the existing public `Engine.load` signature, anonymous element reuse and canvas rollback, and keep the §12.2 generation and §12.4 transport/rollback evidence as the guardrails.

## Page-owned canvas measurements

Import `observeCanvasMetrics` from `@tsparticles/engine/host`. Pass the page canvas, its resize policy (`enable` and `delay` in seconds), and a callback bound to that scene. Use `subscription.initialMetrics` in the initial load and call `subscription.disconnect()` before replacing or destroying the scene. The callback receives subsequent snapshots. A disabled subscription still supplies initial metrics.

The helper measures layout in the canvas’s owning window, watches its border box, and rearms a resolution media query after each DPR change. Window resize provides a fallback when a watcher is unavailable. Notifications share a debounce timer and identical measurements produce no delivery. The host owns CSS sizing of the visible placeholder.

The browser fixture loads the built host module, transfers two independently styled canvases to separate Basic workers, and checks their acknowledged backing dimensions. Two consecutive CSS width writes produce one delivery. Chrome’s emulated DPR changes from 1 to 2 along with a one-pixel viewport width change; both canvas CSS sizes stay fixed. After the first subscription and worker are closed, changing both widths delivers only to the survivor. Fake-timer tests separately exercise a resolution-query event without a viewport resize, pending notifications at teardown, initial-only observation, the window fallback and startup rollback. [Host observation trace](evidence/worker-basic/host-observation.json)

Reproduce from the repository root after building Basic. The packed-consumer check unpacks the engine and core npm archives into an isolated consumer, then checks ESM and CommonJS imports without a browser and compiles a TypeScript caller.

```sh
pnpm nx run @tsparticles/basic:build
node .planning/handovers/evidence/tools/check-worker-basic.mjs
node .planning/handovers/evidence/tools/check-packed-host.mjs
```

At `eb929a1a38`, all 1,035 Vitest cases passed, as did the packed consumer and downstream builds. All 30 audit controls passed. The package-level release gate reports 1,286 unwaived findings, up from 1,258 at B2. All 28 additional findings are in the page-only `foundation/engine/src/host.ts` entry. Verify isolation against the emitted worker-entry dependency graph when implementing the worker profile. [Host compiler gate](evidence/worker-basic/host-observation-compiler-gate.json)

The next integration point is the managed attach handshake. Buffer the latest measurement until the worker has accepted the scene, tag subsequent updates with the session and generation, and dispose the subscription on attach failure. The browser fixture currently owns the worker and serializes its requests.

## H4 evidence and performance gate

Checkpoint revision: `5519ec0c4a` (final H4 evidence gate). Branch: `v5-worker`.

### Completed evidence

- Vitest: 67 files and 1,058 tests passed.
- Engine build: 21 Nx tasks passed.
- Basic build: 33 Nx tasks passed.
- Downstream build: 455 tasks passed across the non-CLI/non-website/non-palette project selection.
- Packed consumer: ESM, CommonJS, SSR and worker-only WebWorker TypeScript checks passed.
- Chrome fixture: Chrome `158.0.8127.108` passed with `PUPPETEER_EXECUTABLE_PATH='/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'`.
- Commit/push: commit `4b2b3d0f4d732e1b5eb5b8f6646143c43fc96155` pushed to `origin/v5-worker` for Draft PR #6035.
- Chrome parity: DOM and worker traces matched for Retina-off and Retina-on backing pixels, visible red pixels, particle count, RNG calls and teardown. The two-scene host fixture delivered metrics and retained only the survivor after teardown.
- Deterministic H4 fixture: [check-worker-h4.mjs](evidence/tools/check-worker-h4.mjs) ran identical 5-particle and 500-particle DOM/worker scenes with fixed seeds and 60 animation callbacks. [H4 profile](evidence/worker-h4/h4-profile.json) records startup, frame p50/p95, missed frames, teardown, bitmap size/hash ownership, engine items, worker messages, worker/listener/observer counts and Basic bundle sizes.
- Extended H4 pointer and recycle fixture: 120 sustained pointer events were exercised in DOM and direct-worker runs. DOM 5-particle input p50/p95 was 16.6/17.6 ms and 500-particle input p50/p95 was 16.6/18.0 ms; direct-worker 5-particle p50/p95 was 16.5/17.3 ms and 500-particle p50/p95 was 16.4/18.2 ms.
- Page long-task count was zero in both DOM particle-heavy runs. Twenty repeated start/destroy recycle cycles were recorded in each DOM run and in each direct-worker run; DOM heap delta was +472,601 bytes for 5 particles and +712,881 bytes for 500 particles.
- Repeated managed-host evidence: 12 Chrome runs covered cold plus two steady repeats for 5-particle and 500-particle DOM/worker scenes. Managed worker 5-particle startup was 13.4–15.0 ms and 500-particle startup was 23.4–24.2 ms; managed pointer p95 was 17.6–17.9 ms for 5 particles and 17.3–17.5 ms for 500 particles. Each managed scene used 122 host/worker messages and ended with zero engine items.
- H4 local budgets: pointer p95 <=20 ms, 500-particle managed ready-to-present <=25 ms, 500-particle teardown <=6 ms, zero engine items, 24,576-byte bitmap ownership and 120 pointer events with 122 messages per managed scene.
- Teardown: each direct H4 run ended with zero engine items and the worker/offscreen surface owned by the scene until destruction.
- Listeners/observers/workers: the real two-scene Chrome host fixture used 2 workers and 2 initial observer subscriptions; after one scene closed, only the survivor received notifications, and teardown left `[0, 0]` remaining scenes. The direct H4 worker fixture records one worker-scope message listener and zero ResizeObserver instances.
- Messages/bitmap: the direct H4 worker recorded one attach/result reply message, 24,576 backing bytes for the 96 x 64 backing surface, and `ownsCanvas: true` in every worker run. DOM parity uses the same 24,576-byte bitmap for the 5-particle and 500-particle scenes.
- Bundle baseline: the minified Basic bundle is 128,358 raw bytes and 40,380 gzip bytes. The host entry is 27,519 raw bytes and the worker entry is 20,083 raw bytes; the Basic worker profile baseline is 175,960 raw bytes across those three built support entries. SHA-256: `c4c0d28ac468649341282efb22d0eb067925d5b8434f54eba4490a39f52abe16`.

Commands:

```sh
pnpm --filter @tsparticles/tests test
pnpm nx run @tsparticles/engine:build
pnpm nx run @tsparticles/basic:build
PUPPETEER_EXECUTABLE_PATH='/Applications/Google Chrome.app/Contents/MacOS/Google Chrome' node .planning/handovers/evidence/tools/check-worker-basic.mjs
node .planning/handovers/evidence/tools/check-packed-host.mjs
PUPPETEER_EXECUTABLE_PATH='/Applications/Google Chrome.app/Contents/MacOS/Google Chrome' node .planning/handovers/evidence/tools/check-worker-h4.mjs
pnpm nx show projects --json | jq -r '.[]' | grep -vE 'cli|website|palette' | xargs pnpm nx run-many -t build --projects
```

### Open limits

- H4 frame timing is frame-interval evidence, not separate worker update/draw p50/p95 instrumentation.
- Startup/ready-to-present is measured from fixture load/ready replies, not a full network cold-cache product launch.
- Worker heap growth is not yet measured independently from the page; the direct-worker recycle run records engine-item cleanup and 20 successful recycles, not worker heap bytes.

**H4 gate status:** managed-host sustained pointer replay, repeated cold/steady-state runs and local numerical budgets are collected. The gate remains open only for the separate cross-machine/cold-cache release guarantees and worker heap instrumentation listed above.

## Vanilla Basic managed-worker demo

The `demo/vanilla` Basic page now exposes `/basic` for DOM rendering and `/basic?worker=1` for managed Basic rendering. The page creates a `createSceneHost` with a demo-owned worker profile and serves a classic Basic worker entry from `public/javascripts/basic-worker.js`. The worker imports the published Basic bundle, registers `loadBasic`, transfers the visible canvas, handles attach/pause/play/resize/pointer/wheel/visibility/destroy and posts acknowledgements. Unavailable or failed worker setup falls back through the host/local engine path.

Chrome verification used the Google Chrome executable and showed an active colored particle canvas in both routes. The worker route rendered the same 30-particle Big Particles scene through `OffscreenCanvas`; the DOM route remained on the HTML canvas. The demo build passed and the worker/demo scripts passed `node --check`.

## J official bundle worker entries

Slim, Full and All now publish `./worker-profile` and `./worker` subpaths with the same module-worker pattern as Basic. Their worker entries register `loadSlim`, `loadFull` and `loadAll`; their profile factories resolve an application-supplied module-worker URL relative to `document.baseURI`.

Chrome `158.0.8127.108` qualified all four official bundles with a real dedicated worker, a 96 x 64 OffscreenCanvas, five deterministic red circles and teardown. Basic rendered 427 red pixels, Slim 397, Full 316 and All 316. Every run returned five particles, a 96 x 64 surface, zero remaining engine items and worker bitmap ownership. [Bundle profile](evidence/worker-bundles/bundle-profile.json) · [Browser fixture](evidence/tools/check-worker-bundles.mjs)

Bundle raw sizes: Basic 128,358 bytes, Slim 199,063 bytes, Full 247,345 bytes and All 483,881 bytes. Packed consumer checks validate the worker subpath export maps for Basic, Slim, Full and All in addition to engine/host/worker ESM, CommonJS, SSR and TypeScript imports.

## K preset and plugin completion

Chrome `158.0.8127.108` loaded All plus all 22 preset bundles in a fresh dedicated worker. Ambient, bigCircles, bubbles, confetti, confettiCannon, confettiExplosions, confettiFalling, confettiParade, fire, firefly, fireworks, fountain, hyperspace, links, matrix, meteors, snow, party, seaAnemone, squares, stars and triangles each registered their preset, loaded a visible 96 x 64 OffscreenCanvas scene and destroyed cleanly with zero engine items. Particle counts ranged from 4 to 155 by preset. An unknown `worker-unknown-preset` name remained unregistered in every run.

[Preset fixture](evidence/tools/check-worker-presets.mjs) · [Preset profile](evidence/worker-presets/preset-profile.json)

The preset inventory is now complete for package-level loading and registration. Chrome combination evidence also passed infection+interactivity, motion+confetti and polygon+click, each with five particles and zero remaining engine items. Repeated re-registration, alias/camelCase matrices and live reset/feature-action behavior remain separate K plugin-completion work.

## L React wrapper managed-worker surface

The React wrapper now accepts `worker?: boolean` and `workerProfile?: WorkerProfile`. Worker mode renders a real `<canvas>` host and routes through `createSceneHost`; DOM mode preserves the existing `<div>` host and local `Engine.load` path. The `particlesLoaded` callback now accepts `Container | WorkerSceneHandle`, and unmount cleanup destroys either scene type.

React verification passed 11 Vitest tests, including a worker profile/load assertion and canvas-host teardown coverage; the wrapper build passed. Remaining wrapper waves and framework-specific callback semantics are tracked by the section-L inventory.

## L Preact wrapper managed-worker surface

The Preact wrapper now accepts `worker?: boolean` and `workerProfile?: WorkerProfile`, routes managed scenes through `createSceneHost`, accepts `Container | WorkerSceneHandle` in callback/ref types and destroys both scene types on unmount. DOM rendering and local `Engine.load` remain the default.

Preact verification passed 8 Vitest tests, including managed-worker host routing and handle teardown; the Preact build/lint pipeline passed.

## L Vue 3 wrapper managed-worker surface

The Vue 3 wrapper now accepts `worker` and `workerProfile`, renders `<canvas>` for worker mode and `<div>` for DOM mode, and routes worker loads through `createSceneHost`. The particles-loaded event accepts `Container | WorkerSceneHandle`, worker/theme/option/id/url changes reload the scene, and unmount destroys the active Container or handle.

Vue 3 verification passed the lifecycle suite and package build/typecheck.

## L Svelte wrapper managed-worker surface

The Svelte wrapper now accepts `worker` and `workerProfile`, renders a canvas for managed scenes and a div for DOM scenes, and routes worker loads through `createSceneHost`. The particles-loaded event accepts Container or WorkerSceneHandle, reactive worker/profile/id/options/url changes reload the scene, and destroy/unmount releases both scene types.

Svelte verification passed lifecycle tests and the package build/check path.

## L Solid wrapper managed-worker surface

The Solid wrapper now accepts `worker` and `workerProfile`, routes scene loads through `createSceneHost`, returns Container or WorkerSceneHandle from `particlesLoaded`, and destroys both scene types on cleanup. Reactive worker/profile/id/options/url changes preserve the wrapper's destroy/reload lifecycle.

Solid verification passed contract/lifecycle tests and the tsup build/lint/typecheck pipeline.

## L Lit and Web Components managed-worker surface

Lit and the plain Web Components wrapper now accept `worker`/`workerProfile` (plus `data-worker` on Web Components), render or reuse a canvas in worker mode and route loads through `createSceneHost`. The active scene can be a Container or WorkerSceneHandle and disconnect/reload cleanup destroys either type.

Lit tests/build passed. Web Components passed 10 Vitest tests, including worker canvas/scene-host routing and legacy theme/load/cleanup behavior.

## L Angular wrapper managed-worker surface

Angular now exposes `worker` and `workerProfile` inputs, switches between canvas and div scene hosts, emits `Container | WorkerSceneHandle | undefined`, reloads on worker/profile changes and destroys both scene types on lifecycle teardown. SSR remains local/no-load and theme changes stay local for Container scenes.

Angular verification passed 10 Vitest tests and the Angular package build.

## M primary worker documentation

The root, Engine and Basic READMEs now include managed-worker quick starts with `createSceneHost`, `createBasicWorkerProfile`, `installWorkerRuntime` and `loadBasic`. Direct `Engine.load(...)` is documented as the local DOM path; worker mode is opt-in and application-owned worker entries register plugins inside the worker.

## M main website worker guide

The VitePress guide now includes `guide/worker-support.md` and a sidebar entry for Managed Workers. It documents Basic scene hosting, worker-entry registration, worker/Container result handling and capability fallback. The website build completed successfully with 435 Nx tasks.

## M template worker rollout

The scaffold React template now includes `src/particles.worker.ts`, a Slim worker runtime registration and `createSlimWorkerProfile` wiring. `VITE_TSPARTICLES_WORKER=1` selects managed worker rendering; omitted or false keeps local DOM rendering. The scaffold template package build passed.

## Final release verification

Revision: `ecc31725ae` before the dedicated tests-build rerun; all release evidence remains valid through sequential reruns.

Revision: `953cdbdc47`. Branch: `v5-worker`. Draft PR: #6035. GitHub read/edit authentication remains HTTP 401; this handoff does not edit PR title or description.

Final verification on branch `v5-worker`:

- 67 Vitest files and 1058 tests passed.
- Packed engine/host consumer passed ESM, CommonJS, SSR and WebWorker/DOM TypeScript checks.
- Chrome `158.0.8127.108` passed Basic DOM/worker parity and all bundle/preset fixture paths.
- Engine, Basic, official bundle, React/Preact/Vue/Svelte/Solid/Lit/Web Components/Angular wrapper builds and tests passed.
- Affected build/lint set passed 485 tasks.
- Dedicated tests build passed 189 tasks without concurrent coverage-lock contention.
- Downstream build set excluding `@tsparticles/tests` passed 454 tasks; combined coverage is 455 tasks accounting for the sequential tests package.
- The Next.js and Angular demos were corrected to accept `Container | WorkerSceneHandle | undefined` callback values and rebuilt successfully.

Unresolved release limits remain cross-machine cold-cache worker measurements, independent worker heap instrumentation and product acceptance of the proposed numeric ceilings. H4 is evidence-complete for local Chrome and remains separate from D-REL product sign-off.

**D-REL status:** not passed. Technical gates, browser fixtures, packed packages and downstream builds are complete enough for local sign-off, but owner-run hardware evidence and product budget acceptance remain required. GitHub authentication is unavailable for PR metadata updates.

## M MCP tooling worker guidance

The MCP options and bundle guides now expose the root `worker` option, Basic/Slim/Full/All worker subpaths and local fallback rules. MCP test/build passed.

## J Confetti worker profile

The Confetti package now publishes `./worker-profile` and `./worker`. The worker entry initializes Confetti plugin registration inside a fresh worker engine; the profile factory supplies an application-owned module-worker URL. Packed consumer checks include the Confetti export maps.

## J Fireworks worker profile

The Fireworks package now publishes `./worker-profile` and `./worker`. The worker entry initializes Fireworks emitters, effects and plugin registration in a fresh worker engine; audio and gesture unlock remain page-owned. Packed consumer checks include both export maps.

## J Particles and Ribbons worker profiles

The Particles and Ribbons packages now publish `./worker-profile` and `./worker`. Their worker entries initialize links/collision/interactivity or emitter/ribbon/motion registrations in a fresh worker engine. Canvas identity and repeated-call caches remain page-owned until a managed factory session protocol is implemented.

## Live canvas metrics (B2)

After a direct scene has started, send a complete measurement whenever its logical dimensions or display DPR change. Callers may await completion before processing dependent input.

```ts
await container.canvas.updateMetrics({ width: 120, height: 64, pixelRatio: 1.5 });
```

The direct path snapshots and validates each measurement, then runs the same resize lifecycle as a DOM resize notification. Identical effective geometry skips density, plugin hooks and refresh. With Retina disabled the display scale is retained for a later reset. Disabling resize suppresses live updates.

A layout-only change scales existing particles on the next simulation tick. Multiple changes before that tick compose. With a change of effective DPR the engine refreshes the scene to rebuild particle motion, the spatial grid and plugin caches in backing pixels. This regenerates particle state. The original surface and the scene’s playback state survive the refresh.

The browser fixture sends a DPR-only update from 2 to 1.5, repeats it, hides the canvas by setting width to zero, then restores it to 120 logical pixels. Both Retina modes retain the surface, five particles and the paused state. After resuming, the fixture verifies red particles in a screenshot of the restored page canvas. The DOM and direct unit cases exercise density, resize hooks and identical snapshots. The burst fixture checks position, initial position and the particle resize opt-out. [Worker trace](evidence/worker-basic/live-metrics.json)

At `0b0cca6d92`, all 1,031 Vitest cases passed. The downstream build passed for 237 selected projects and 218 dependency tasks. All 30 audit controls passed. The static release gate still reports 1,258 unwaived findings in the profile graph (B1 recorded 1,259). [B2 compiler gate](evidence/worker-basic/live-metrics-compiler-gate.json)

The page measurement helper above now feeds this API in the browser fixture. A DOM resize notification already samples current display DPR. Detecting DPR changes independently of a resize event belongs to the page watcher. Run the existing browser fixture and the `ContainerLifecycle.ts` and `ResizeLifecycle.ts` tests when changing that boundary.

## Initial host metrics (B1)

Pass `canvasMetrics` beside `element` when loading a transferred OffscreenCanvas. Measure the element on the page before sending the surface to its worker.

```ts
await engine.load({
  element: canvas,
  canvasMetrics: { width: 96, height: 64, pixelRatio: 2 },
  options,
});
```

The engine snapshots the measurements before its first await. Width and height are finite nonnegative logical pixels. The display scale must be finite and positive. The engine rounds backing dimensions down to whole pixels after applying the effective scale, and reuses the snapshot on refresh or reset. Invalid measurements reject before superseding a same-ID load. A DOM canvas uses its own layout.

The browser fixture below also runs two host-measured worker cases. At display DPR 2, both Retina settings matched their corresponding DOM controls for bitmap hash, screenshot hash, particle count and startup RNG calls. Two refreshes retained the original surface and dimensions in each case. The unit regressions cover fractional DPR, caller mutation, invalid loads and resetting Retina off and back on. [Browser trace](evidence/worker-basic/initial-metrics.json)

At `497fe1aa9a`, the full test suite passed 1,026 tests across 66 files. The worker-only compiler audit passed all 30 baseline controls and reported 1,259 unwaived findings in the profile graph, down from 1,263. [B1 compiler gate](evidence/worker-basic/initial-metrics-compiler-gate.json)

## Standalone Basic startup

On the worker branch at `ae406cfbea`, the Retina-off control passed and the default worker failed inside `engine.load` with `devicePixelRatio is not defined`. The first engine change uses scale one for a standalone bitmap and only subscribes to global resize when a DOM canvas provides layout. The DOM path still measures layout and uses display DPR.

Reproduce from the repository root with Node, pnpm and Chrome available to Puppeteer. Set `PUPPETEER_EXECUTABLE_PATH` when using a system Chrome installation.

```sh
pnpm nx run @tsparticles/basic:build --skipNxCache
node .planning/handovers/evidence/tools/check-worker-basic.mjs
pnpm --filter @tsparticles/tests exec vitest run src/tests/WorkerRendering.ts src/tests/ResizeLifecycle.ts src/tests/LoadOrdering.ts
```

For the historic failure, build Basic from `ae406cfbea` in a separate checkout and run the same fixture with `BASIC_BUNDLE=/absolute/path/to/old/bundle.min.js` and `--baseline`. Both runs serve the built Basic browser bundle locally and start a dedicated module worker. The fixture transfers a visible canvas once, waits three animation callbacks, pauses, inspects the bitmap and page screenshot, then requests destruction. A seeded scene compares startup RNG calls and lifecycle events. The page viewport is 96 × 64 CSS pixels at display DPR 2.

| Case                   | Baseline                                  | First engine change |
| ---------------------- | ----------------------------------------- | ------------------- |
| DOM, Retina off        | 96 × 64                                   | 96 × 64             |
| Worker, Retina off     | Matches DOM control                       | Matches DOM control |
| Worker, default Retina | Fails during load, zero containers remain | Matches DOM control |
| DOM, default Retina    | 192 × 128                                 | 192 × 128           |

The matching controls drew five particles, produced 323 red bitmap pixels and 1,173 red screenshot pixels, consumed 25 startup RNG draws, and left zero containers after destruction. The worker and page controls also matched on SHA-256 of the full RGBA bitmap and the page screenshot. The fixture recomputes both comparisons within each browser run. The receipts include the bundle SHA-256 and Chrome version. [Baseline trace](evidence/worker-basic/baseline.json) · [Changed engine trace](evidence/worker-basic/standalone.json)

The candidate compiler gate at `67a17a3a52` exited 1 after all 30 baseline controls passed. It still reports 1,263 unwaived in-graph findings. The standalone runtime test is green, while the combined engine source still reads the DOM display DPR in Retina’s HTML branch (TS7017 in the WebWorker-only compile). B1 subsequently moved display scale lookup to CanvasManager. The full Vitest suite passed 1,024 tests across 66 files. Downstream builds passed, including the Electron and Angular demos on a separate retry outside the sandbox. [Candidate compiler gate](evidence/worker-basic/compiler-gate.json)

Managed routing, live resize, transport, third-party providers and package qualification remain open. See the [implementation checkpoint](WORKER-SUPPORT-PLAN.md#how-to-use-this-handoff).

## Historical static verification

Audited `79acabd0a3` at review checkout `0d5cda28ff`. The original run covered static tooling and synthetic unit controls.

## 1. Compiler gate

Executed from repository root:

```sh
node scripts/audit-worker.mjs 79acabd0a3 --details=.planning/handovers/evidence/worker-audit/diagnostics.json
node scripts/audit-worker.mjs 79acabd0a3 --check --gate --details=.planning/handovers/evidence/worker-audit/diagnostics.json
```

[Generation](evidence/worker-audit/generate.json) exited 0. [Gate](evidence/worker-audit/gate.json) exited 1: **1,263 in graph, 0 confirmed, 1 proposed, 1,263 unwaived, 0 stale, 105 outside**. Proposed is included in unwaived. All 30 [controls](../../scripts/worker-audit-golden.mjs) passed. Keep the 23 source controls pinned so future fixes can turn green.

The baseline has no shipped worker-profile export. The [graph](../../scripts/worker-entry-graph.mjs) projects official registrations from Basic/Slim/Full/All eager loaders and published manifests, including runtime support dependencies: 139 of 360 roots. [Diagnostics](evidence/worker-audit/diagnostics.json) retain raw findings, per-profile membership, direct consumers and loader call sites. Count every TS diagnostic and DOM-pass site, including suppressed display spellings. [Waivers](../../scripts/worker-audit-waivers.json) bind individual locations; [confirmation](../../scripts/worker-waiver-gate.mjs) requires matching revision, finding ID and passing executed owner receipt. Historical H/P table cells are names/sites; previous P had no column.

<!-- worker-audit:start -->

<!-- prettier-ignore -->
| Worker TS | Previous mixed H | Previous P | Current H | Current P | Runtime package directories |
| --- | --- | --- | --- | --- | --- |
| 0 | 0/0 | — | 0/0 | 0/0 | bundles/all, bundles/basic, bundles/full, bundles/slim, effects/bubble, effects/filter, effects/particles, effects/shadow, effects/trail, interactions/external/attract, interactions/external/cannon, interactions/external/connect, interactions/external/drag, interactions/external/grab, interactions/external/parallax, interactions/external/pause, interactions/external/pop, interactions/external/push, interactions/external/remove, interactions/external/slow, interactions/external/trail, interactions/light, interactions/particles/attract, interactions/particles/collisions, interactions/particles/links, interactions/particles/repulse, palettes/atmosphere/coloredSmokeAmber, palettes/atmosphere/coloredSmokeBlue, palettes/atmosphere/coloredSmokeGreen, palettes/atmosphere/coloredSmokeMagenta, palettes/atmosphere/coloredSmokeOrange, palettes/atmosphere/coloredSmokePurple, palettes/atmosphere/coloredSmokeRainbow, palettes/atmosphere/coloredSmokeRed, palettes/atmosphere/coloredSmokeTeal, palettes/atmosphere/dustHaze, palettes/atmosphere/fogMorning, palettes/atmosphere/volcanicAsh, palettes/atmospheric/heatDuality, palettes/atmospheric/heatHaze, palettes/atmospheric/lightning, palettes/atmospheric/shockwave, palettes/atmospheric/smokeCold, palettes/atmospheric/smokeWarm, palettes/atmospheric/sunriseGold, palettes/atmospheric/sunsetBinary, palettes/atmospheric/thermalMap, palettes/atmospheric/thunderstorm, palettes/confetti/default, palettes/confetti/gold, palettes/confetti/monochromeBlue, palettes/confetti/monochromeGreen, palettes/confetti/monochromePink, palettes/confetti/monochromePurple, palettes/confetti/monochromeRed, palettes/confetti/neon, palettes/confetti/pastel, palettes/confetti/patriotic, palettes/confetti/rainbow, palettes/confetti/winter, palettes/earth/caustics, palettes/earth/desertSand, palettes/earth/mudAndDirt, palettes/earth/oilSlick, palettes/earth/rockAndGravel, palettes/earth/rustAndCorrosion, palettes/earth/skinAndOrganic, palettes/fantasy/bioluminescence, palettes/fantasy/bloodAndGore, palettes/fantasy/fairyDust, palettes/fantasy/holyLight, palettes/fantasy/iceMagic, palettes/fantasy/iceTriad, palettes/fantasy/iris, palettes/fantasy/jellyfishGlow, palettes/fantasy/mermaid, palettes/fantasy/poisonAndVenom, palettes/fantasy/unicorn, palettes/fire/candlelight, palettes/fire/default, palettes/fire/embersAndAsh, palettes/fire/fullFireGradient, palettes/fire/lavaLamp, palettes/fire/metalSparks, palettes/fire/moltenMetal, palettes/fire/seed, palettes/fireworks/blue, palettes/fireworks/blueStroke, palettes/fireworks/copper, palettes/fireworks/copperStroke, palettes/fireworks/gold, palettes/fireworks/goldStroke, palettes/fireworks/green, palettes/fireworks/greenStroke, palettes/fireworks/ice, palettes/fireworks/iceStroke, palettes/fireworks/multicolor, palettes/fireworks/multicolorStroke, palettes/fireworks/neon, palettes/fireworks/neonStroke, palettes/fireworks/pastel, palettes/fireworks/pastelStroke, palettes/fireworks/purple, palettes/fireworks/purpleStroke, palettes/fireworks/rainbow, palettes/fireworks/rainbowStroke, palettes/fireworks/red, palettes/fireworks/redStroke, palettes/fireworks/silver, palettes/fireworks/silverStroke, palettes/food/apple-green, palettes/food/apple-red, palettes/food/apple, palettes/food/avocado, palettes/food/bell-peppers, palettes/food/berries, palettes/food/cherry, palettes/food/citrus-twist, palettes/food/gingerbread-house, palettes/food/grapes, palettes/food/macaron, palettes/food/melon, palettes/food/pineapple, palettes/food/pizza, palettes/food/sakura, palettes/food/salad, palettes/food/spice-rack, palettes/food/steak, palettes/food/sushi, palettes/food/tropical-fruits, palettes/food/watermelon, palettes/gaming/minecraft, palettes/gaming/pacman, palettes/gaming/superMarioBros, palettes/gaming/tetris, palettes/impact/bulletHit, palettes/impact/explosionDebris, palettes/impact/glassBurst, palettes/impact/meteorImpact, palettes/impact/nuclearGlow, palettes/impact/shockwaveBlast, palettes/impact/splatterDark, palettes/monochromatic/blues, palettes/monochromatic/brown, palettes/monochromatic/cyan, palettes/monochromatic/gold, palettes/monochromatic/greens, palettes/monochromatic/noir, palettes/monochromatic/oranges, palettes/monochromatic/pinks, palettes/monochromatic/purples, palettes/monochromatic/reds, palettes/monochromatic/silver, palettes/monochromatic/teal, palettes/monochromatic/white, palettes/monochromatic/yellows, palettes/nature/autumnLeaves, palettes/nature/cherryBlossom, palettes/nature/dandelionSeeds, palettes/nature/earthyNature, palettes/nature/fireflies, palettes/nature/forestCanopy, palettes/nature/pollenAndSpores, palettes/nature/snowfall, palettes/nature/springBloom, palettes/optics/bokehCold, palettes/optics/bokehGold, palettes/optics/bokehPastel, palettes/optics/holographicShimmer, palettes/optics/laserScatter, palettes/optics/lensFlareDust, palettes/optics/prismSpectrum, palettes/pastel/cool, palettes/pastel/dream, palettes/pastel/mint, palettes/pastel/sunset, palettes/pastel/warm, palettes/space/auroraBorealis, palettes/space/cosmicRadiation, palettes/space/darkMatter, palettes/space/galaxyDust, palettes/space/nebula, palettes/space/portal, palettes/space/pulsar, palettes/space/solarWind, palettes/space/supernova, palettes/spectrum/acidPair, palettes/spectrum/cmySecondaries, palettes/spectrum/dualityBlueYellow, palettes/spectrum/dualityGreenMagenta, palettes/spectrum/dualityRedCyan, palettes/spectrum/fullSpectrum, palettes/spectrum/okabeItoAccessible, palettes/spectrum/prismScatter, palettes/spectrum/rainbow, palettes/spectrum/rgbPrimaries, palettes/tech/crtPhosphor, palettes/tech/glitch, palettes/tech/hologram, palettes/tech/lofiWarm, palettes/tech/matrixRain, palettes/tech/neonCity, palettes/tech/networkNodes, palettes/tech/plasmaArc, palettes/tech/vaporwave, palettes/vibrant/default, palettes/vibrant/electric, palettes/vibrant/neon, palettes/vibrant/retro, palettes/vibrant/tropical, palettes/water/deepOcean, palettes/water/default, palettes/water/foamAndBubbles, palettes/water/fogCoastal, palettes/water/inkInWater, palettes/water/lagoon, palettes/water/rain, palettes/water/risingBubbles, palettes/water/splash, paths/branches, paths/brownian, paths/curlNoise, paths/curves, paths/fractalNoise, paths/grid, paths/levy, paths/perlinNoise, paths/polygon, paths/random, paths/simplexNoise, paths/spiral, paths/zigzag, plugins/absorbers, plugins/blend, plugins/colors/hex, plugins/colors/hsl, plugins/colors/hsv, plugins/colors/hwb, plugins/colors/lab, plugins/colors/lch, plugins/colors/named, plugins/colors/oklab, plugins/colors/oklch, plugins/colors/rgb, plugins/easings/back, plugins/easings/bounce, plugins/easings/circ, plugins/easings/cubic, plugins/easings/elastic, plugins/easings/expo, plugins/easings/gaussian, plugins/easings/linear, plugins/easings/quad, plugins/easings/quart, plugins/easings/quint, plugins/easings/sigmoid, plugins/easings/sine, plugins/easings/smoothstep, plugins/emittersShapes/circle, plugins/emittersShapes/polygon, plugins/emittersShapes/square, plugins/exports/json, plugins/infection, plugins/manualParticles, plugins/move, plugins/poisson, presets/ambient, presets/bigCircles, presets/bubbles, presets/confetti, presets/confettiCannon, presets/confettiExplosions, presets/confettiFalling, presets/confettiParade, presets/fire, presets/firefly, presets/fireworks, presets/fountain, presets/hyperspace, presets/links, presets/matrix, presets/meteors, presets/party, presets/seaAnemone, presets/snow, presets/squares, presets/stars, presets/triangles, shapes/arrow, shapes/circle, shapes/cog, shapes/heart, shapes/infinity, shapes/line, shapes/matrix, shapes/path, shapes/polygon, shapes/ribbon, shapes/rounded-polygon, shapes/rounded-rect, shapes/spiral, shapes/square, shapes/squircle, shapes/star, updaters/colorTransitions, updaters/destroy, updaters/gradient, updaters/life, updaters/opacity, updaters/orbit, updaters/outModes, updaters/paint, updaters/roll, updaters/rotate, updaters/size, updaters/tilt, updaters/twinkle, updaters/wobble, utils/animationUtils, utils/fractalNoise, utils/noiseField, utils/pathUtils, utils/perlinNoise, utils/simplexNoise, utils/smoothValueNoise |
| 4 | 6/16 | — | 3/8 | 3/8 | bundles/confetti |
| 5 | 5/13 | — | 1/5 | 3/6 | bundles/fireworks, bundles/particles |
| 1 | 6/9 | — | 2/2 | 4/7 | bundles/pjs |
| 5 | 9/20 | — | 5/10 | 4/10 | bundles/ribbons |
| 10 | 9/10 | — | 9/10 | 0/0 | foundation/core |
| 83 | 100/253 | — | 44/135 | 36/64 | foundation/engine |
| 2 | 10/21 | — | 6/17 | 2/2 | interactions/external/bounce |
| 3 | 10/16 | — | 6/12 | 2/2 | interactions/external/bubble |
| 2 | 10/15 | — | 6/11 | 2/2 | interactions/external/destroy, interactions/external/repulse |
| 10 | 7/22 | — | 4/14 | 1/2 | interactions/external/particle |
| 3 | 14/17 | — | 10/13 | 4/4 | paths/svg |
| 25 | 13/34 | — | 9/28 | 3/4 | plugins/backgroundMask |
| 5 | 8/11 | — | 3/6 | 4/4 | plugins/canvasMask |
| 6 | 19/41 | — | 5/11 | 8/20 | plugins/emitters |
| 7 | 9/14 | — | 4/9 | 4/4 | plugins/emittersShapes/canvas |
| 4 | 6/8 | — | 3/5 | 2/2 | plugins/emittersShapes/path |
| 2 | 2/2 | — | 2/2 | 0/0 | plugins/exports/image |
| 9 | 19/37 | — | 7/14 | 6/11 | plugins/exports/video |
| 39 | 50/119 | — | 27/75 | 15/22 | plugins/interactivity |
| 2 | 8/11 | — | 2/3 | 3/4 | plugins/motion |
| 10 | 21/30 | — | 13/19 | 6/8 | plugins/polygonMask |
| 2 | 3/3 | — | 3/3 | 0/0 | plugins/responsive |
| 21 | 72/156 | — | 31/62 | 24/45 | plugins/sounds |
| 4 | 7/12 | — | 3/6 | 2/4 | plugins/themes |
| 3 | 5/7 | — | 3/4 | 1/1 | plugins/trail |
| 13 | 26/63 | — | 12/33 | 10/16 | plugins/zoom |
| 4 | 3/5 | — | 2/4 | 1/1 | shapes/cards |
| 4 | 5/8 | — | 2/4 | 1/2 | shapes/emoji |
| 6 | 1/6 | — | 1/6 | 0/0 | shapes/gif |
| 4 | 4/10 | — | 3/6 | 0/0 | shapes/image |
| 0 | 1/1 | — | 0/0 | 1/1 | shapes/text |
| 5 | 12/26 | — | 6/9 | 1/3 | utils/canvasUtils |
| 1 | 4/13 | — | 1/1 | 0/0 | utils/configs |

<!-- worker-audit:end -->

## 2. Closing states

Written: D-REL gates all §11; Basic orders work. D-MT-PJS preserves live legacy APIs locally; removal is the exit. D-FB fallback has independent local-route evidence. Disposal, stale-generation, transfer ownership and rollback oracles remain in §§5, 8, 12.3 and BRIDGE.

## 3. SVG decode

All browser fixtures await owner runs. [Result schema](evidence/worker-audit/owner-result.schema.json) · [Expected filenames](evidence/worker-audit/owner-slots.json). Replace `<RUN>` with a unique URL-safe build/hardware/run key. For SVG-1, pass the matching diagnostics file via `--audit` and repeat `--finding-id` for each exact `waiverFindings[].id` the assertions prove. The runner copies the audit commit. Omit IDs for a capability-only run. Record every case under results. Validate with `node scripts/worker-owner-result.mjs FILE`. [Validator](../../scripts/worker-owner-result.mjs) exercised with synthetic data only. [SVG runner](evidence/tools/run-worker-svg.py) receipt flow exercised with simulated processes for all three launch paths. [Routing fixtures](evidence/tools/worker-routing-fixtures.mjs) await owner execution.

## 4. Realm selection

D-R1/D-FB are specified in §10-I and §§12.1–3. Fallback needs a local HTML 2D adapter: baseline CanvasManager.ts:33–38 transfers the HTML canvas itself. Test all five source forms and each pre-transfer trigger. Runtime implementation unverified.

## 5. Topology

D-T1 selects per canvas. Shared placement, comparison and restoration ceiling are deferred. D-DEV gates only the mid-range laptop. On ceiling failure reduce footprint and re-measure or reopen D-T1. No benchmark executed.

## 6. Consolidation

Manifest audit: 33 direct interactivity consumers, 20 emitters consumers. Attract/grab/light/infection call ensureInteractivityPluginLoaded before adding interactors (index.ts:17/16/17/18); none depends directly on emitters. Emitters depends on interactivity; reverse edge absent. Circle/hex depend only on core. [Service mappings](../../scripts/worker-service-map.json) and manifest closure produce R; call-site lines distinguish local helpers and parallel siblings. Executed `node --test --test-reporter=tap scripts/worker-audit-checks.test.mjs`, exit 0. [TAP](evidence/worker-audit/checks.tap)

## Open questions

- Confirm active proposed ceilings: 32 MiB/scene, attach p95 250 ms, input p95 50 ms, quiet-frame p95 25 ms at 60 fps. The 2 s restoration proposal is inactive.
- A1: confirm direct page Engine.load ignores worker and returns local on success.
- A2: confirm incompatible inputs route locally, with mode/reason on result and event, silent by default.
- A3: confirm §11 release scope includes templates, demos and websites.
- Confirm the individual proposed D-MT-PJS waiver and BRIDGE §6 motion waiver after owner fixtures pass. The pjs placement decision stands.
