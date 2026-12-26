# Change Log

All notable changes to this project will be documented in this file.
See [Conventional Commits](https://conventionalcommits.org) for commit guidelines.

## Unreleased — v5

### Breaking changes

- Move the managed scene host and worker runtime out of `@tsparticles/engine` into the opt-in `@tsparticles/worker` package. Import host APIs from `@tsparticles/worker/host` and runtime APIs from `@tsparticles/worker/worker`.
- Reject zero, negative and nonfinite `zLayers` with `RangeError` before allocating render layers; positive fractional depth ranges remain supported.

- Reject nonfinite or nonpositive `SpatialHashGrid` cell sizes with `RangeError`, including deferred size assignments.
- Make `IColorManager` resolve canonical OKLCH; color plugins register their native managers on the owning engine. Ordinary CSS/Canvas output now serializes `oklch(...)` directly.
- Add input-only `p3` metadata for RGB channel objects and reject ambiguous `hdr`-tagged source channels; HDR options continue to control output rendering.
- Replace the RGB-returning `colorMix()` helper with `colorMixOklch()` for rectangular-OKLab mixing. Convert RGB inputs with `rgbToOklch()` before mixing.
- Remove deprecated `getStyleFromRgb()` and `getStyleFromHsl()` output helpers. Convert inputs to OKLCH and use `getStyleFromOklch()` for destination-aware formatting.
- Skip default no-op interactor resets and external clears in the particle loop. Custom subclasses that implement these hooks add `override` when using TypeScript's `noImplicitOverride`.
- Preserve the source color space when sampled canvas pixels become emitter or canvas-mask particle colors; avoid applying pixel alpha twice when both mask overrides are enabled.
- Replace the exported engine singleton with `createEngine()`. Applications own engine instances; supported wrappers receive an engine through their props, provider or service.
- Replace implicit convenience instances with `createConfetti(engine)`, `createFireworks(engine)`, `createParticles(engine)` and `createRibbons(engine)`. `initPjs(engine)` returns compatibility APIs; `loadConfigs(engine)` registers the config catalog explicitly.
- Remove deprecated Confetti `particleCount`/`origin` and Ribbons `particleCount`/`position`/`origin` options. Use `count`, Confetti's percent-based `position`, and Ribbons' percent-based `positionX`.
- Standard browser module conditions resolve to pure ESM. Classic scripts expose factories and loaders through the `tsParticles` namespace. Concurrent ownership of the same canvas is rejected, including across independently loaded bundles.

- Retire Vue 2, Nuxt 2 and Nuxt 3 wrappers, demos and template variants. Upgrade applications to Vue 3 or Nuxt 4 before using v5. The installer and app generator no longer recommend these retired integrations.

### Features

- Add host preflight support for managed worker profiles; a failed or unavailable profile stays local before canvas transfer.

- Add a root `worker` option and the first managed scene host/worker transport for Basic bundles. `@tsparticles/worker/host` exposes scene handles and metrics, while `@tsparticles/worker/worker` and `@tsparticles/basic/worker-profile` provide the module-worker runtime entry.

- Add a managed-worker toggle to the vanilla Basic demo, with separate DOM and worker routes and a worker entry served by the demo.

- Publish managed `worker-profile` and `worker` subpaths for the Basic, Slim, Full and All official bundles.

- Add managed-worker opt-in to the React scaffold template through `VITE_TSPARTICLES_WORKER=1` and a packaged worker entry.

- Add Chrome preset-worker evidence for all 22 official preset packages in a fresh All-runtime engine.

- Extend worker preset evidence with infection/interactivity, motion/confetti and polygon/click plugin combinations.

- Add `worker` and `workerProfile` props to the React wrapper, with managed-worker canvas routing and WorkerSceneHandle callback typing.

- Add `worker` and `workerProfile` props to the Preact wrapper, with managed-worker canvas routing and WorkerSceneHandle callback/ref typing.

- Add `worker` and `workerProfile` props to the Vue 3 wrapper, with canvas/host routing and WorkerSceneHandle loaded-event typing.

- Add `worker` and `workerProfile` props to the Svelte wrapper, with canvas/host routing and WorkerSceneHandle event typing.

- Add `worker` and `workerProfile` props to the Solid wrapper, with scene-host routing and WorkerSceneHandle callback typing.

- Add `worker` and `workerProfile` support to Lit and plain Web Components wrappers, with canvas host routing and WorkerSceneHandle event typing.

- Update Next.js and Angular demo callbacks for `Container | WorkerSceneHandle | undefined` wrapper results.

- Update MCP options and bundle guides with managed-worker route and fallback guidance.

- Add `worker-profile` and `worker` subpaths to the Confetti package.

- Add `worker-profile` and `worker` subpaths to the Fireworks package.

- Add `worker-profile` and `worker` subpaths to the Particles and Ribbons packages.

- Add `worker` and `workerProfile` inputs to the Angular wrapper, with scene-host canvas routing and WorkerSceneHandle event typing.

- Add `observeCanvasMetrics` to `@tsparticles/worker/host` for page-side canvas layout and display scale observation, with debounced delivery and explicit teardown.

- Update a running OffscreenCanvas scene with `container.canvas.updateMetrics({ width, height, pixelRatio })`. Layout changes compose between frames. Effective DPR changes rebuild scale-dependent state and preserve playback.

- Accept initial `canvasMetrics` (logical width, height and display pixel ratio) in `engine.load` for direct OffscreenCanvas rendering. The same measurements apply across refreshes and Retina option resets.

- Add lifetime color transitions for fill and stroke, with OKLCH interpolation, alpha and a shared rendering path for SDR and HDR.

### Bug fixes

- Start Basic on a standalone `OffscreenCanvas` with default Retina settings. Direct surfaces use their supplied bitmap dimensions and a pixel ratio of one, including on high-DPI pages.

- Isolate nested particle drawing and restore transforms/alpha on draw failures; release destroyed rendering contexts and ignore retired canvas observers/HDR callbacks.
- Allow interactivity startup and teardown in workers without `document` or `HTMLElement`; keep DOM canvas transfer and export surfaces unchanged.
- Reuse the fixed numeric draw-layer sequence instead of enumerating enum names on every clear, preserving live hook lookup and callback order.

- Preserve finite particle coordinates when a zero-size DOM canvas becomes visible, while scaling previously nonzero axes proportionally.

- Freeze draw-pass membership and ID order so callback removals, pooled reuse and bucket migrations cannot skip or duplicate particles; defer additions to the next draw and isolate nested draw buffers.

- Guard invalid particle allocation counts and bound removal work when listeners refill the collection.

- Keep destruction idempotent through clear and rejected initialization, and release collision-immune particles correctly on explicit removal.
- Unlink spatial entries before pooled reuse and invalidate queries of retired collections, preserving live cell traversal without returning removed or destroyed entries.
- Preserve phase traversal and deferred identities when hooks remove, clear or recycle particles; reserve IDs before reentrant initialization and recheck admission limits before insertion.
- Maintain immediate ID order with ordered bucket insertion instead of repeatedly sorting populated buckets on depth changes.
- Bound sparse spatial queries with live predicates by occupied cells while preserving callback mutation and result order; avoid a second cell lookup during insertion.
- Reuse the manager's deferred-removal buffer, isolate reentrant updates and release particle references on exceptional exits.
- Preserve valid spatial cell sizes when no interactor declares a positive finite distance or Retina scaling overflows.
- Correct circle/rectangle intersection checks for distant shapes, corners and translated rectangles while preserving inclusive circle/rectangle tangency.
- Restore unused fill paint exactly around stroke-only links and bypass repeated HDR cache misses while periodically checking for reuse.

- Avoid redundant canvas color and width assignments when only link opacity changes, preserving stroke order and composition.

- Reuse repeated canonical color output without allocating cache keys while respecting color mutations, opacity and output settings.

- Use the owning engine RNG when absorbers choose positions or recycle particles.

- Bound link color-style caches during animations and reuse unchanged link styles without rebuilding cache keys.
- Resolve application-owned engine modules in the Ember and Riot demos.

- Serialize OKLCH hue as a CSS-compatible number so browser canvas rendering accepts mapped colors.

- Preserve optional alpha when ranged RGB channel objects are resolved to canonical OKLCH.
- Honor P3/sRGB source metadata on wrapped `value.rgb` color objects before resolving them to canonical OKLCH.
- Resolve string-valued color options directly to OKLCH so paint, effect and updater consumers receive their configured colors.
- Remove floating-point conversion noise from legacy sRGB compatibility output when channels land on exact integer values.
- Resolve the cannon aim color to canonical OKLCH before drawing and format the bubble highlight through the active canvas gamut.
- Retain the previous container when replacement initialization fails and cancel superseded configuration fetches.

# [4.6.0](https://github.com/tsparticles/tsparticles/compare/v4.5.4...v4.6.0) (2026-11-13)

### Bug Fixes

- fixed movement decay with fps limiter ([817251d](https://github.com/tsparticles/tsparticles/commit/817251d3482a9929414ba514da280d25ffd089d3))
- fixes after AI reviews ([4187f3e](https://github.com/tsparticles/tsparticles/commit/4187f3e83a562b26df662899d17a4497222c3afd))
- fixes after AI reviews ([049bf70](https://github.com/tsparticles/tsparticles/commit/049bf70d67701b14010f324d2726ff426fced0c8))
- fixes after AI reviews ([08f1b2d](https://github.com/tsparticles/tsparticles/commit/08f1b2d13b5f349f3d0749c60e53c6c329416331))
- fixes after AI reviews ([5a324dc](https://github.com/tsparticles/tsparticles/commit/5a324dcc527f67bd7876ab6168dbf421384fef2c))
- fixes after AI reviews ([ccf3f98](https://github.com/tsparticles/tsparticles/commit/ccf3f9843ddc3caf93d99d79aa954b704f92b2de))
- fixes after AI reviews ([5ea587f](https://github.com/tsparticles/tsparticles/commit/5ea587f8134782c7a5b31f7e741d696765e1c4dc))

## [Unreleased]

### Bug Fixes

- isolate the canvas when a React, Solid, Preact, Vue 2, Vue 3, Lit, Angular, Svelte or Qwik component changes id during a pending load
- share engine initialization with calls made from plugin loaders
- reject late plugin registration and protect engine and container plugin lists from direct mutation
- report engine load failures and callback failures separately in React and Solid wrappers
- resolve feature scaffolding templates from the installed ESM CLI package
- make generated feature packages build with isolated dependencies and type-only imports
- preserve source manifests when the build CLI runs `distfiles --ci`
- handle failed and superseded particle loads in Lit and Preact
- handle load and consumer callback failures in Vue 2 and Qwik and dispose of obsolete containers
- emit valid CommonJS for NodeNext builds of packages declared as ESM
- reuse the consumer's engine in the Qwik wrapper
- bound large spatial queries on sparse particle grids and reject unsafe cell bounds
- count particle groups without allocating temporary arrays during density and limit checks
- avoid square roots for interaction range checks that only need squared distances
- import the particles module in Angular components generated by MCP

## [4.5.4](https://github.com/tsparticles/tsparticles/compare/v4.5.3...v4.5.4) (2026-11-11)

### Bug Fixes

- fixes after AI reviews ([7574993](https://github.com/tsparticles/tsparticles/commit/757499307b930fef9c0cdee36968b8a9803a2be1))
- fixes after AI reviews ([124327a](https://github.com/tsparticles/tsparticles/commit/124327a22ece0617577eb4b37362fcf7ae1b27cc))
- fixes after AI reviews ([0af13da](https://github.com/tsparticles/tsparticles/commit/0af13da768cc11fa35392b4ea29e9db52287921e))
- fixes after AI reviews ([529bf85](https://github.com/tsparticles/tsparticles/commit/529bf857557b9e267ea80d4b79bedfc0b0ca3082))
- fixes after AI reviews ([bc16c9f](https://github.com/tsparticles/tsparticles/commit/bc16c9f6f819da274c563d3d19fe2f5c00e128f4))
- fixes after AI reviews ([7f6c676](https://github.com/tsparticles/tsparticles/commit/7f6c676d662c3b24516db389780eeb3f221e2d20))
- fixes after AI reviews ([3e8ce93](https://github.com/tsparticles/tsparticles/commit/3e8ce9355ad7dd3d8c0c4b6dd475ee1e0a433d58))
- fixes after AI reviews ([9f714e7](https://github.com/tsparticles/tsparticles/commit/9f714e7003f97b6435cb75f3a8053e29f7ed4490))
- fixes after AI reviews ([44abaab](https://github.com/tsparticles/tsparticles/commit/44abaab1757f9e3f40f4133ce3519bf7f2d4780e))
- fixes after AI reviews ([8c51de2](https://github.com/tsparticles/tsparticles/commit/8c51de2407e50bec2fe2be9d47a99a95b575ff09))
- fixes after AI reviews ([1d8a3e4](https://github.com/tsparticles/tsparticles/commit/1d8a3e4a30995fa85fcdcc873ee6b36470cf48db))
- fixes after AI reviews ([4acd935](https://github.com/tsparticles/tsparticles/commit/4acd935dec59bcca5d170166748bae87832d259e))
- fixes after AI reviews ([ce9030a](https://github.com/tsparticles/tsparticles/commit/ce9030a0e43c3935d1082be1f651b64323cc5df7))
- fixes after AI reviews ([53c7b6c](https://github.com/tsparticles/tsparticles/commit/53c7b6c09931b33793dd017bb4c7a181a974c1ce))
- fixes after AI reviews ([d3f3d36](https://github.com/tsparticles/tsparticles/commit/d3f3d362853f347e1d005a1fa55730ad75ee3198))
- fixes after AI reviews ([d841821](https://github.com/tsparticles/tsparticles/commit/d8418219dcb0344439ae49175133f87650fd69dd))
- fixes after AI reviews ([e77f9c0](https://github.com/tsparticles/tsparticles/commit/e77f9c0afa581fed40a54341e0432ff1a271ab27))
- fixes after AI reviews ([3243262](https://github.com/tsparticles/tsparticles/commit/324326252cc08757ef1a7282add59f0c5da5cd9d))
- fixes after AI reviews ([c6c50b6](https://github.com/tsparticles/tsparticles/commit/c6c50b667500610c20fdbad40ce8dbd3d6eb5d1b))
- fixes after AI reviews ([16e1fc7](https://github.com/tsparticles/tsparticles/commit/16e1fc753b62ab7822ac7379f34d46469b26ca91))
- fixes after AI reviews ([4f142a5](https://github.com/tsparticles/tsparticles/commit/4f142a5da70d4047d9acc723f2481680826d3c68))
- fixes after AI reviews ([d4a7e76](https://github.com/tsparticles/tsparticles/commit/d4a7e76a6d02ddecf5149e501d2f81309724974c))
- fixes after AI reviews ([f1ed1dd](https://github.com/tsparticles/tsparticles/commit/f1ed1dd1f86a2d053c8fa4b4fcc1b97d7b73bed6))
- fixes after AI reviews ([bd1c38a](https://github.com/tsparticles/tsparticles/commit/bd1c38a42a4e26823b9abec9f25863df32817ecc))
- fixes after AI reviews ([3675618](https://github.com/tsparticles/tsparticles/commit/36756186676aded2525dd33b3fc4b7b1f5d09cd8))
- fixes after AI reviews ([ea82957](https://github.com/tsparticles/tsparticles/commit/ea829572832bf0b2e36049956b8d95f28dd94d62))
- fixes after AI reviews ([c625975](https://github.com/tsparticles/tsparticles/commit/c6259752f8fd0ac74b30e7f1e6d2a0564d5eab45))
- fixes after AI reviews ([c62fe31](https://github.com/tsparticles/tsparticles/commit/c62fe31022896d6d8b74defc3cf6a20ad6bd7746))
- fixes after AI reviews ([7ab5187](https://github.com/tsparticles/tsparticles/commit/7ab5187877b68f837bfc46b3e9e12ced304743d0))
- fixes after AI reviews ([0ddf479](https://github.com/tsparticles/tsparticles/commit/0ddf4795fb2834af85ea9603b2afccca8b06706c))
- fixes after AI reviews ([7f9d697](https://github.com/tsparticles/tsparticles/commit/7f9d6975a23fd36fbf29187fa28797800c94fc9c))
- fixes after AI reviews ([fbe867c](https://github.com/tsparticles/tsparticles/commit/fbe867c00c5ab622a529120fe86f00a59c51d6f9))
- fixes after AI reviews ([01ccd35](https://github.com/tsparticles/tsparticles/commit/01ccd35f0cfc4686fb578fbe7d409f067ef6f567))
- fixes after AI reviews ([a2cff79](https://github.com/tsparticles/tsparticles/commit/a2cff7943ffe18204ae330e30361a4fd56c697a0))
- fixes after AI reviews ([5aba156](https://github.com/tsparticles/tsparticles/commit/5aba15652a4fccebdbbf6ba1d27cc01299b98305))
- fixes after AI reviews ([5d59d1d](https://github.com/tsparticles/tsparticles/commit/5d59d1dbbd6af1eea5dff02289621a2ae3366017))
- fixes after AI reviews ([cfdbe5d](https://github.com/tsparticles/tsparticles/commit/cfdbe5d38ba7f5a2d7b0917c289d9445870cacb3))
- fixes after AI reviews ([47d8759](https://github.com/tsparticles/tsparticles/commit/47d8759d984c7816f2a7133f21110c3d5acc2a48))
- fixes after AI reviews ([5d452c9](https://github.com/tsparticles/tsparticles/commit/5d452c99d5902dd38b60403bc1da925e5d3f11cc))
- fixes after AI reviews ([5334c1b](https://github.com/tsparticles/tsparticles/commit/5334c1b56bedd65cd9b2486853280b292f6b38d2))
- fixes after AI reviews ([d8a54c0](https://github.com/tsparticles/tsparticles/commit/d8a54c0ec642935fd07ef66b534175957003ffb6))
- fixes after AI reviews ([2b534c7](https://github.com/tsparticles/tsparticles/commit/2b534c7d494a4f270ba6f0225b972a6486cd54ce))
- fixes after AI reviews ([0009afa](https://github.com/tsparticles/tsparticles/commit/0009afaaa509d240ccfcd454e7de0bc9a9880ed8))
- fixes after AI reviews ([1c9d4cc](https://github.com/tsparticles/tsparticles/commit/1c9d4ccd678fecd29f0c3932aaaf9003ebae1bbf))
- fixes after AI reviews ([d641680](https://github.com/tsparticles/tsparticles/commit/d6416808aec6d99afefaf80b0e88b9e0b9cef21d))
- fixes after AI reviews ([57ed0c0](https://github.com/tsparticles/tsparticles/commit/57ed0c04ced4fec33896639441bb3a0e68366e1b))
- fixes after AI reviews ([7b20de3](https://github.com/tsparticles/tsparticles/commit/7b20de3c6708d79f9195eeab7a5032e17d7477f0))
- fixes after AI reviews ([b9fffdc](https://github.com/tsparticles/tsparticles/commit/b9fffdc190f6bc5c890a7347c1a5d5ccf34c79ba))
- fixes after AI reviews ([ed3c577](https://github.com/tsparticles/tsparticles/commit/ed3c577fec75c109d1457b9ae20c2b8df8db214f))
- fixes after AI reviews ([95083a5](https://github.com/tsparticles/tsparticles/commit/95083a5e3ebab1003bb29d1376acfbc2f1e9c317))
- fixes from v4 plan ([49d614d](https://github.com/tsparticles/tsparticles/commit/49d614d937df608ded6417f077cff5c3328e55b0))
- **inferno:** preserve ESM in Vitest Babel transform ([b2e7315](https://github.com/tsparticles/tsparticles/commit/b2e7315073030836552cfbf1078e534bc9f4ee90))
- security fixes for mcp server and gh workflows ([7115ce5](https://github.com/tsparticles/tsparticles/commit/7115ce5ff47b76f276e53001d70d8b2eb16186e6))

## [4.5.3](https://github.com/tsparticles/tsparticles/compare/v4.5.2...v4.5.3) (2026-11-06)

### Bug Fixes

- fixes after AI reviews ([4ced77f](https://github.com/tsparticles/tsparticles/commit/4ced77fbe7ba4597b60a3c192952dbaa2d6a6ad4))
- fixes after AI reviews ([2f17198](https://github.com/tsparticles/tsparticles/commit/2f17198315dcc15d102b38f033110b06af8a883e))
- fixes after AI reviews ([668553e](https://github.com/tsparticles/tsparticles/commit/668553e7b20698dcac941f2413c7ed7779d4bc84))
- fixes after AI reviews ([9869373](https://github.com/tsparticles/tsparticles/commit/9869373d40789c6ae890f0bf08078beb89826c70))
- fixes after AI reviews ([9034c44](https://github.com/tsparticles/tsparticles/commit/9034c44a27b7ba1bd380ba654b4feb8538c98404))
- fixes after AI reviews ([5279a26](https://github.com/tsparticles/tsparticles/commit/5279a26b5151f8c9564655983bd0d8a132398998))
- fixes after AI reviews ([e9653fc](https://github.com/tsparticles/tsparticles/commit/e9653fcaf711ebaff97b4c2bb5a438c5ce2b3374))
- fixes after AI reviews ([a26d678](https://github.com/tsparticles/tsparticles/commit/a26d678ab9998222e0575df5faa0f40d3ebbb7c2))

## [4.5.2](https://github.com/tsparticles/tsparticles/compare/v4.5.1...v4.5.2) (2026-11-05)

### Bug Fixes

- fixed after AI reviews ([3402557](https://github.com/tsparticles/tsparticles/commit/34025572c5d4b9d67b8088dc5841835992626045))
- fixed after AI reviews ([b6a043a](https://github.com/tsparticles/tsparticles/commit/b6a043a63713bb74412ec408bf8c6de35f40fb08))
- fixes after AI reviews ([2950455](https://github.com/tsparticles/tsparticles/commit/29504552aa774152483817c2a6b2d478ee02c2c2))
- fixes after AI reviews ([505e280](https://github.com/tsparticles/tsparticles/commit/505e280e4b75b2094fe76d59485a3913b0ebc0f0))
- fixes after AI reviews ([0bc6134](https://github.com/tsparticles/tsparticles/commit/0bc61345153b76fa246b30766ff63321b645aa94))
- fixes after AI reviews ([873d6bd](https://github.com/tsparticles/tsparticles/commit/873d6bd8128595062fd750685a26b1fec10bd4fb))
- fixes after AI reviews ([acea1bf](https://github.com/tsparticles/tsparticles/commit/acea1bf996666978b69ecd6de51eb14edd36a7b9))
- fixes after AI reviews ([31c6e5a](https://github.com/tsparticles/tsparticles/commit/31c6e5afedf358e7e09d1a308b184a1b2818079e))
- fixes after AI reviews ([15574e3](https://github.com/tsparticles/tsparticles/commit/15574e3b0c05e1fa5515a2c0c0ff6cc3229417ff))
- fixes after AI reviews ([4a7d59a](https://github.com/tsparticles/tsparticles/commit/4a7d59a711fb99dde0f4c5c3a4fc53a7d08f3418))
- fixes after AI reviews ([7863c85](https://github.com/tsparticles/tsparticles/commit/7863c858576e91d8ca881a9fe02bce725300569f))
- fixes after AI reviews ([5e4a652](https://github.com/tsparticles/tsparticles/commit/5e4a65282adf7f36c75ce28ee26333a489b9fc54))
- fixes after AI reviews ([74b3887](https://github.com/tsparticles/tsparticles/commit/74b3887b89c82bdec419f3df15c798439a9bcb10))
- fixes after AI reviews ([c406d62](https://github.com/tsparticles/tsparticles/commit/c406d625a7a32c06fc02c5122e9e7e2aff3d578a))
- fixes after AI reviews ([25da6d8](https://github.com/tsparticles/tsparticles/commit/25da6d88bc035e0511915c8853aaf7dedda80e4a))
- fixes after AI reviews ([f125242](https://github.com/tsparticles/tsparticles/commit/f125242260d32f066c0f25f4fdebc3770e184b1d))
- fixes after AI reviews ([ec88825](https://github.com/tsparticles/tsparticles/commit/ec8882504179a8bd7c4f86d436dac4c1108d89ec))
- fixes after AI reviews ([8b9678b](https://github.com/tsparticles/tsparticles/commit/8b9678b02e7c85b59a4472b043f26ff0e8659161))
- fixes after AI reviews ([db2b1cf](https://github.com/tsparticles/tsparticles/commit/db2b1cf46667b6988fd4bc2887ae2b8f9bc06615))
- fixes after AI reviews ([ba39bed](https://github.com/tsparticles/tsparticles/commit/ba39bed9811df97169923afaa894e485ef854a6a))
- fixes after AI reviews ([e0a8f5e](https://github.com/tsparticles/tsparticles/commit/e0a8f5e0764044ceb56437ce1c892ce4eb753637))
- fixes after AI reviews ([1376c14](https://github.com/tsparticles/tsparticles/commit/1376c14c08e0abbe065fcf1ee8fce05b7c1931e1))
- fixes after AI reviews ([d056b3d](https://github.com/tsparticles/tsparticles/commit/d056b3d30561965cff12b02e6d4b54cf1b8139be))
- fixes after AI reviews ([84927c6](https://github.com/tsparticles/tsparticles/commit/84927c6bb6523398f283a6273758adc3c616a3d6))
- fixes after AI reviews ([389323b](https://github.com/tsparticles/tsparticles/commit/389323bd95fb0a88e3636055af9469f0150fe96c))
- fixes after AI reviews ([a6790e1](https://github.com/tsparticles/tsparticles/commit/a6790e192dd731ce943166dce636f399add15ea1))
- fixes after AI reviews ([65e664c](https://github.com/tsparticles/tsparticles/commit/65e664c039bfb68463242df877d3f3bb38508825))
- fixes after AI reviews ([d8de9a5](https://github.com/tsparticles/tsparticles/commit/d8de9a5af46173f30809860db390cbcd2202f509))
- fixes after AI reviews ([f82fbfa](https://github.com/tsparticles/tsparticles/commit/f82fbfad468395e6b0ea1081f105392d7d491f84))
- fixes after AI reviews ([1975dbe](https://github.com/tsparticles/tsparticles/commit/1975dbedbb1be445db53794ca86ed3924843d798))
- fixes after AI reviews ([cfbf8c7](https://github.com/tsparticles/tsparticles/commit/cfbf8c76a3c159c4ce415c8c1dcb697c463aaf84))
- fixes after AI reviews ([f6e2dab](https://github.com/tsparticles/tsparticles/commit/f6e2dabc9bd6038f377456239716412ea8ca8cdd))
- fixes after AI reviews ([34b1547](https://github.com/tsparticles/tsparticles/commit/34b1547e57a03d22cddf61f839a421587c95ade8))
- fixes after AI reviews ([d4f481d](https://github.com/tsparticles/tsparticles/commit/d4f481dc119574e6e5216257b317163c5ff019c1))
- fixes after AI reviews ([59df34f](https://github.com/tsparticles/tsparticles/commit/59df34f8c9fcdf2507a46e7692ff0a4f2821bc3a))
- fixes after AI reviews ([81be838](https://github.com/tsparticles/tsparticles/commit/81be83892964d7d540d575d8278faa74cb10d8a8))
- fixes after AI reviews ([54ebd32](https://github.com/tsparticles/tsparticles/commit/54ebd32cab83ecce224b6df5f39d17e8fe222fc4))
- fixes after AI reviews ([feb0028](https://github.com/tsparticles/tsparticles/commit/feb002871091228db8d77c48a19430277e030111))
- fixes after AI reviews ([f1d51b3](https://github.com/tsparticles/tsparticles/commit/f1d51b3ca3a42441c528403db7cf055c3a35d022))
- fixes after AI reviews ([8d0ba04](https://github.com/tsparticles/tsparticles/commit/8d0ba0446fdccec85393b8fc5b1e0045508b251c))
- fixes after AI reviews ([c6d317f](https://github.com/tsparticles/tsparticles/commit/c6d317fca7a60cde6f8d6680f6455d70ab950a97))

## [4.5.1](https://github.com/tsparticles/tsparticles/compare/v4.5.0...v4.5.1) (2026-11-02)

### Bug Fixes

- **engine:** cancel pending resize callbacks when listeners stop ([c25cbb8](https://github.com/tsparticles/tsparticles/commit/c25cbb87b71c1f8e7a0b88b7bc86e209f5b2c138))
- **engine:** preserve active event listeners during subscription changes ([07284b5](https://github.com/tsparticles/tsparticles/commit/07284b56b3ef75f89e1d72ec201b2d7b66df9e22))
- **engine:** preserve pooled ranges during nested spatial queries ([7833a14](https://github.com/tsparticles/tsparticles/commit/7833a1465ed4bfc2e54b3deed92b09bce04409a2))
- **engine:** settle delayed starts cancelled by stop ([841456b](https://github.com/tsparticles/tsparticles/commit/841456bca33a11c37af74393fcd466d84b120cc3))
- **life:** use canvas height for respawn positions ([c20d501](https://github.com/tsparticles/tsparticles/commit/c20d501c08e66ca860d72bc4c4179cbbff2ec511))
- **repulse:** keep click-center particle velocity finite ([cbf286b](https://github.com/tsparticles/tsparticles/commit/cbf286bc6b82ace7dd217774a90d04b52d17f817))

# [4.5.0](https://github.com/tsparticles/tsparticles/compare/v4.4.0...v4.5.0) (2026-10-25)

### Bug Fixes

- **ci:** ensure nx base exists for affected builds ([15106b2](https://github.com/tsparticles/tsparticles/commit/15106b2b2d5ddbdf14d268d3b978ae1b49495290))
- coderabbit alerts fixed ([4bfb84c](https://github.com/tsparticles/tsparticles/commit/4bfb84c52fdd5f4fe331037d76e69a0b9da3945f))
- **configs:** enable emitters drag and make dragged particle visible ([a0feeba](https://github.com/tsparticles/tsparticles/commit/a0feeba39335b73f45ca4603dc59fd3bfb054ded))
- **electron-demo:** disable inherited Nx ci args for build target ([3adc3cb](https://github.com/tsparticles/tsparticles/commit/3adc3cb1440812e19b5aeb35ca3caaeb3fd4564f))
- fixed color space ([ff0c0d6](https://github.com/tsparticles/tsparticles/commit/ff0c0d6fd4c4bc1107b90b5f36ea74d07d9c077d))
- fixed issues after coderabbit review ([30eda28](https://github.com/tsparticles/tsparticles/commit/30eda280509acc07674ac1707b53dc38aea86acc))
- fixed some coderabbit findings ([d5bac26](https://github.com/tsparticles/tsparticles/commit/d5bac26aa1e573939963ae2d6253c14942111e9a))
- fixed some issues found by coderabbit, added more docs ([b54a5a7](https://github.com/tsparticles/tsparticles/commit/b54a5a79921a62fd1e0652d6e3c146e7bf358552))
- fixed some issues in mcp server and some coderabbit reports ([4700d3e](https://github.com/tsparticles/tsparticles/commit/4700d3e953f3a3a1930db064a6b6b21d61233cdf))
- fixed some issues reported by Codex ([ab7d946](https://github.com/tsparticles/tsparticles/commit/ab7d946e7010239b799374a705260b64192ca501))
- fixed some reports by coderabbit ([9516004](https://github.com/tsparticles/tsparticles/commit/9516004386d5f9ec29249874ef441e9b31c9740a))
- keep particle group when removing destroyed particles ([1c10981](https://github.com/tsparticles/tsparticles/commit/1c109816fb4d921464a2f468054d645aae3d5a03))
- more fixes for mcp and engine ([46bc117](https://github.com/tsparticles/tsparticles/commit/46bc11792bf3c06fb54b8036a21cfdf2913ceb3f))
- refactor for better separation for container plugins ([ca0c9be](https://github.com/tsparticles/tsparticles/commit/ca0c9be8f9506210aa382b9fcb6534a08f6407aa))

### Features

- added absorbers split feature (improved pr [#5923](https://github.com/tsparticles/tsparticles/issues/5923)) and improved absorbers attraction ([35ac7ca](https://github.com/tsparticles/tsparticles/commit/35ac7caa754801a427a285aeeb160e2796af827e))
- added error code/message management ([56d0a8f](https://github.com/tsparticles/tsparticles/commit/56d0a8f4312530c08b3415c421d0f7e635b002c9))
- completed absorbers improvements ([3acbce9](https://github.com/tsparticles/tsparticles/commit/3acbce97625f30a1b5679741d76d048fdcda74c4))
- **configs:** add emitters, draw, drag and draw-drag configs ([0d0fe2b](https://github.com/tsparticles/tsparticles/commit/0d0fe2b867805b154c6a58541ae4d38f5f0075fc))
- first good iteration of fluid collision ([96bf3cc](https://github.com/tsparticles/tsparticles/commit/96bf3cce5d53d50472eacb42842380498a0da076))
- implemented emitters draw/drag feature ([3b70d3f](https://github.com/tsparticles/tsparticles/commit/3b70d3f6a01eb911c66ccaa1ab8826ae2de9b54f))
- implemented step 1 of emitters draw/drag feature ([54d0b37](https://github.com/tsparticles/tsparticles/commit/54d0b37da85cc7712e4c6a743f343ea9959b8ce5))
- implemented step 2 of emitters draw/drag feature ([fdabe04](https://github.com/tsparticles/tsparticles/commit/fdabe047bb345d23828da5ad31585c7519f637ef))
- improved absorbers split ([0039243](https://github.com/tsparticles/tsparticles/commit/0039243e64b5d349c8c56c8702a0757788331400))
- improved absorbers split ([378f843](https://github.com/tsparticles/tsparticles/commit/378f8437802c3831f9dd2d338069962c07fd9c8a))

# [4.4.0](https://github.com/tsparticles/tsparticles/compare/v4.3.3...v4.4.0) (2026-08-30)

### Bug Fixes

- post version fixes ([789bef7](https://github.com/tsparticles/tsparticles/commit/789bef7a31eeb1ce9dfc92ba3d457b98b43b4818))
- post version fixes ([7049cc8](https://github.com/tsparticles/tsparticles/commit/7049cc8c766aab15446201d09a3b328a5eebcccd))
- post version fixes ([a2439b7](https://github.com/tsparticles/tsparticles/commit/a2439b75e2634c7e3be467dfc46607c9c4744775))
- various fixes for 4.4.0 ([475d06d](https://github.com/tsparticles/tsparticles/commit/475d06da27e1497bb097c0822fcfcb72d7142456))

## [4.3.3](https://github.com/tsparticles/tsparticles/compare/v4.3.2...v4.3.3) (2026-07-23)

### Bug Fixes

- fixed common instance usage in engine initialization ([77d6718](https://github.com/tsparticles/tsparticles/commit/77d67187216afb9591c4fa92700176f64771a3a9))
- fixed dockerfile for mcp server ([addc3a0](https://github.com/tsparticles/tsparticles/commit/addc3a0be98f1f5954dd6260abca15e084bd14c4))
- fixed dockerfile for mcp server ([bcced5a](https://github.com/tsparticles/tsparticles/commit/bcced5a638cebca57eb0bc5b9bdaf34fe268761c))
- fixed dockerfile for mcp server ([f3a82a4](https://github.com/tsparticles/tsparticles/commit/f3a82a499854c1b94b27c85b676b22a8c65ed0b8))
- fixed dockerfile for mcp server ([7ba7e76](https://github.com/tsparticles/tsparticles/commit/7ba7e76b841441a4448645312e7d330fb1a342af))
- fixed dockerfile for mcp server ([3351973](https://github.com/tsparticles/tsparticles/commit/33519730fef0a914bce8f9007216ce94f0a3ed8e))
- fixed dockerfile for mcp server ([e19b812](https://github.com/tsparticles/tsparticles/commit/e19b8122ec31021498ba4c04de66230fa8188684))
- fixed double opacity calc, fixes [#5903](https://github.com/tsparticles/tsparticles/issues/5903) ([3e128d2](https://github.com/tsparticles/tsparticles/commit/3e128d2a8f2c346a3cfc96c13569b72f8523a32e))

## [4.3.2](https://github.com/tsparticles/tsparticles/compare/v4.3.1...v4.3.2) (2026-07-10)

### Bug Fixes

- fixed issue in publish workflow and in mcp server ([d3b5672](https://github.com/tsparticles/tsparticles/commit/d3b5672bd61bb847abfa21193c34eabf7aba6896))
- fixed other issues in mcp server ([18aa336](https://github.com/tsparticles/tsparticles/commit/18aa3367608d070ffacd28e9d1d238ad9ebd6911))
- fixed other issues in mcp server ([90b52f8](https://github.com/tsparticles/tsparticles/commit/90b52f844fd950638a5f188c40b804d69cc22355))
- fixed other issues in mcp server ([2063a19](https://github.com/tsparticles/tsparticles/commit/2063a191b59d700bbfab83540c028903717be142))
- fixed other issues in mcp server ([41f5d3d](https://github.com/tsparticles/tsparticles/commit/41f5d3d54dd9bf57bf6f1e01a09e65d6b9a24a5c))
- fixed other issues in mcp server ([fb31f51](https://github.com/tsparticles/tsparticles/commit/fb31f51f793a272b42ed3c3faa8e9f4142132eac))
- fixed other issues in mcp server ([b0c7ef5](https://github.com/tsparticles/tsparticles/commit/b0c7ef5ef98b5bcb87078f65f6f356d94cf27349))
- fixed some broken pages in websites, closes [#5882](https://github.com/tsparticles/tsparticles/issues/5882) ([061e623](https://github.com/tsparticles/tsparticles/commit/061e6234acf8c2a9de1ff35cfdc07b91bc7c0178))
- fixed some issues in deepExtend ([4ba3518](https://github.com/tsparticles/tsparticles/commit/4ba351881184f155a0d72894e36bc64a267418df))

## [4.3.1](https://github.com/tsparticles/tsparticles/compare/v4.3.0...v4.3.1) (2026-07-01)

### Bug Fixes

- fix request body size limit to 1 MB in mcp-server integration ([7b3a948](https://github.com/tsparticles/tsparticles/commit/7b3a9488d4201fe9ddd5fec05f4a2ae65d3627ea))
- fixed mcp server issue ([25fb70e](https://github.com/tsparticles/tsparticles/commit/25fb70e7f527a91568adaef576570289083f243b))

# [4.3.0](https://github.com/tsparticles/tsparticles/compare/v4.2.1...v4.3.0) (2026-06-27)

### Bug Fixes

- fixed angular confetti ([6f25a4a](https://github.com/tsparticles/tsparticles/commit/6f25a4a1eaa69c47f2668316e7b396fe55195f84))
- fixed some issues in deepExtend ([9d9fc9f](https://github.com/tsparticles/tsparticles/commit/9d9fc9f39fadf8d9df96f6e7b7cc8cde98e3ae21))
- improved deepExtend ([af9d1d9](https://github.com/tsparticles/tsparticles/commit/af9d1d9f146cdc994945abf5dbc32cffbeea7b08))

### Features

- added new draw layer system ([5442bbb](https://github.com/tsparticles/tsparticles/commit/5442bbb848fde8aa7d622c5c751c7c32570d78a9))
- added new hdr precision system ([627ec92](https://github.com/tsparticles/tsparticles/commit/627ec92fbd68cd4e776f1d912ff2ca0166603dec))
- added new particle modifier system ([da3038e](https://github.com/tsparticles/tsparticles/commit/da3038e49b41a1025f945342603abc64a6a9bb45))
- added support for canvas background and custom draw callbacks ([fb71bd9](https://github.com/tsparticles/tsparticles/commit/fb71bd974412666b0207b3823a81f078090357a9))
- added support for canvas background mask and custom draw callbacks ([74582bc](https://github.com/tsparticles/tsparticles/commit/74582bc064f174523fa8b22697b83523cccb9a19))
- improved support for canvas background and custom draw callbacks ([a88798c](https://github.com/tsparticles/tsparticles/commit/a88798c72ff3c981fa8828bb9b51cd6f29245463))

## [4.2.1](https://github.com/tsparticles/tsparticles/compare/v4.2.0...v4.2.1) (2026-06-19)

### Features

- added hdr precision enhancement ([#FEATURE-F](https://github.com/tsparticles/tsparticles/issues/F))

### Bug Fixes

- fixed docs, fixes [#5862](https://github.com/tsparticles/tsparticles/issues/5862) ([bb0cb44](https://github.com/tsparticles/tsparticles/commit/bb0cb44e380f70f9ef58565123edf072664c6a32))
- fixed some various issues ([678c8b5](https://github.com/tsparticles/tsparticles/commit/678c8b54950b9a23a8b57949fac375b2d0fa9001))
- fixed some various issues ([8534979](https://github.com/tsparticles/tsparticles/commit/85349791a4978f80f98f141a94a403a7e15785c0))
- fixed some versions issues ([0948d06](https://github.com/tsparticles/tsparticles/commit/0948d06b0907aeacde33dd5a12b7438ae2b370a1))

# [4.2.0](https://github.com/tsparticles/tsparticles/compare/v4.1.3...v4.2.0) (2026-06-17)

### Bug Fixes

- fixed anglar secondary wrappers and their bundles with proper destroy ([120fe5d](https://github.com/tsparticles/tsparticles/commit/120fe5d697a93a9fe3faf20bfeb1f65f8a397273))
- fixed angular wrapper ([10d09a8](https://github.com/tsparticles/tsparticles/commit/10d09a80b588b8af4eb4e19ea1e6e3a555c7f4b1))
- fixed angular wrapper ([472fbd4](https://github.com/tsparticles/tsparticles/commit/472fbd4dd08f74a1ed216511604cc06f0a485d8f))
- fixed angular wrapper ([ab59ef1](https://github.com/tsparticles/tsparticles/commit/ab59ef10549d0e255e09c04f14ae41968dce8651))
- fixed astro wrapper ([46e9e44](https://github.com/tsparticles/tsparticles/commit/46e9e44838552f9d1ad0ea3fe58b2d48b140f91a))
- fixed astro wrapper ([1edf67f](https://github.com/tsparticles/tsparticles/commit/1edf67f4f81f560c3ef845bdd65eacc6cb4b5157))
- fixed ember wrapper ([ad417d8](https://github.com/tsparticles/tsparticles/commit/ad417d8340661f1a7a12d28e60fb64e98ec84868))
- fixed hdr setup, and improved it too ([e2720fc](https://github.com/tsparticles/tsparticles/commit/e2720fcd20842aaaafd9849ae9ee8e9413409577))
- fixed inferno wrapper ([054a1a4](https://github.com/tsparticles/tsparticles/commit/054a1a4c225453a57d2f8fa71f33f40f1f0b3e6b))
- fixed issue with ribbons and confetti websites ([7ae50f3](https://github.com/tsparticles/tsparticles/commit/7ae50f3c89c2e5bf65750584d4b1535516c66673))
- fixed jquery wrapper ([e0620d7](https://github.com/tsparticles/tsparticles/commit/e0620d782baf2e1a5b745dce93dc73efa2476991))
- fixed lit wrapper ([08e8c87](https://github.com/tsparticles/tsparticles/commit/08e8c8792986b99b8c1da1df6864646a67134842))
- fixed preact wrapper ([8c7d9f9](https://github.com/tsparticles/tsparticles/commit/8c7d9f9a10b4806c9085457dfe58bd43373bd5aa))
- fixed qwik wrapper ([4d04ed9](https://github.com/tsparticles/tsparticles/commit/4d04ed907201dae50a16d130417e0aa3c00b73a4))
- fixed riot wrapper ([3711e63](https://github.com/tsparticles/tsparticles/commit/3711e63c74c68ecbc078f3bbb4be5156d6ecdae3))
- fixed solid wrapper ([fdd51c2](https://github.com/tsparticles/tsparticles/commit/fdd51c2c05bf140d83c04114250e9234f9c31bd1))
- fixed some circular deps ([88b7b76](https://github.com/tsparticles/tsparticles/commit/88b7b76e6d23393922f1c90893e689ac4b1ebcd3))
- fixed some eslint configs and circular deps ([93d7b8b](https://github.com/tsparticles/tsparticles/commit/93d7b8b766e2d13a4e2c8c18c6ac66f5b460e71b))
- fixed stencil wrapper ([4096a4a](https://github.com/tsparticles/tsparticles/commit/4096a4aafa5f5bdc53865c7df93f786d07d96957))
- fixed svelte wrapper ([9667e21](https://github.com/tsparticles/tsparticles/commit/9667e214a02c933dbf0778999fb878b78aa0efd7))
- fixed vue 2 wrapper ([7e1cd65](https://github.com/tsparticles/tsparticles/commit/7e1cd65b270b9e148aac68b0c7d50a5adcd4edc1))
- fixed vue 3 wrapper ([53482f1](https://github.com/tsparticles/tsparticles/commit/53482f141597e1a8082141a3d66a0e8970b449d2))
- fixed webcomponents wrapper ([53bef05](https://github.com/tsparticles/tsparticles/commit/53bef05388ea31285e2d9b4c4ad8b86747553f37))
- various fixes after deeper review ([0e28456](https://github.com/tsparticles/tsparticles/commit/0e28456f760ee43a2550a332522b16b048cf717d))
- various fixes after deeper review ([b68a5cb](https://github.com/tsparticles/tsparticles/commit/b68a5cb87c358c6cb32ddaac664eb29b327bcb4a))
- various fixes after deeper review ([7f39804](https://github.com/tsparticles/tsparticles/commit/7f398048915819a380856bdce4b6b4af4aaab9a4))
- various fixes after deeper review ([58b7ef8](https://github.com/tsparticles/tsparticles/commit/58b7ef83b48a4979519349c3cb6fd3cfe2cf6f5b))
- various fixes after deeper review ([b54b5db](https://github.com/tsparticles/tsparticles/commit/b54b5dbc8acc42c15f81f8c8d02c29d2867517ac))
- various fixes after deeper review ([49e9af4](https://github.com/tsparticles/tsparticles/commit/49e9af44e178ec460934db8485ed624b09527464))

### Features

- added new meteors config ([f659e05](https://github.com/tsparticles/tsparticles/commit/f659e051d0cc31034250110773d9f719d4333518))
- added new meteors preset ([2387a3c](https://github.com/tsparticles/tsparticles/commit/2387a3c727b3fbddd4c79d09aef333516645b27e))
- added positionX option to ribbons bundle, deprecating position object ([7f01bf2](https://github.com/tsparticles/tsparticles/commit/7f01bf2852d0d4c08af803216d5b8d905603a701))
- adding templates to cli create ([bc118ef](https://github.com/tsparticles/tsparticles/commit/bc118efa3f40497f9fa84186ac6102411a19fda7))
- after publish ([32eda42](https://github.com/tsparticles/tsparticles/commit/32eda425bf5f786c2b62efae8e92f95acf523260))
- completed adding templates plan ([bce1a7e](https://github.com/tsparticles/tsparticles/commit/bce1a7ee481e2146b04be234923571e6cf16c717))
- preparing create packages for the new templates structure ([dc15d30](https://github.com/tsparticles/tsparticles/commit/dc15d30d4021d630b90ec767df7dd8ec6af1781e))
- working on an mcp server for AI integrations for creating options and other ([c233bf4](https://github.com/tsparticles/tsparticles/commit/c233bf4418a48e0c3a7a247f8d2b0ea9ce1d536e))

## [4.1.3](https://github.com/tsparticles/tsparticles/compare/v4.1.2...v4.1.3) (2026-06-03)

### Bug Fixes

- fixed issue with react component after previous fix, not loading correctly in strict mode ([7eee06a](https://github.com/tsparticles/tsparticles/commit/7eee06a02bb352fac4739ec66d718415521e5167))
- various fixes after deeper review ([255111c](https://github.com/tsparticles/tsparticles/commit/255111c93e4ed602d744386125faddbc2564a585))
- various fixes after deeper review ([f1733a5](https://github.com/tsparticles/tsparticles/commit/f1733a5e56f4e021c416874fe9b3d7cde393d4a1))
- various fixes after deeper review ([37ecd22](https://github.com/tsparticles/tsparticles/commit/37ecd2203c2574cc30055cdc3ef5c0f86a57bcd9))
- various fixes after deeper review ([d1a1e59](https://github.com/tsparticles/tsparticles/commit/d1a1e59980d949e5f592631844d17f1a9ba5a145))

## [4.1.2](https://github.com/tsparticles/tsparticles/compare/v4.1.1...v4.1.2) (2026-06-01)

### Bug Fixes

- bundle exports fix ([429c147](https://github.com/tsparticles/tsparticles/commit/429c147d108cb2121a8efbc70fc373076576da57))
- fixed lazy loading of absorbers and emitters lazy indexes ([5cdf18b](https://github.com/tsparticles/tsparticles/commit/5cdf18b5a91e629106a7ff84ad754b534ada43c3))
- fixed ticks issue in confetti bundle ([0d88bf1](https://github.com/tsparticles/tsparticles/commit/0d88bf173b4a12512b99ab70cdfb3f493f70aafe))

## [4.1.1](https://github.com/tsparticles/tsparticles/compare/v4.1.0...v4.1.1) (2026-05-31)

### Bug Fixes

- fixed issue [#5805](https://github.com/tsparticles/tsparticles/issues/5805) ([3e83574](https://github.com/tsparticles/tsparticles/commit/3e83574a226b9a6958d828ff8f86c638b7c354fa))

# [4.1.0](https://github.com/tsparticles/tsparticles/compare/v4.0.5...v4.1.0) (2026-05-29)

### Bug Fixes

- fixed behavior when cannon has maxDistance 0 ([9742680](https://github.com/tsparticles/tsparticles/commit/97426807e97e6dcf2525cd3106d0a958f3ac54b0))
- fixed cannon options ([ff41736](https://github.com/tsparticles/tsparticles/commit/ff41736c5495c3fad004e707e1ec5df7cb1b9a80))
- fixed color managers ([74688f4](https://github.com/tsparticles/tsparticles/commit/74688f433ab40bdee205c2c64a16ea041e6a7a5b))
- fixed peer deps versions when using workspace syntax, fixes [#5799](https://github.com/tsparticles/tsparticles/issues/5799) ([4580105](https://github.com/tsparticles/tsparticles/commit/458010590850eefb93eebab14f8ada65a9ec5498))
- fixed stencil demo and wrapper ([651687b](https://github.com/tsparticles/tsparticles/commit/651687b2b81fa3f7d4057e7526f5b69b1c22d312))
- fixed stencil wrapper (improved init) and demo ([4f83fb0](https://github.com/tsparticles/tsparticles/commit/4f83fb04150026304d1d54cbcd51aafeb58ef5b4))
- some fixes in stencil particles ([dad5f09](https://github.com/tsparticles/tsparticles/commit/dad5f099ac89dc040e12cf7afdcbe32f287ddc9a))

### Features

- add ribbons bundle with examples and configuration ([be8304a](https://github.com/tsparticles/tsparticles/commit/be8304a7d8940e6d72b75463ab61e4cfdde032b9))
- add Ribbons bundle with usage examples and configuration updates ([e7d19f4](https://github.com/tsparticles/tsparticles/commit/e7d19f4df46103883f3ad528751ec35a6b373dba))
- added ribbon shape ([a4d9933](https://github.com/tsparticles/tsparticles/commit/a4d9933c4262fdc8a6b97fead7da8736b0754fbe))
- added stencil wrapper ([4e7f906](https://github.com/tsparticles/tsparticles/commit/4e7f906ff208ce728d930b8bf092b57536ec2e1a))
- improved ribbon shape ([525c3f9](https://github.com/tsparticles/tsparticles/commit/525c3f950592ded88e9f026a2e8f48b3767cf13b))
- improved ribbon shape ([58a9a57](https://github.com/tsparticles/tsparticles/commit/58a9a57ad24be862e7993d8d02b2494410c746bf))
- improved ribbon shape ([591c61f](https://github.com/tsparticles/tsparticles/commit/591c61f70c0a6e1544b876ce13911dae97288f16))
- improved ribbon shape ([63df06e](https://github.com/tsparticles/tsparticles/commit/63df06e401032b7bee63ee6e356cae4f25390b14))
- improved ribbon shape ([072674b](https://github.com/tsparticles/tsparticles/commit/072674be5b2e02de9234cc58fec160f1586dead0))
- improved ribbon shape ([4f457ae](https://github.com/tsparticles/tsparticles/commit/4f457ae0cd0e630203010ce64a586aca81966f02))
- improved ribbon shape ([dff3e87](https://github.com/tsparticles/tsparticles/commit/dff3e875c2c64a62e34deafd07027066d3b33178))

## [4.0.5](https://github.com/tsparticles/tsparticles/compare/v4.0.4...v4.0.5) (2026-05-19)

### Bug Fixes

- fixed typo in cards shape export ([2f5d889](https://github.com/tsparticles/tsparticles/commit/2f5d889f9e4aec7f4bd59346fdb3569467c87061))

## [4.0.4](https://github.com/tsparticles/tsparticles/compare/v4.0.3...v4.0.4) (2026-05-19)

**Note:** Version bump only for package @tsparticles/workspace

## [4.0.3](https://github.com/tsparticles/tsparticles/compare/v4.0.2...v4.0.3) (2026-05-18)

### Bug Fixes

- add plugin-blend to electron demo lockfile entry ([e6b3586](https://github.com/tsparticles/tsparticles/commit/e6b358673edad8eb21ee17acc6edba4eac132934))
- fixed basic bundle deps, it was missing blend plugin that was in all by mistake ([83cdf89](https://github.com/tsparticles/tsparticles/commit/83cdf89bc031893d911a9fef26ccbdf9ba603469))
- fixed peer dependencies, fixes [#5763](https://github.com/tsparticles/tsparticles/issues/5763) [Self-Healing CI Rerun] ([301a5c1](https://github.com/tsparticles/tsparticles/commit/301a5c196bc4923a876b08ece513b76d9085e533))
- update pnpm lockfile for electron demo canvas-utils dep ([59696e8](https://github.com/tsparticles/tsparticles/commit/59696e84e2b806ec6a5cdce327b4ed3a873418d3))

## [4.0.2](https://github.com/tsparticles/tsparticles/compare/v4.0.1...v4.0.2) (2026-05-16)

### Bug Fixes

- fixed peer dependencies, fixes [#5763](https://github.com/tsparticles/tsparticles/issues/5763) ([9a586ee](https://github.com/tsparticles/tsparticles/commit/9a586ee4ec4abc9df24de9093462e299f4867cd0))

## [4.0.1](https://github.com/tsparticles/tsparticles/compare/v4.0.0...v4.0.1) (2026-05-15)

**Note:** Version bump only for package @tsparticles/workspace

# [4.0.0](https://github.com/tsparticles/tsparticles/compare/v4.0.0-beta.17...v4.0.0) (2026-05-15)

**Note:** Version bump only for package @tsparticles/workspace

# [4.0.0-beta.17](https://github.com/tsparticles/tsparticles/compare/v4.0.0-beta.16...v4.0.0-beta.17) (2026-05-15)

### Bug Fixes

- escape raw svg tags in SVGPathElement docs ([b9780c5](https://github.com/tsparticles/tsparticles/commit/b9780c5be6000db220b0b5c96f8d12e7119fa1db))
- fixed some demos code ([9a665dc](https://github.com/tsparticles/tsparticles/commit/9a665dca30251553a4189cdc871eb6bbf2866c59))
- position.z value now is integer, so buckets will work better ([613210a](https://github.com/tsparticles/tsparticles/commit/613210ae8bf5c4e24efb3170795385d270688a07))

### Features

- added new palettes ([9896872](https://github.com/tsparticles/tsparticles/commit/9896872255b5c6f9a90716de20e7a8f383abf804))
- added restore behavior options for attract and repulse interactions ([c2eefee](https://github.com/tsparticles/tsparticles/commit/c2eefeebda99ee6623544367eba8063bfd9ce699))

# [4.0.0-beta.16](https://github.com/tsparticles/tsparticles/compare/v4.0.0-beta.15...v4.0.0-beta.16) (2026-05-09)

**Note:** Version bump only for package @tsparticles/workspace

# [4.0.0-beta.15](https://github.com/tsparticles/tsparticles/compare/v4.0.0-beta.14...v4.0.0-beta.15) (2026-05-09)

**Note:** Version bump only for package @tsparticles/workspace

# [4.0.0-beta.12](https://github.com/tsparticles/tsparticles/compare/v4.0.0-beta.11...v4.0.0-beta.12) (2026-04-15)

### Bug Fixes

- **deps:** update commitlint monorepo to v18.6.1 ([5a6750f](https://github.com/tsparticles/tsparticles/commit/5a6750fb47bb551ea92f87c538ce22fbbf69eec7))
- **deps:** update dependency husky to v9.1.7 ([b4d7d92](https://github.com/tsparticles/tsparticles/commit/b4d7d92fc7616e83799c7e97d67c4fdbfeca04ae))
- **deps:** update dependency lerna to v8.1.9 ([703727a](https://github.com/tsparticles/tsparticles/commit/703727aa4584011110cddb000743166702ad6ff5))
- **deps:** update dependency tsparticles-engine to v2.12.0 ([5b07752](https://github.com/tsparticles/tsparticles/commit/5b077529ece5e9804e9633a0d6472c206ce6d2f4))
- **deps:** update react monorepo ([36d4244](https://github.com/tsparticles/tsparticles/commit/36d4244782ba92fd1d1f71d73d26958a5fa6318b))
- fixed publish script ([8125c91](https://github.com/tsparticles/tsparticles/commit/8125c918b572f2fb56de8bc850b1b761f192ef99))
- fixed some issues with combined fill/stroke ([3474488](https://github.com/tsparticles/tsparticles/commit/3474488eec5ab26ec86a47acb453fa45bab2a15f))
- fixed workspace ([b3577d8](https://github.com/tsparticles/tsparticles/commit/b3577d847ca3477f2dcad4996e9c60cad1701c34))
- peerdeps and other package.json fields ([61f71c4](https://github.com/tsparticles/tsparticles/commit/61f71c432e6c33e718de09c9c8d4aec27d9f61b3))
- prepare script ([a07e122](https://github.com/tsparticles/tsparticles/commit/a07e1228b76fe18ef0753f8024310a02ec15b5e4))
- prettier breaking the TS ([b1a099d](https://github.com/tsparticles/tsparticles/commit/b1a099db84731ee5d125e5cb86be1767b14b64cb))
- remove invalid workspace option for pnpm in package.json ([b2712d4](https://github.com/tsparticles/tsparticles/commit/b2712d45bc62e81b413e9bc9e2602dea598fc1a7))
- update dependencies ([bdde169](https://github.com/tsparticles/tsparticles/commit/bdde1696d7a791dd81896e204e726ab6d47ec475))
- update dependencies, ignore, and License ([180591d](https://github.com/tsparticles/tsparticles/commit/180591dbe6e031e9edf46a430a95b5c84f4dc401))
- update description for ambient preset in package files and README ([c1fa9de](https://github.com/tsparticles/tsparticles/commit/c1fa9de940f29ed640b2219a7b15abd30a190927))
- use class for solid interfaces ([2f22d80](https://github.com/tsparticles/tsparticles/commit/2f22d8034fb649514fd1718a45b2a0b39e309239))

### Features

- added explode destroy mode and destroy external interactor ([e6dfdd8](https://github.com/tsparticles/tsparticles/commit/e6dfdd88c3295cceffbf813ff809587b30b54417))
- added matrix preset ([4d6c630](https://github.com/tsparticles/tsparticles/commit/4d6c630110a80e3d29f855717b553107f8a6a285))
- added more palettes ([7306fe2](https://github.com/tsparticles/tsparticles/commit/7306fe2e9748c304ba3078be752f3f82975dc63f))
- added more palettes and reorganized some old ones ([1b1dd2b](https://github.com/tsparticles/tsparticles/commit/1b1dd2b029e7b9db6637ae210d4ea09f34d89c6d))
- added new confetti presets (cannon, explosions, falling, parade) ([72bf4ea](https://github.com/tsparticles/tsparticles/commit/72bf4ea67c2f79696db4ef2b0fc691f2fa0557b1))
- added next.js wrapper and updated react demos ([24c9095](https://github.com/tsparticles/tsparticles/commit/24c9095dcc61ac0d68544078f2137e473108139b))
- added nuxt 3 wrapper ([0651770](https://github.com/tsparticles/tsparticles/commit/06517700e8a15d3274fcedead040721b90654dd4))
- improving other wrappers to make them similar to React, Vue and Angular ones ([4dccf8e](https://github.com/tsparticles/tsparticles/commit/4dccf8eb0fe4ac29f8240673c77e0701cdbd15b1))
- improving other wrappers to make them similar to React, Vue and Angular ones ([c0df8d3](https://github.com/tsparticles/tsparticles/commit/c0df8d3f8158aa3920e459e082fdb187879b461b))
- improving other wrappers to make them similar to React, Vue and Angular ones ([aee371e](https://github.com/tsparticles/tsparticles/commit/aee371eb4f879899bd4fc7b9d8e6957a88637c36))
- improving other wrappers to make them similar to React, Vue and Angular ones ([0260cbf](https://github.com/tsparticles/tsparticles/commit/0260cbf8d869657168d298b3dca2d9a4a0f72a3b))
- improving other wrappers to make them similar to React, Vue and Angular ones ([e0c9230](https://github.com/tsparticles/tsparticles/commit/e0c9230b751d3a86b8f4eccf10b3660a0a7ddb91))
- improving other wrappers to make them similar to React, Vue and Angular ones ([981e896](https://github.com/tsparticles/tsparticles/commit/981e896329951c6cdebfeba2406a68278c373996))
- improving other wrappers to make them similar to React, Vue and Angular ones ([57783e0](https://github.com/tsparticles/tsparticles/commit/57783e01c0ebab76d6392db555fb9b2afe53b582))
- improving other wrappers to make them similar to React, Vue and Angular ones ([609bc97](https://github.com/tsparticles/tsparticles/commit/609bc970e466fba7805db83466c9e2445852f191))
- new destroy mode: explode ([a7ab84c](https://github.com/tsparticles/tsparticles/commit/a7ab84c2618eb3e17d0c801267406248a7d4a2e6))
- **nx-cloud:** setup nx cloud workspace ([a49964d](https://github.com/tsparticles/tsparticles/commit/a49964d835d53ca94060f6f6a24fd5c16d8aa565))
- **nx-cloud:** setup nx cloud workspace ([02e4235](https://github.com/tsparticles/tsparticles/commit/02e4235949ab01295c0aed7803e404ccea6f7b5a))
- seen working Vue3 package after updates and merge back ([bb2b01a](https://github.com/tsparticles/tsparticles/commit/bb2b01a25780662a7325d3990695db97610a5148))
- update to the recent recommendations for solid-js ([264333b](https://github.com/tsparticles/tsparticles/commit/264333bddd753dce3fa97ed6d8d0a83c10e8f5f6))
- vue2, vue3, nuxt2, nuxt3, nuxt4 wrappers are working ([9271928](https://github.com/tsparticles/tsparticles/commit/9271928b3056c7ad75a5f9a8ad5affa18f641c13))

## [3.1.1](https://github.com/tsparticles/tsparticles/compare/v3.4.0...v3.1.1) (2024-05-26)

### Bug Fixes

- **deps:** update angular monorepo ([0df2410](https://github.com/tsparticles/tsparticles/commit/0df2410d75e7a5b44766f44cf81c1d38478b33a9))
- **deps:** update babel monorepo ([e21c59d](https://github.com/tsparticles/tsparticles/commit/e21c59de21d1e0ef219db1d2ae3c448fcd2adc39))
- **deps:** update commitlint monorepo to v18 ([eb61347](https://github.com/tsparticles/tsparticles/commit/eb613471961d96cd580ef4f89cf1464083842426))
- **deps:** update commitlint monorepo to v19.0.3 ([816520c](https://github.com/tsparticles/tsparticles/commit/816520ceabf6de23d042c275b0810bdb4af4214c))
- **deps:** update commitlint monorepo to v19.1.0 ([e351457](https://github.com/tsparticles/tsparticles/commit/e351457871da82f657cf5a59886433fd4d7257ef))
- **deps:** update dependency @babel/core to v7.24.0 ([1cc4c6b](https://github.com/tsparticles/tsparticles/commit/1cc4c6b2880c15660226c436a11df286a9d104be))
- **deps:** update dependency @babel/core to v7.24.3 ([fbf85b1](https://github.com/tsparticles/tsparticles/commit/fbf85b10628d252df59c5b8d384feb74a9cb3c65))
- **deps:** update dependency @commitlint/cli to v19.2.0 ([fa3e0d6](https://github.com/tsparticles/tsparticles/commit/fa3e0d6cddca6afaa6b2b3552875aa7ada0db95d))
- **deps:** update dependency @commitlint/cli to v19.2.1 ([7c4a79c](https://github.com/tsparticles/tsparticles/commit/7c4a79c10097f839280964ea835ae63564a97716))
- **deps:** update dependency @testing-library/jest-dom to v6 ([ba7f6c0](https://github.com/tsparticles/tsparticles/commit/ba7f6c08f5373eaf83838ba579c4a755353ac6b4))
- **deps:** update dependency @tsparticles/cli to v2.3.3 ([7891b84](https://github.com/tsparticles/tsparticles/commit/7891b842c1962bffbb47791e23f4b68aaa45f551))
- **deps:** update dependency @tsparticles/eslint-config to v2.3.0 ([9c76872](https://github.com/tsparticles/tsparticles/commit/9c76872e235129b36b9c6bd58c68c1703850a553))
- **deps:** update dependency @tsparticles/tsconfig to v2.3.0 ([2aa6ae8](https://github.com/tsparticles/tsparticles/commit/2aa6ae8b62e5bf0d5612cbc04521ede35d015a83))
- **deps:** update dependency @tsparticles/webpack-plugin to v2.3.0 ([c2f47dd](https://github.com/tsparticles/tsparticles/commit/c2f47dd7c4fe9bebeee19d6a74441d048e5d70e3))
- **deps:** update dependency @types/node to v20.11.24 ([c9ad2b0](https://github.com/tsparticles/tsparticles/commit/c9ad2b0ad6c8d465e74c97c6efef88456db9b74f))
- **deps:** update dependency @types/node to v20.11.25 ([168d6b7](https://github.com/tsparticles/tsparticles/commit/168d6b79cc334e2d3f6b57be4b5f44d46e67ab5c))
- **deps:** update dependency @types/node to v20.11.26 ([578a100](https://github.com/tsparticles/tsparticles/commit/578a100ac6a288678ce1b0f1e5e3c69414bffbb6))
- **deps:** update dependency @types/node to v20.12.2 ([32b30ef](https://github.com/tsparticles/tsparticles/commit/32b30ef2efdef8754ce5212588e737998775b770))
- **deps:** update dependency @types/node to v20.12.3 ([c497227](https://github.com/tsparticles/tsparticles/commit/c4972272c6b7c3bcb48c3c16291b520c67fef8e2))
- **deps:** update dependency husky to v9 ([d4437c3](https://github.com/tsparticles/tsparticles/commit/d4437c35bcb635f68d756133992d7fa1040d8aec))
- **deps:** update dependency husky to v9 ([c5e30ae](https://github.com/tsparticles/tsparticles/commit/c5e30aeaba611c9e8746d18e13a405a992396e04))
- **deps:** update dependency lerna to v8 ([123e2ac](https://github.com/tsparticles/tsparticles/commit/123e2ac5df7b8a6634fc048275960f56571bfa86))
- **deps:** update dependency lerna to v8 ([9274166](https://github.com/tsparticles/tsparticles/commit/92741664fecc4de46babb7bfd70341dd19fbec54))
- **deps:** update dependency lint-staged to v14 ([30c622d](https://github.com/tsparticles/tsparticles/commit/30c622d37c46ae5047950b88111e861e2cf8746a))
- **deps:** update dependency tsparticles to v2.12.0 ([f43c209](https://github.com/tsparticles/tsparticles/commit/f43c209bdc88d8a34e5d5e5ae99544dd741af9e1))
- **deps:** update dependency typedoc to ^0.25.0 ([70b9671](https://github.com/tsparticles/tsparticles/commit/70b9671a08deec7be5b8d098de8fb2ad4bb728e4))
- **deps:** update dependency typedoc to v0.25.11 ([9701402](https://github.com/tsparticles/tsparticles/commit/97014027eceab5403dfffa0629c4650e9690f893))
- **deps:** update dependency typedoc to v0.25.12 ([f39d717](https://github.com/tsparticles/tsparticles/commit/f39d71735d8f324f3fcec415250f63b4b3be5795))
- **deps:** update dependency typedoc-plugin-coverage to v3.1.1 ([c7dfc07](https://github.com/tsparticles/tsparticles/commit/c7dfc07b66c233e2c981e57c787a4b4282f67061))
- **deps:** update dependency typescript to v5.4.2 ([e97831a](https://github.com/tsparticles/tsparticles/commit/e97831afcc4f8cae81e5b905e66cda12e2936636))
- **deps:** update dependency typescript to v5.4.3 ([2fb2b2e](https://github.com/tsparticles/tsparticles/commit/2fb2b2e0012ca496bd04536594cf5cab0ccf41f0))
- **deps:** update dependency typescript to v5.4.4 ([ca07bb6](https://github.com/tsparticles/tsparticles/commit/ca07bb68af7bb5b704f5f01c60d6699373dbf355))
- **deps:** update dependency typescript to v5.4.5 ([3db39b7](https://github.com/tsparticles/tsparticles/commit/3db39b7f58829122a17aafd0d9508a85906191ad))
- **deps:** update dependency web-vitals to v3.5.2 ([ba991b0](https://github.com/tsparticles/tsparticles/commit/ba991b038c2209e8860f21b7ee69478eb439ec65))
- **deps:** update dependency webpack to v5.91.0 ([1975113](https://github.com/tsparticles/tsparticles/commit/1975113d88195047e8e5f476b9577883330ed708))
- **deps:** update react monorepo ([13e132d](https://github.com/tsparticles/tsparticles/commit/13e132d2e0a67cbc4bc9b9bb383182d53cb01a4b))
- **deps:** update typescript-eslint monorepo to v7.1.1 ([0817507](https://github.com/tsparticles/tsparticles/commit/08175078348c2bc94fc066ee54c1a36812b22288))
- **deps:** update typescript-eslint monorepo to v7.2.0 ([1052876](https://github.com/tsparticles/tsparticles/commit/1052876309c18c3aac56cc2e890d12524afca1a8))
- **deps:** update typescript-eslint monorepo to v7.4.0 ([378c9d4](https://github.com/tsparticles/tsparticles/commit/378c9d4f5558b0b9e0ba1a1b40eeea402a0372a1))
- **deps:** update typescript-eslint monorepo to v7.5.0 ([f649391](https://github.com/tsparticles/tsparticles/commit/f6493917b03e7fb2951e37d8eaae1f52c075af66))
- **deps:** update typescript-eslint monorepo to v7.6.0 ([5ac13c5](https://github.com/tsparticles/tsparticles/commit/5ac13c54e70a0337a3039831996877002263ed78))
- **example:** clean up Nuxt example & fix type-checking ([4a93b5d](https://github.com/tsparticles/tsparticles/commit/4a93b5d1346ee7e88d625afbc5aa785340dd371c))
- **example:** clean up Vite example and remove dead code ([7064feb](https://github.com/tsparticles/tsparticles/commit/7064feb638a503a0bb158c49d0a76d16142bede2))
- **example:** disable SSR for Nuxt plugin ([55980f1](https://github.com/tsparticles/tsparticles/commit/55980f12947b43712070e6d36d1a51425e8cf23d))
- **example:** remove console#log ([e537e3a](https://github.com/tsparticles/tsparticles/commit/e537e3ae2fb2fbc101f6ef18f2f5dec518407f34))
- **example:** remove console#log ([a89474a](https://github.com/tsparticles/tsparticles/commit/a89474a7c67ba8e6429c38499b7f4b8621280a87))
- **example:** remove toRaw ([f74d07d](https://github.com/tsparticles/tsparticles/commit/f74d07d4919b1a17be96cd54fd343a460c86cf4d))
- **example:** use proper types ([17ff54e](https://github.com/tsparticles/tsparticles/commit/17ff54ecb331ac260892fb5a559dd1d34ef3fc92))
- **example:** use type declaration ([eee2cc8](https://github.com/tsparticles/tsparticles/commit/eee2cc8782a275f0bf771a6ed7b2b3be5bf87e85))
- fixed component, it was refreshing infinite times for a bug. now it works perfectly ([4ef5e81](https://github.com/tsparticles/tsparticles/commit/4ef5e8197f1364e3a62c8262ae04c9272457047a))
- fixed issue with component update ([e674d8a](https://github.com/tsparticles/tsparticles/commit/e674d8abdec99dd80ad589109b9c0bc411909e46))
- fixed some load functions, the order wasn't right ([03842e7](https://github.com/tsparticles/tsparticles/commit/03842e769222020110a8a62336ef16992f20d088))
- library ([a3b3980](https://github.com/tsparticles/tsparticles/commit/a3b3980d208293cdbefb4eb00e5296444edc5c44))
- made container parameter in loaded function optional ([8bfd8a4](https://github.com/tsparticles/tsparticles/commit/8bfd8a4b6b514a68fd06710aa69d9633a9c76d4d))
- Remove particleInit event listening when a component is destroyed ([c90d66f](https://github.com/tsparticles/tsparticles/commit/c90d66ff1b4380c2e9c22893af2329c060e0bdda))
- removed unnecessary ! ([8b5a275](https://github.com/tsparticles/tsparticles/commit/8b5a27586d0619635f57c77c102ac036ad32668e))
- update imports to new directory ([6502305](https://github.com/tsparticles/tsparticles/commit/6502305570b98d0d18a234cc6784f236afa1811d))
- use event syntax for particlesLoaded ([5b4de3a](https://github.com/tsparticles/tsparticles/commit/5b4de3a411ede58c00517cf72fbab5bd5acfb882))

### Features

- added particles setup function (name not definitive), updated to v3 ([e164c66](https://github.com/tsparticles/tsparticles/commit/e164c669b515d30057059ef8f7a8d35ff562b5e3))
- added service for initializing particles plugins ([c26e9f2](https://github.com/tsparticles/tsparticles/commit/c26e9f2caa2038e652f2967a38ac26c6b5264a49))
- changed bundles loading method, no more preloading plugins ([e59a41a](https://github.com/tsparticles/tsparticles/commit/e59a41a9dd59ad666f156fb114c06ddb44b46f07))
- completed transition to v3 ([a6af1b6](https://github.com/tsparticles/tsparticles/commit/a6af1b64e72361ba3ed349ff2d218656c247e9de))
- converted component to hooks API, closes [#49](https://github.com/tsparticles/tsparticles/issues/49) ([4a9eaa0](https://github.com/tsparticles/tsparticles/commit/4a9eaa018052e244ed217446e8b56cb8dfc582ed))
- improving init function for v3 ([24a83a0](https://github.com/tsparticles/tsparticles/commit/24a83a043c552dad4fa42ced026367698fe73da3))
- migrated to v3 ([4ea00d8](https://github.com/tsparticles/tsparticles/commit/4ea00d85fae4df8c1ae124071f017c8b455a8c98))
- migrated to v3 ([d6f1e64](https://github.com/tsparticles/tsparticles/commit/d6f1e6481c02b9ad835fd5b9b85ae1570ee89bac))
- migrated to v3, used new init structure ([bee139b](https://github.com/tsparticles/tsparticles/commit/bee139bd3466725681212a5d662060cd2f1b3dc2))
- preparing v3 ([7d7b0b9](https://github.com/tsparticles/tsparticles/commit/7d7b0b9e78894a19ce9e064c1ea05260f1d7e4e8))
- Updated apps/ionic-demo/src/polyfills.ts ([07b3041](https://github.com/tsparticles/tsparticles/commit/07b3041718e204e3d4b332b25d0c34cb75e5119b))
- updated for v3 ([104d08b](https://github.com/tsparticles/tsparticles/commit/104d08b5d9161e5c955eb317f8431d7d62992b8e))
- updated for v3 ([c49ca9f](https://github.com/tsparticles/tsparticles/commit/c49ca9f1aec1f7ddaa0de7806291a5c4c78eb848))
- updated to v3, needs new initialization function to replace particlesInit ([404d847](https://github.com/tsparticles/tsparticles/commit/404d847673d7d6d830b8ecf9433e4bd468a475fd))
- updates for v3 ([c62d3d3](https://github.com/tsparticles/tsparticles/commit/c62d3d30dfcc5307490fb15f2ed132b36036f252))
- working on riot updates to v3 ([65bb7b7](https://github.com/tsparticles/tsparticles/commit/65bb7b768e8443786b5c2c3219a3e6b1e6bea240))

## [2.12.2](https://github.com/tsparticles/tsparticles/compare/v2.12.1...v2.12.2) (2023-08-11)

### Bug Fixes

- **deps:** update angular monorepo to ~16.2.0 ([c94af32](https://github.com/tsparticles/tsparticles/commit/c94af3266705e56cdd68fd9709882f97bf0a95a1))
- **deps:** update dependency eslint-config-prettier to v9 ([c6ba232](https://github.com/tsparticles/tsparticles/commit/c6ba232b328f3340b001f5b250c369030c91f66b))
- **deps:** update dependency eslint-config-prettier to v9 ([351c2a6](https://github.com/tsparticles/tsparticles/commit/351c2a6a927192afcc3acb8a81937fc3da19d494))
- **deps:** update dependency lerna to v7 ([7ac4d15](https://github.com/tsparticles/tsparticles/commit/7ac4d15cd9a9f8f494da28f3e1c4f657a5719b38))
- fixed issue with component update ([7043e2c](https://github.com/tsparticles/tsparticles/commit/7043e2c5ec615a4c37f558716ece80b366ab696e))

### Features

- added squares preset ([fbeafea](https://github.com/tsparticles/tsparticles/commit/fbeafeae2261b7c9ce3f7cc1f1d690ac68806542))

## [2.12.1](https://github.com/tsparticles/tsparticles/compare/v2.12.0...v2.12.1) (2023-08-04)

### Bug Fixes

- changed deep equal library, the previous one had a bug for circular objects and freezed all ([ccb5f12](https://github.com/tsparticles/tsparticles/commit/ccb5f124a69ce622fe591fc8944015da64f8f799))
- **deps:** bump @babel/core from 7.20.5 to 7.20.7 ([a362fb7](https://github.com/tsparticles/tsparticles/commit/a362fb740242cf23528b78d24e2ba82139ab1fe1))
- **deps:** bump actions/cache from 2.1.4 to 3.0.2 ([3fb65d4](https://github.com/tsparticles/tsparticles/commit/3fb65d4b6b6b88a15f833be8ee07362d3e406e9b))
- **deps:** bump actions/cache from 3.0.10 to 3.0.11 ([c1fa634](https://github.com/tsparticles/tsparticles/commit/c1fa634ee44921afa2c9dc7900bde14e37cc03e4))
- **deps:** bump actions/cache from 3.0.11 to 3.2.0 ([79678df](https://github.com/tsparticles/tsparticles/commit/79678df2c03a41d84df84c2b8640c0406c1c23a7))
- **deps:** bump actions/cache from 3.0.11 to 3.2.0 ([2fab42b](https://github.com/tsparticles/tsparticles/commit/2fab42becaa5548f0c3b785497b1c6f7f78e2ec8))
- **deps:** bump actions/cache from 3.0.2 to 3.0.11 ([7e7ae88](https://github.com/tsparticles/tsparticles/commit/7e7ae8899a4c2cb020877e18cab2b4602b51dc70))
- **deps:** bump actions/cache from 3.0.2 to 3.0.3 ([897ae93](https://github.com/tsparticles/tsparticles/commit/897ae932abe58315068b6b352a51297281de5b13))
- **deps:** bump actions/cache from 3.0.3 to 3.0.4 ([d38b793](https://github.com/tsparticles/tsparticles/commit/d38b793df6fc79a15247c537ed83ddb7fccc4273))
- **deps:** bump actions/cache from 3.0.4 to 3.0.5 ([e129732](https://github.com/tsparticles/tsparticles/commit/e1297324920be604591cdb5f25b3acc5910ba78b))
- **deps:** bump actions/cache from 3.0.5 to 3.0.6 ([173fd22](https://github.com/tsparticles/tsparticles/commit/173fd227f2fd45e36da975da382c99153a9f464a))
- **deps:** bump actions/cache from 3.0.6 to 3.0.7 ([6f486d3](https://github.com/tsparticles/tsparticles/commit/6f486d31efb78b445773d2ed4bd872097b2e889a))
- **deps:** bump actions/cache from 3.0.7 to 3.0.8 ([ad5fd2f](https://github.com/tsparticles/tsparticles/commit/ad5fd2f871075224565c8416d058dc206a1c1e58))
- **deps:** bump actions/cache from 3.0.8 to 3.0.9 ([7b8a794](https://github.com/tsparticles/tsparticles/commit/7b8a794f42e5c1fa7a98951efc83a5c5de6a9840))
- **deps:** bump actions/cache from 3.0.9 to 3.0.10 ([6b267d3](https://github.com/tsparticles/tsparticles/commit/6b267d3c41e77e88e7403283ddeea3fbe4f82b28))
- **deps:** bump actions/cache from 3.2.0 to 3.2.1 ([7f17cca](https://github.com/tsparticles/tsparticles/commit/7f17ccaced1ede77f88310923cf6dd561e1b1a0f))
- **deps:** bump actions/cache from 3.2.0 to 3.2.1 ([2f04b1d](https://github.com/tsparticles/tsparticles/commit/2f04b1d4f8b471193f260c4208bc9aaef4aa815a))
- **deps:** bump actions/cache from 3.2.1 to 3.2.2 ([1a6a6c0](https://github.com/tsparticles/tsparticles/commit/1a6a6c0c6f7fa716a9ac3e5cb2b9e91090de429b))
- **deps:** bump actions/cache from 3.2.1 to 3.2.2 ([4b380bb](https://github.com/tsparticles/tsparticles/commit/4b380bbba7f08f0d62e7f91a3799b1445ab92eb8))
- **deps:** bump actions/setup-node from 2.1.5 to 3.2.0 ([53d15fb](https://github.com/tsparticles/tsparticles/commit/53d15fb99dcc7811dfc5fae9c791558d8a97f85a))
- **deps:** bump actions/setup-node from 3.2.0 to 3.3.0 ([0dd5c83](https://github.com/tsparticles/tsparticles/commit/0dd5c8386e9a31efe05ecf929c8a959bf9eebd52))
- **deps:** bump actions/setup-node from 3.2.0 to 3.5.1 ([fece798](https://github.com/tsparticles/tsparticles/commit/fece79840f9c772f41958ff302dd16fa9dcbc2c8))
- **deps:** bump actions/setup-node from 3.3.0 to 3.4.0 ([a5fdbb3](https://github.com/tsparticles/tsparticles/commit/a5fdbb36010b54548997e6fd950166995863aedf))
- **deps:** bump actions/setup-node from 3.4.0 to 3.4.1 ([88bf7f6](https://github.com/tsparticles/tsparticles/commit/88bf7f65ba8d5ae60b4a459f67754bcfff005484))
- **deps:** bump actions/setup-node from 3.4.1 to 3.5.0 ([cff624d](https://github.com/tsparticles/tsparticles/commit/cff624d55a20fedd7df5b0d45eeda35f750459b0))
- **deps:** bump actions/setup-node from 3.5.0 to 3.5.1 ([28d3cb3](https://github.com/tsparticles/tsparticles/commit/28d3cb322451a65cf4facc39a40404504f883c3a))
- **deps:** bump core-js from 3.22.5 to 3.22.6 ([0564d90](https://github.com/tsparticles/tsparticles/commit/0564d907ed9d81a95cbafcc0f8a2e3a625e89dc3))
- **deps:** bump core-js from 3.22.6 to 3.22.7 ([6e2e8b7](https://github.com/tsparticles/tsparticles/commit/6e2e8b762fe42d96a8ea6316422f2a559dff7b8b))
- **deps:** bump core-js from 3.22.7 to 3.22.8 ([ef22f1f](https://github.com/tsparticles/tsparticles/commit/ef22f1f0270fe21692897dbf7ee2c3962049f697))
- **deps:** bump core-js from 3.22.8 to 3.23.0 ([cfc8a04](https://github.com/tsparticles/tsparticles/commit/cfc8a041b076d0d8e959c284fd88c5d6701e8eb5))
- **deps:** bump core-js from 3.23.0 to 3.23.1 ([d1e9b9e](https://github.com/tsparticles/tsparticles/commit/d1e9b9efd51575d2a9c32102394062cb9295e25c))
- **deps:** bump core-js from 3.23.1 to 3.23.2 ([94102a5](https://github.com/tsparticles/tsparticles/commit/94102a5a1731af4639316a36a04ec9a172a8ac55))
- **deps:** bump core-js from 3.23.2 to 3.23.3 ([bb577b8](https://github.com/tsparticles/tsparticles/commit/bb577b8da60b8f4b3cfa0d4fd1c7a23cc2a76405))
- **deps:** bump core-js from 3.23.3 to 3.23.4 ([e7d1030](https://github.com/tsparticles/tsparticles/commit/e7d103067d952e17397c5e50e5a756ad8d1b1726))
- **deps:** bump core-js from 3.23.4 to 3.23.5 ([3179449](https://github.com/tsparticles/tsparticles/commit/3179449d3295a5ec2bd3679efb0f708653ff9599))
- **deps:** bump core-js from 3.23.5 to 3.24.0 ([d778669](https://github.com/tsparticles/tsparticles/commit/d778669ea1379cbda67691a35f9eb25bcdc5a22c))
- **deps:** bump core-js from 3.24.0 to 3.24.1 ([812a1ad](https://github.com/tsparticles/tsparticles/commit/812a1ad14ef41491a423c39e756c4aa0cf200f7f))
- **deps:** bump core-js from 3.24.1 to 3.25.0 ([9edaafa](https://github.com/tsparticles/tsparticles/commit/9edaafa7c0a6cdc828e67b7de515e50b792557f1))
- **deps:** bump core-js from 3.25.0 to 3.25.1 ([99c60fa](https://github.com/tsparticles/tsparticles/commit/99c60faf13cd63960b475d2aa2d5deebaa17562b))
- **deps:** bump core-js from 3.25.1 to 3.25.2 ([9c8189f](https://github.com/tsparticles/tsparticles/commit/9c8189f3b5cbdee4019a3d158f8da737db3ec7bc))
- **deps:** bump core-js from 3.25.2 to 3.25.3 ([21fa47b](https://github.com/tsparticles/tsparticles/commit/21fa47bd3871de8937bdca8017288f13fa21ab17))
- **deps:** bump core-js from 3.25.3 to 3.25.4 ([359145b](https://github.com/tsparticles/tsparticles/commit/359145be1d3ecbd853df1a87e5b17ba38c53eb5f))
- **deps:** bump core-js from 3.25.4 to 3.25.5 ([e51b3b9](https://github.com/tsparticles/tsparticles/commit/e51b3b9fa90917e4721d41725df463cf97b67421))
- **deps:** bump core-js from 3.25.5 to 3.26.0 ([25f5910](https://github.com/tsparticles/tsparticles/commit/25f5910d48956081088558cf70c2113d56dd6cde))
- **deps:** bump core-js from 3.26.0 to 3.26.1 ([ff5c20d](https://github.com/tsparticles/tsparticles/commit/ff5c20d5a30eaa9b463405f3ceae03d98ecda62f))
- **deps:** bump core-js from 3.26.1 to 3.27.0 ([b520304](https://github.com/tsparticles/tsparticles/commit/b52030446e9954f13d6c8c0d3a03e0cf13c523c9))
- **deps:** bump eslint from 8.29.0 to 8.30.0 ([6d9d085](https://github.com/tsparticles/tsparticles/commit/6d9d0856c62b643b8d6e159d9b09ba06053c9867))
- **deps:** bump particles.vue from 3.0.6 to 3.1.0 ([6fbbffd](https://github.com/tsparticles/tsparticles/commit/6fbbffdb11c0550902a6e188da43ea1b8b1d9bd7))
- **deps:** bump particles.vue from 3.1.0 to 3.1.3 ([80a7633](https://github.com/tsparticles/tsparticles/commit/80a7633de9393f0b6875a8999c85ba0e2f2d1115))
- **deps:** bump particles.vue from 3.1.3 to 3.1.4 ([f5a9efd](https://github.com/tsparticles/tsparticles/commit/f5a9efd33ddc10e61a71820a3a066c1cb18d81af))
- **deps:** bump particles.vue from 3.1.4 to 3.2.0 ([1e7f29c](https://github.com/tsparticles/tsparticles/commit/1e7f29c72f0e5ee7cd3a3331a6ea898d66a91fec))
- **deps:** bump particles.vue from 3.2.0 to 3.2.1 ([b29654b](https://github.com/tsparticles/tsparticles/commit/b29654b92aed8eaeddd01de37d338f6e131b6ce4))
- **deps:** bump particles.vue from 3.2.1 to 3.2.2 ([f562dbc](https://github.com/tsparticles/tsparticles/commit/f562dbc470c77ff354a992e89eeb8422810a0e8d))
- **deps:** bump particles.vue from 3.2.2 to 3.2.3 ([20738b0](https://github.com/tsparticles/tsparticles/commit/20738b0cb7569b0992e9ef39f8d2ae5c72bdf58a))
- **deps:** bump particles.vue from 3.2.3 to 3.2.4 ([b5c4175](https://github.com/tsparticles/tsparticles/commit/b5c4175fd82ee111c33f413f61ed3db223838b7e))
- **deps:** bump particles.vue from 3.2.4 to 3.3.1 ([9b1280c](https://github.com/tsparticles/tsparticles/commit/9b1280c7921531345b971a97bf714af5fe2b7bc5))
- **deps:** bump particles.vue from 3.3.1 to 3.3.2 ([096bbd0](https://github.com/tsparticles/tsparticles/commit/096bbd047952b4cfcad59b774ccc44ee8c9f7c2c))
- **deps:** bump particles.vue from 3.3.2 to 3.3.3 ([211ea9f](https://github.com/tsparticles/tsparticles/commit/211ea9fd987df0b8f5aefc8bbf687796c060b9ee))
- **deps:** bump particles.vue from 3.3.3 to 3.5.3 ([222b8cb](https://github.com/tsparticles/tsparticles/commit/222b8cb08b44ce71e44dadb885983a18696e5b4c))
- **deps:** bump prettier from 2.8.0 to 2.8.1 ([1dccbc0](https://github.com/tsparticles/tsparticles/commit/1dccbc099d87abe3d282dccd8282ca62e25f0bcd))
- **deps:** bump tsparticles from 2.0.6 to 2.1.0 ([692f85c](https://github.com/tsparticles/tsparticles/commit/692f85c0011f3195bdd931b827f27a1b17d657b7))
- **deps:** bump tsparticles from 2.1.0 to 2.1.3 ([0af0da4](https://github.com/tsparticles/tsparticles/commit/0af0da442c9a5ad992ccab8b10957c8726be5e99))
- **deps:** bump tsparticles from 2.1.3 to 2.1.4 ([a9b4b0a](https://github.com/tsparticles/tsparticles/commit/a9b4b0a4a13eddf7c0e29960662b8ddcf705fd0f))
- **deps:** bump tsparticles from 2.1.4 to 2.2.0 ([19cd8a8](https://github.com/tsparticles/tsparticles/commit/19cd8a8077615387b3bbdd94bf626d7dbfd6c9de))
- **deps:** bump tsparticles from 2.2.0 to 2.2.1 ([25d24d8](https://github.com/tsparticles/tsparticles/commit/25d24d8cfb88301394887101d6262a90c0d36a56))
- **deps:** bump tsparticles from 2.2.1 to 2.2.2 ([cf7a242](https://github.com/tsparticles/tsparticles/commit/cf7a242b2a4af76f88425b3dae4e5f4e8323c31b))
- **deps:** bump tsparticles from 2.2.2 to 2.2.3 ([f331367](https://github.com/tsparticles/tsparticles/commit/f3313674aeccc77d32c9458038ed7f56853d36e7))
- **deps:** bump tsparticles from 2.2.3 to 2.2.4 ([58612c3](https://github.com/tsparticles/tsparticles/commit/58612c351995978991977c857e30e1b8987ff396))
- **deps:** bump tsparticles from 2.2.4 to 2.3.0 ([020211f](https://github.com/tsparticles/tsparticles/commit/020211fff4ccc0b82833ca8cd54a312a5bc3e535))
- **deps:** bump tsparticles from 2.3.0 to 2.3.1 ([ae55e27](https://github.com/tsparticles/tsparticles/commit/ae55e27022ab9fcb82095c348773dfa3e467c9dd))
- **deps:** bump tsparticles from 2.3.1 to 2.3.2 ([050e22e](https://github.com/tsparticles/tsparticles/commit/050e22e1909fefbf85048c6c8c1cd92ddf7a0430))
- **deps:** bump tsparticles from 2.3.2 to 2.3.4 ([e6fab09](https://github.com/tsparticles/tsparticles/commit/e6fab09052afa99c35f940ed1157a42c2332b780))
- **deps:** bump tsparticles from 2.3.4 to 2.4.0 ([c61abf1](https://github.com/tsparticles/tsparticles/commit/c61abf17085ff9b53d499e728a2b9f3e794e1c1f))
- **deps:** bump tsparticles from 2.4.0 to 2.5.1 ([54df3f7](https://github.com/tsparticles/tsparticles/commit/54df3f73ed9ac48403035c70cd3e87eedcca9f4b))
- **deps:** bump tsparticles from 2.5.1 to 2.5.3 ([eabe3d5](https://github.com/tsparticles/tsparticles/commit/eabe3d520fcf96feb1a8633180cf993e11656af3))
- **deps:** bump vue and vue-template-compiler ([1b8636f](https://github.com/tsparticles/tsparticles/commit/1b8636f084aec753238ed6022066b3797b8f5a6e))
- **deps:** bump vue and vue-template-compiler ([a419536](https://github.com/tsparticles/tsparticles/commit/a41953664e7a057ec8b83114df756b0fba86de4b))
- **deps:** bump vue and vue-template-compiler ([8cc402a](https://github.com/tsparticles/tsparticles/commit/8cc402af394bb38c4ba946c1e86127eab50d6c3c))
- **deps:** bump vue and vue-template-compiler ([85b6cbc](https://github.com/tsparticles/tsparticles/commit/85b6cbc50fd2726bc97bab6170762810a6e3b2a7))
- **deps:** bump vue and vue-template-compiler ([058473e](https://github.com/tsparticles/tsparticles/commit/058473e4be248a8032cc9fd6352d950f30a520c8))
- **deps:** bump vue-server-renderer from 2.6.14 to 2.7.0 ([cd215da](https://github.com/tsparticles/tsparticles/commit/cd215dab68fe50f87821a8d4c2094d7ed806cfb9))
- **deps:** bump vue-server-renderer from 2.7.0 to 2.7.2 ([76a28b7](https://github.com/tsparticles/tsparticles/commit/76a28b742be880eb49039abb520c2da7b3250183))
- **deps:** bump vue-server-renderer from 2.7.10 to 2.7.12 ([0a17349](https://github.com/tsparticles/tsparticles/commit/0a17349b29a48fa5f394ec2ca88390b34d20af29))
- **deps:** bump vue-server-renderer from 2.7.12 to 2.7.13 ([c2b0e29](https://github.com/tsparticles/tsparticles/commit/c2b0e29a3d903233975f10ad86557ce0e0a67efc))
- **deps:** bump vue-server-renderer from 2.7.13 to 2.7.14 ([58f7c1a](https://github.com/tsparticles/tsparticles/commit/58f7c1aeced7ab0801ecf9cebd57fe89cffff33b))
- **deps:** bump vue-server-renderer from 2.7.2 to 2.7.3 ([40a824c](https://github.com/tsparticles/tsparticles/commit/40a824cb2424429181ecdf942a40c35b8b144ba1))
- **deps:** bump vue-server-renderer from 2.7.3 to 2.7.4 ([7df2736](https://github.com/tsparticles/tsparticles/commit/7df2736a0610c68edb196e88ad527d978a791182))
- **deps:** bump vue-server-renderer from 2.7.4 to 2.7.5 ([ebec567](https://github.com/tsparticles/tsparticles/commit/ebec567bc36ee2331b61c8ebe44543d07b69785a))
- **deps:** bump vue-server-renderer from 2.7.5 to 2.7.7 ([5a08a70](https://github.com/tsparticles/tsparticles/commit/5a08a707c3e94164cb8a080240e2c418c691258d))
- **deps:** bump vue-server-renderer from 2.7.7 to 2.7.8 ([6976e98](https://github.com/tsparticles/tsparticles/commit/6976e98fea490ac6f7880fa5af86823b2ad20b5b))
- **deps:** bump vue-server-renderer from 2.7.8 to 2.7.9 ([febcb9a](https://github.com/tsparticles/tsparticles/commit/febcb9af45acc37d97cad1fd255eafd0e7f80d77))
- **deps:** bump vue-server-renderer from 2.7.9 to 2.7.10 ([8df98de](https://github.com/tsparticles/tsparticles/commit/8df98de7094f30b1654e21a859122e8c870680d8))
- **deps:** bump webpack from 4.46.0 to 5.72.1 ([eb21e86](https://github.com/tsparticles/tsparticles/commit/eb21e86cb16d00bba6567fe6f3126c48e04f69ee))
- **deps:** bump webpack from 5.72.1 to 5.73.0 ([e39f034](https://github.com/tsparticles/tsparticles/commit/e39f034a8dd2fa9efe2c04ec8d6d900ae37ee9f8))
- **deps:** bump webpack from 5.73.0 to 5.74.0 ([8755771](https://github.com/tsparticles/tsparticles/commit/8755771793efc35976a9b9f20de773590aa60256))
- **deps:** bump webpack from 5.74.0 to 5.75.0 ([992668c](https://github.com/tsparticles/tsparticles/commit/992668ccf0d561137900ac52bd95957794b8edcd))
- **deps:** update angular monorepo ([7734c62](https://github.com/tsparticles/tsparticles/commit/7734c62fa1f0dba72675296a58b5f9e99f45c790))
- **deps:** update angular monorepo to ~15.2.0 ([d9cc057](https://github.com/tsparticles/tsparticles/commit/d9cc0579949f025c7be095b92abb121f2f450036))
- **deps:** update angular monorepo to v16 ([ca8f4e4](https://github.com/tsparticles/tsparticles/commit/ca8f4e47c4476a5f4548ad25f365f56caa7ce912))
- **deps:** update dependency @capacitor/app to v5 ([ad5a080](https://github.com/tsparticles/tsparticles/commit/ad5a0801b2ed8b46b460b8917cc3e288a00ad479))
- **deps:** update dependency @capacitor/haptics to v5 ([0754bb7](https://github.com/tsparticles/tsparticles/commit/0754bb766882db012719624947ce1e9c011db649))
- **deps:** update dependency @capacitor/keyboard to v5 ([9cb00ac](https://github.com/tsparticles/tsparticles/commit/9cb00ac7a584a24c5693ce3fbbe8257e6eed78a6))
- **deps:** update dependency @capacitor/status-bar to v5 ([303717a](https://github.com/tsparticles/tsparticles/commit/303717adbd7bdf51620cb4d6bee6204803b532e2))
- **deps:** update dependency @ionic/angular to v7 ([7650cd0](https://github.com/tsparticles/tsparticles/commit/7650cd010916947db786d20e5c9b7cac186f3523))
- **deps:** update dependency @ionic/core to v7 ([be06511](https://github.com/tsparticles/tsparticles/commit/be0651198bff6b15cd990abb532ab85cc98f0885))
- **deps:** update dependency @next/font to v13.2.1 ([05372e8](https://github.com/tsparticles/tsparticles/commit/05372e8b78d10b0e2e1360c046b6eb32c279389f))
- **deps:** update dependency @next/font to v13.2.3 ([abdded8](https://github.com/tsparticles/tsparticles/commit/abdded840c5e46cdc428a591ccf6448bd601bd63))
- **deps:** update dependency @next/font to v13.3.0 ([090176d](https://github.com/tsparticles/tsparticles/commit/090176de2b16bb7589241bf06fa40f92d0191f4c))
- **deps:** update dependency @next/font to v13.3.1 ([f4c94cb](https://github.com/tsparticles/tsparticles/commit/f4c94cb2a72dd32d947273dd8566bc459ec0876d))
- **deps:** update dependency @next/font to v13.3.3 ([d1b0ac6](https://github.com/tsparticles/tsparticles/commit/d1b0ac63010c6da4b1ba83ee3982b40e3e509a02))
- **deps:** update dependency @next/font to v13.3.4 ([47aa225](https://github.com/tsparticles/tsparticles/commit/47aa225f0e16ef70d6b721fe67472757e0f211da))
- **deps:** update dependency @next/font to v13.4.0 ([62caba7](https://github.com/tsparticles/tsparticles/commit/62caba7b5161e7ffd22298cff6efe0318928ee9e))
- **deps:** update dependency @next/font to v13.4.1 ([5b21bdb](https://github.com/tsparticles/tsparticles/commit/5b21bdb26fdcd00762cf5043ce6d3f025720462d))
- **deps:** update dependency @nuxtjs/eslint-module to v4 ([23aec60](https://github.com/tsparticles/tsparticles/commit/23aec600eab35cedabb171e574b913d511977fed))
- **deps:** update dependency @testing-library/react to v14 ([107b5c9](https://github.com/tsparticles/tsparticles/commit/107b5c9c76478bb6eb0ae9d1873f62beefc423a9))
- **deps:** update dependency @testing-library/user-event to v14 ([62043e2](https://github.com/tsparticles/tsparticles/commit/62043e22da2caefcbccc1dfa563aa01a2f6769b4))
- **deps:** update dependency ionicons to v7 ([b551ad4](https://github.com/tsparticles/tsparticles/commit/b551ad4e37685000063e0258190d9d1c5ef6dcc4))
- **deps:** update dependency lerna to v7 ([d0fb592](https://github.com/tsparticles/tsparticles/commit/d0fb5924c4fa87e47ee5ddf3cd2379c5456ceec8))
- **deps:** update dependency lerna to v7 ([e2bc4e9](https://github.com/tsparticles/tsparticles/commit/e2bc4e99262b43c48d6714f4892ada260de5f762))
- **deps:** update dependency lit-element to v3 ([7a45ba4](https://github.com/tsparticles/tsparticles/commit/7a45ba42b74aee5d31b1f50361e8cea6a122f6c5))
- **deps:** update dependency preact-render-to-string to v6 ([50d2e5f](https://github.com/tsparticles/tsparticles/commit/50d2e5fb2521592e12db43888a664cd65e8f5a39))
- **deps:** update dependency typedoc-plugin-missing-exports to v2 ([6105b14](https://github.com/tsparticles/tsparticles/commit/6105b1499e4c93b72f79b75017862f507efd2676))
- **deps:** update dependency web-vitals to v3 ([d3b48dc](https://github.com/tsparticles/tsparticles/commit/d3b48dcf6927778903314696c3b6b351d4eaed4f))
- **deps:** update dependency zone.js to ~0.13.0 ([9eaf8c1](https://github.com/tsparticles/tsparticles/commit/9eaf8c1e184fbe813e0f2ec4ed14d35c677bc8a3))
- fixed container link, closes [#34](https://github.com/tsparticles/tsparticles/issues/34) ([a1c206a](https://github.com/tsparticles/tsparticles/commit/a1c206af0f0245715b67b6a6eafd906c897acc8e))
- fixed issue with engine not loading correctly, closes: [#26](https://github.com/tsparticles/tsparticles/issues/26) ([94e5215](https://github.com/tsparticles/tsparticles/commit/94e521546b7ed008d7b980e999ca30d0ce3d49db))

### Features

- added fire property to trigger confetti fire ([ba64ff5](https://github.com/tsparticles/tsparticles/commit/ba64ff53130e0bbad18a3a4e4e2b19dc27d05020))
- added hyperscape preset ([5e07a70](https://github.com/tsparticles/tsparticles/commit/5e07a709a3cc022dd2952d052b858df04e7004e6))
- added init and loaded properties, this will fix issues [#2](https://github.com/tsparticles/tsparticles/issues/2) and [#5](https://github.com/tsparticles/tsparticles/issues/5) ([f97f17c](https://github.com/tsparticles/tsparticles/commit/f97f17cbce588fc0efee0c7026a43264dd2b1de6))
- added style attribute ([59da1e6](https://github.com/tsparticles/tsparticles/commit/59da1e6d992b5efbbd34f5769d26cb8973cc1b81))
- adding vue-particles tag ([8b12d56](https://github.com/tsparticles/tsparticles/commit/8b12d5654515d52729ea7902f5e16806ddd48422))
- preparing confetti and fireworks components ([a098d21](https://github.com/tsparticles/tsparticles/commit/a098d217f7f332bfef5bda4d6d846b762ee4aea3))
- updated templates to React 18 ([d9ae354](https://github.com/tsparticles/tsparticles/commit/d9ae354d71f245e85009c96007bd59df7bd422c8))

# [4.0.0-beta.11](https://github.com/tsparticles/tsparticles/compare/v4.0.0-beta.10...v4.0.0-beta.11) (2026-04-08)

**Note:** Version bump only for package @tsparticles/workspace

# [4.0.0-beta.10](https://github.com/tsparticles/tsparticles/compare/v4.0.0-beta.9...v4.0.0-beta.10) (2026-04-08)

**Note:** Version bump only for package @tsparticles/workspace

# [4.0.0-beta.9](https://github.com/tsparticles/tsparticles/compare/v4.0.0-beta.8...v4.0.0-beta.9) (2026-04-08)

### Bug Fixes

- improved palette stroke width type ([c34d2f3](https://github.com/tsparticles/tsparticles/commit/c34d2f33920f0287add7c01d0f93dbd7020e92f6))

# [4.0.0-beta.8](https://github.com/tsparticles/tsparticles/compare/v4.0.0-beta.7...v4.0.0-beta.8) (2026-04-07)

### Bug Fixes

- fixed publish script ([92a5c7e](https://github.com/tsparticles/tsparticles/commit/92a5c7e273480f13870aec8c0296106b9c926c7f))

# [4.0.0-beta.7](https://github.com/tsparticles/tsparticles/compare/v4.0.0-beta.6...v4.0.0-beta.7) (2026-04-07)

### Bug Fixes

- improved split color management ([d67a247](https://github.com/tsparticles/tsparticles/commit/d67a247c782f11c93679cd6d0d5e3218a2bacc13))
- improved split color management and offset handling ([7505e15](https://github.com/tsparticles/tsparticles/commit/7505e15732782e30742a983817bebaf516218df7))
- improved split color management and offset handling, and updateAnimation function ([754dd9e](https://github.com/tsparticles/tsparticles/commit/754dd9e91a63ce330816350765e9ec8c146aaf6a))
- small minor fixes ([e52179c](https://github.com/tsparticles/tsparticles/commit/e52179c71bab88d54f12006ee2a0c1dcffeb46ba))

### Features

- added palette support to particles options ([ee8f0ef](https://github.com/tsparticles/tsparticles/commit/ee8f0efbccee7d4a6b8387ff821c1a8b3a8a7b2a))

# [4.0.0-beta.6](https://github.com/tsparticles/tsparticles/compare/v4.0.0-beta.5...v4.0.0-beta.6) (2026-04-02)

### Bug Fixes

- fixed types in filter effect ([938ac27](https://github.com/tsparticles/tsparticles/commit/938ac27d755d1e921962027bc2e6ce64f43cbe4d))
- fixed types in filter effect ([3418e8c](https://github.com/tsparticles/tsparticles/commit/3418e8c4bdb59999b55965dd6be085b0cce24066))

### Features

- added filter effect ([29f8f68](https://github.com/tsparticles/tsparticles/commit/29f8f688a8a0397bb279bb7e92d367e20b00cd29))

# [4.0.0-beta.5](https://github.com/tsparticles/tsparticles/compare/v4.0.0-beta.4...v4.0.0-beta.5) (2026-04-02)

**Note:** Version bump only for package @tsparticles/workspace

# [4.0.0-beta.4](https://github.com/tsparticles/tsparticles/compare/v4.0.0-beta.3...v4.0.0-beta.4) (2026-04-02)

**Note:** Version bump only for package @tsparticles/workspace

# [4.0.0-beta.3](https://github.com/tsparticles/tsparticles/compare/v4.0.0-beta.2...v4.0.0-beta.3) (2026-04-02)

**Note:** Version bump only for package @tsparticles/workspace

# [4.0.0-beta.2](https://github.com/tsparticles/tsparticles/compare/v4.0.0-beta.1...v4.0.0-beta.2) (2026-04-02)

**Note:** Version bump only for package @tsparticles/workspace

# [4.0.0-beta.1](https://github.com/tsparticles/tsparticles/compare/v4.0.0-beta.0...v4.0.0-beta.1) (2026-03-31)

### Bug Fixes

- improved cannon and interactivity events ([b836a59](https://github.com/tsparticles/tsparticles/commit/b836a59e90afdc68b6307e8d37898e71b5881a21))
- improved cannon options loading ([8cfcc50](https://github.com/tsparticles/tsparticles/commit/8cfcc50f4375582b73ff79569a097aea8464c8c7))
- improved cannon vector draw ([5d55e8f](https://github.com/tsparticles/tsparticles/commit/5d55e8f22aa34939ac96a58ef9e1eb478f33e9f6))

### Features

- added cannon external interaction ([e133ab3](https://github.com/tsparticles/tsparticles/commit/e133ab35835b6411c0da1b151b046a36bcfd9ee1))

# [4.0.0-beta.0](https://github.com/tsparticles/tsparticles/compare/v4.0.0-alpha.28...v4.0.0-beta.0) (2026-03-19)

### Bug Fixes

- improved trail drawer outcome a bit ([4f5368f](https://github.com/tsparticles/tsparticles/commit/4f5368ff0b404a6c3a440b23020b2ba78eb8e17b))
- improved trail drawer outcome a bit ([90154ac](https://github.com/tsparticles/tsparticles/commit/90154acc3322bdc4c1f5d40eda1bea3688c2d60a))
- improved trail drawer performance a bit ([8a28709](https://github.com/tsparticles/tsparticles/commit/8a28709e00f524fcd65bd54d6194e60b9c60845d))
- reduced checks on trail drawing ([2cc5614](https://github.com/tsparticles/tsparticles/commit/2cc5614c96f0d8f8fa4b4a7c3f882df2778e4cf5))
- reduced checks on trail drawing ([c1201d2](https://github.com/tsparticles/tsparticles/commit/c1201d24560ed60b49b560ab1ac6950c0b074e58))

### Features

- added drag & drop interaction external (mouse click) ([87ac189](https://github.com/tsparticles/tsparticles/commit/87ac189240ded4d3055d145fa7453bc9c17b1d82))
- added momentum option to drag & drop interactor ([12d3696](https://github.com/tsparticles/tsparticles/commit/12d3696376d98c9000ff73cd518b1eae268a59b4))
- **roadmap:** replace roadmap with single drag-drop phase; add phase context ([47051de](https://github.com/tsparticles/tsparticles/commit/47051de07a088765929d530b3427b5bf2ffd7742))

# [4.0.0-alpha.28](https://github.com/tsparticles/tsparticles/compare/v4.0.0-alpha.27...v4.0.0-alpha.28) (2026-03-15)

### Bug Fixes

- squircle fix ([ed45b4d](https://github.com/tsparticles/tsparticles/commit/ed45b4d134d7e6ab23caaec5e9bce2e2f2f2774b))
- squircle fix ([e1e79b0](https://github.com/tsparticles/tsparticles/commit/e1e79b01b4b1570fd745c6fd1bfdc11b35a01095))

### Features

- made squircle shape configurable ([58480b8](https://github.com/tsparticles/tsparticles/commit/58480b8ddc6ca947ae8c077840990df6aa205d0e))

# [4.0.0-alpha.27](https://github.com/tsparticles/tsparticles/compare/v4.0.0-alpha.26...v4.0.0-alpha.27) (2026-03-09)

### Bug Fixes

- fixed blend plugin ([6fe33b5](https://github.com/tsparticles/tsparticles/commit/6fe33b5a57526515e718be7594f512201cbb06e8))
- fixed links issues ([35aa461](https://github.com/tsparticles/tsparticles/commit/35aa46167d390f75fc0f941999b83d9e2dccaa79))
- fixed links issues ([b548da3](https://github.com/tsparticles/tsparticles/commit/b548da3cbae67106e746ac80b637b1e5b9ad9ef4))
- fixed spawn color feature for emitters with stroke and fill properties both working ([33b13d4](https://github.com/tsparticles/tsparticles/commit/33b13d46410ec4e6febc9c15d4c39dd68e0cfea7))
- fixes issue [#5502](https://github.com/tsparticles/tsparticles/issues/5502) ([dec8334](https://github.com/tsparticles/tsparticles/commit/dec8334bedcac009f8c12482dd8f37ed47a85a9a))
- **tests:** remove unsupported --threads from utils/tests test:ci script; update planning docs ([a2e0a91](https://github.com/tsparticles/tsparticles/commit/a2e0a91a72f1f013a558b5434df9649f81812dfa))

### Features

- **01-core-stabilization-09:** add bundle determinism verification script ([0a466ac](https://github.com/tsparticles/tsparticles/commit/0a466ac89e3c9a31501b682e5141f48bd80ba703))
- **01-core-stabilization-09:** add determinism script and document plans ([6bf0778](https://github.com/tsparticles/tsparticles/commit/6bf0778fb85e4b45483dda8cd716b349f200c263))
- added fill palette support, more palettes too in config ([8b4e732](https://github.com/tsparticles/tsparticles/commit/8b4e732b0b5dfca5c8711669e871501b09eacee5))
- added matrix shape with character animation and palette updates ([6053ec6](https://github.com/tsparticles/tsparticles/commit/6053ec6c0261fd96aa122644930ad8aff30f29f2))
- added palette support to engine ([2a1febd](https://github.com/tsparticles/tsparticles/commit/2a1febda7ac63cecbe58110b807fc72cad29b0a5))
- added squircle shape ([9448112](https://github.com/tsparticles/tsparticles/commit/944811245076361418f7c58866f31039f99b7523))
- replaced particles.color with particles.fill to have (almost) same options as particles.stroke ([d1793cc](https://github.com/tsparticles/tsparticles/commit/d1793cc8a5933281b10a72ae2d04e58ca7ceb8b0))
- update particle color handling to use fill and stroke properties ([7f01526](https://github.com/tsparticles/tsparticles/commit/7f015265bcaec0659ec20d7c351e7aa8ab82da55))

# [4.0.0-alpha.26](https://github.com/tsparticles/tsparticles/compare/v4.0.0-alpha.25...v4.0.0-alpha.26) (2026-02-26)

### Bug Fixes

- security fix for deepExtend ([78e14a8](https://github.com/tsparticles/tsparticles/commit/78e14a86726bb13c2bf7ff370d9c58190719db6a))

# [4.0.0-alpha.25](https://github.com/tsparticles/tsparticles/compare/v4.0.0-alpha.24...v4.0.0-alpha.25) (2026-02-21)

### Bug Fixes

- fixed triangle shape ([ec4bcc8](https://github.com/tsparticles/tsparticles/commit/ec4bcc837e7ef4e152ec7dd7687475d66d275697))

### Features

- **core:** replace QuadTree with SpatialHashGrid ([1aafda1](https://github.com/tsparticles/tsparticles/commit/1aafda144b7eed546dab28fe534305c100dde986))
- **trail:** add color mapping configuration for particles and refactor trail logic ([9c0db81](https://github.com/tsparticles/tsparticles/commit/9c0db81de29b924b20d7b6cab30ed1ea12adb15f))

# [4.0.0-alpha.24](https://github.com/tsparticles/tsparticles/compare/v4.0.0-alpha.23...v4.0.0-alpha.24) (2026-02-12)

**Note:** Version bump only for package @tsparticles/workspace

# [4.0.0-alpha.23](https://github.com/tsparticles/tsparticles/compare/v4.0.0-alpha.22...v4.0.0-alpha.23) (2026-02-11)

### Bug Fixes

- some fixes in the zoom plugin ([9b9b7d0](https://github.com/tsparticles/tsparticles/commit/9b9b7d0355aa53eb37fe25ac04731315740faf21))

### Features

- added random path plugin ([be97bda](https://github.com/tsparticles/tsparticles/commit/be97bda197b7696450af25e9a75d7435a7d58362))
- added zoom feature (disabled by default) ([55f507a](https://github.com/tsparticles/tsparticles/commit/55f507a6c0e0b601b2d85182e326a96dfac7f2bf))
- moved zoom feature to plugin ([8025e74](https://github.com/tsparticles/tsparticles/commit/8025e74370139b6718c55d554beab5cf3418eed8))

# [4.0.0-alpha.22](https://github.com/tsparticles/tsparticles/compare/v4.0.0-alpha.21...v4.0.0-alpha.22) (2026-02-05)

**Note:** Version bump only for package @tsparticles/workspace

# [4.0.0-alpha.21](https://github.com/tsparticles/tsparticles/compare/v4.0.0-alpha.20...v4.0.0-alpha.21) (2026-02-04)

**Note:** Version bump only for package @tsparticles/workspace

# [4.0.0-alpha.20](https://github.com/tsparticles/tsparticles/compare/v4.0.0-alpha.19...v4.0.0-alpha.20) (2026-02-04)

**Note:** Version bump only for package @tsparticles/workspace

# [4.0.0-alpha.19](https://github.com/tsparticles/tsparticles/compare/v4.0.0-alpha.18...v4.0.0-alpha.19) (2026-02-04)

**Note:** Version bump only for package @tsparticles/workspace

# [4.0.0-alpha.18](https://github.com/tsparticles/tsparticles/compare/v4.0.0-alpha.17...v4.0.0-alpha.18) (2026-02-04)

### Bug Fixes

- fix slim loading order ([552e360](https://github.com/tsparticles/tsparticles/commit/552e360a668260461a9928860f1c71dcbc62e60b))

# [4.0.0-alpha.17](https://github.com/tsparticles/tsparticles/compare/v4.0.0-alpha.16...v4.0.0-alpha.17) (2026-02-04)

### Bug Fixes

- fixed gifs ([245e28f](https://github.com/tsparticles/tsparticles/commit/245e28fcf5180a4add583107ad8facb3ad34eca0))

# [4.0.0-alpha.16](https://github.com/tsparticles/tsparticles/compare/v4.0.0-alpha.15...v4.0.0-alpha.16) (2026-02-03)

### Bug Fixes

- checking that engine images exists, if not it will be initialized ([a616959](https://github.com/tsparticles/tsparticles/commit/a6169598919f809f6cc00837ac2a6c65949d3768))

# [4.0.0-alpha.15](https://github.com/tsparticles/tsparticles/compare/v4.0.0-alpha.14...v4.0.0-alpha.15) (2026-02-03)

### Bug Fixes

- fixed image drawer ([87f5e70](https://github.com/tsparticles/tsparticles/commit/87f5e7006c9fc0a407f9c3ebf45d35a746ae0ebf))

# [4.0.0-alpha.14](https://github.com/tsparticles/tsparticles/compare/v4.0.0-alpha.13...v4.0.0-alpha.14) (2026-02-02)

**Note:** Version bump only for package @tsparticles/workspace

# [4.0.0-alpha.13](https://github.com/tsparticles/tsparticles/compare/v4.0.0-alpha.12...v4.0.0-alpha.13) (2026-02-02)

### Bug Fixes

- fixed some issues with emitters/absorbers life ([76f95ad](https://github.com/tsparticles/tsparticles/commit/76f95ad53bb9f7a9bc36e1cb725a4dac9e549d4e))

# [4.0.0-alpha.12](https://github.com/tsparticles/tsparticles/compare/v4.0.0-alpha.11...v4.0.0-alpha.12) (2026-02-02)

**Note:** Version bump only for package @tsparticles/workspace

# [4.0.0-alpha.11](https://github.com/tsparticles/tsparticles/compare/v4.0.0-alpha.10...v4.0.0-alpha.11) (2026-02-02)

### Bug Fixes

- small fixes ([ea234fc](https://github.com/tsparticles/tsparticles/commit/ea234fc0bf5d373ccfc1b1d259ccea6a66934426))
- small fixes ([c4e6d06](https://github.com/tsparticles/tsparticles/commit/c4e6d0691b9055165fb745eb6a77d6601dcebae2))

# [4.0.0-alpha.10](https://github.com/tsparticles/tsparticles/compare/v4.0.0-alpha.9...v4.0.0-alpha.10) (2026-02-02)

**Note:** Version bump only for package @tsparticles/workspace

# [4.0.0-alpha.9](https://github.com/tsparticles/tsparticles/compare/v4.0.0-alpha.8...v4.0.0-alpha.9) (2026-02-02)

### Bug Fixes

- add particle to pool when unable to add to the canvas ([90343c7](https://github.com/tsparticles/tsparticles/commit/90343c7d933eabe5862cd44c49dac0e443a4328b))
- change break to continue in default case for better flow ([c397377](https://github.com/tsparticles/tsparticles/commit/c3973771e2485627cba03f1b563861a6c24278da))
- clear all relevant plugin types from container in clearPlugins method ([9c582ee](https://github.com/tsparticles/tsparticles/commit/9c582ee8801696cc84f9772a506f617e21aa36d7))
- fixed performance picking only the used path generators ([8426714](https://github.com/tsparticles/tsparticles/commit/842671431c14336ee8182532361e35f64660edb5))
- fixed some plugins initializations and cleanup ([f58601c](https://github.com/tsparticles/tsparticles/commit/f58601c61cf71509ec51f321a1aa9cbfaa55877d))
- improved roll angle calculation and logic ([a886da3](https://github.com/tsparticles/tsparticles/commit/a886da36443ca811fdb5ec09cdfe0ebb9e8bf870))
- remove unnecessary comment in Engine.ts ([fdee2c8](https://github.com/tsparticles/tsparticles/commit/fdee2c87727d24e32ed1808ebf801302e34e5015))
- update getCacheKey function to include hdr parameter ([8dfa161](https://github.com/tsparticles/tsparticles/commit/8dfa16101a63de4d5d7df4c4073feb74ec6bce90))
- update path generator reference in Particles.ts ([97dbfca](https://github.com/tsparticles/tsparticles/commit/97dbfca7751664a5207390e777a36fe47a41b29a))

### Features

- add branches path generator and related configurations ([41de076](https://github.com/tsparticles/tsparticles/commit/41de07658b1d5ab92f566520ac197fcacc17ac18))
- add brownian path generator and related configurations ([d42ccaf](https://github.com/tsparticles/tsparticles/commit/d42ccaf6903309bc3c9c55ca7e4d501f767c6bcb))
- add effect particles with configuration and drawing logic ([dee10d8](https://github.com/tsparticles/tsparticles/commit/dee10d847b4339f38432906cd36e4a5c51679f7a))
- add full card shape, and utilities for path drawing ([f4a985f](https://github.com/tsparticles/tsparticles/commit/f4a985f092e7da94e6f8bd211c3007246d0488b3))
- add grid and maze path options for particle movement ([400a6f6](https://github.com/tsparticles/tsparticles/commit/400a6f652de8bbd192ceda25a37517f25e3f01d2))
- add grid path generator and related files ([5d2a1c8](https://github.com/tsparticles/tsparticles/commit/5d2a1c869fb5b9fcfba07a31214c4b68455c59c7))
- add Levy path generator and related configurations ([ae59df8](https://github.com/tsparticles/tsparticles/commit/ae59df81081c2436be6d38afb6f2c5997820d1fb))
- add life management to Absorber with new AbsorberLife class ([78b5126](https://github.com/tsparticles/tsparticles/commit/78b512680df568a196c80ce4afceeb5916906f41))
- add spiral path generator and related files ([5aeeb58](https://github.com/tsparticles/tsparticles/commit/5aeeb58c6413db6cee187c43c2d95620c866b409))
- initialize plugin arrays for particle updates ([d0cd05d](https://github.com/tsparticles/tsparticles/commit/d0cd05d06f629bb4e51682bbe9c373e8987ee72b))
- refactor path generators to use container-specific options and add spiral path generator ([3aa87c3](https://github.com/tsparticles/tsparticles/commit/3aa87c39c5a70adfb146cd281b62a229623e3412))

# [4.0.0-alpha.8](https://github.com/tsparticles/tsparticles/compare/v4.0.0-alpha.7...v4.0.0-alpha.8) (2026-01-22)

**Note:** Version bump only for package @tsparticles/workspace

# [4.0.0-alpha.7](https://github.com/tsparticles/tsparticles/compare/v4.0.0-alpha.6...v4.0.0-alpha.7) (2026-01-22)

**Note:** Version bump only for package @tsparticles/workspace

# [4.0.0-alpha.6](https://github.com/tsparticles/tsparticles/compare/v4.0.0-alpha.5...v4.0.0-alpha.6) (2026-01-22)

### Bug Fixes

- fixed copy/paste issues ([2c47402](https://github.com/tsparticles/tsparticles/commit/2c47402ab4c605759cc66875fdaa54a76c49c27b))
- format fix ([dd42a71](https://github.com/tsparticles/tsparticles/commit/dd42a71857b5e1a95758186bd00b5aa92c9686a9))

### Features

- add easing plugins for bounce, elastic, gaussian, sigmoid, and smoothstep ([cc8df02](https://github.com/tsparticles/tsparticles/commit/cc8df026d06c8180210fec809d71ae1ef59a040a))

# [4.0.0-alpha.5](https://github.com/tsparticles/tsparticles/compare/v4.0.0-alpha.4...v4.0.0-alpha.5) (2026-01-21)

**Note:** Version bump only for package @tsparticles/workspace

# [4.0.0-alpha.4](https://github.com/tsparticles/tsparticles/compare/v4.0.0-alpha.3...v4.0.0-alpha.4) (2026-01-21)

### Bug Fixes

- fixed condition in parallax interact ([c84d3b6](https://github.com/tsparticles/tsparticles/commit/c84d3b69ffe8c2aaf62671799ab8e75314a4f10c))
- fixed errors after previous refactor ([c8f65d8](https://github.com/tsparticles/tsparticles/commit/c8f65d82516f4f9c0258a2beb2fc38f333910ec1))
- fixed hsv color manager ([76600a2](https://github.com/tsparticles/tsparticles/commit/76600a202d3bba98d2704c8f12098b0c1fc69cf6))
- fixed imports in emitters plugin ([0eb375d](https://github.com/tsparticles/tsparticles/commit/0eb375d04c5d88389f10470bcc531710b7d3fb62))
- fixed load options in some plugins ([4e1cd4b](https://github.com/tsparticles/tsparticles/commit/4e1cd4b6ad2570d23d38484ba0a053521c6e4d95))
- fixed two readmes ([433c426](https://github.com/tsparticles/tsparticles/commit/433c4262d3e6d29d74506bd74ef96c4cd84e163c))
- fixed wrong condition ([f14e08c](https://github.com/tsparticles/tsparticles/commit/f14e08c0e2b2ca8a2a973542567bb1ae112f5452))
- format fix ([cab2a5f](https://github.com/tsparticles/tsparticles/commit/cab2a5f58021c11b614ac63ea64e18ec5ed8c6c7))
- prevent engine register from being overwritten when loader fails ([652d2d2](https://github.com/tsparticles/tsparticles/commit/652d2d2af9b72f9200e0efe99a52dff2e6fe9b95))
- removed inconsistent or operator ([f5a4ed7](https://github.com/tsparticles/tsparticles/commit/f5a4ed7140fc3a77cb23125ed11410f972753a5d))
- removed some deprecation, added more functions and utils to exports ([119aa9e](https://github.com/tsparticles/tsparticles/commit/119aa9e33b1dfc6e3ce17d827a94a6afb1664b60))
- removed some duplicated constants ([2e46059](https://github.com/tsparticles/tsparticles/commit/2e460599a6763d22663e0f2c402867f569890e00))

### Features

- add manual particles plugin with configuration and usage examples ([8d73e42](https://github.com/tsparticles/tsparticles/commit/8d73e42320f8f3845545a2bef0f8d92979f1e2ee))
- reworked parallax mover plugin to parallax external interaction plugin ([6e2052c](https://github.com/tsparticles/tsparticles/commit/6e2052c5ec2412b7aa2b63a688b06af1c9ef4ec9))

# [4.0.0-alpha.3](https://github.com/tsparticles/tsparticles/compare/v4.0.0-alpha.2...v4.0.0-alpha.3) (2026-01-10)

**Note:** Version bump only for package @tsparticles/workspace

# [4.0.0-alpha.2](https://github.com/tsparticles/tsparticles/compare/v4.0.0-alpha.1...v4.0.0-alpha.2) (2026-01-08)

### Bug Fixes

- fixed install script, now it's a module ([7a80a88](https://github.com/tsparticles/tsparticles/commit/7a80a880fe3a649199fa912dbea31e4ee45e9689))

# [4.0.0-alpha.1](https://github.com/tsparticles/tsparticles/compare/v4.0.0-alpha.0...v4.0.0-alpha.1) (2026-01-08)

**Note:** Version bump only for package @tsparticles/workspace

# [4.0.0-alpha.0](https://github.com/tsparticles/tsparticles/compare/v3.9.1...v4.0.0-alpha.0) (2026-01-07)

### Bug Fixes

- fix 5524 ([4459f09](https://github.com/tsparticles/tsparticles/commit/4459f09de1393d2f478612e3ff1089cb10f6e76a))
- fixed issue [#5539](https://github.com/tsparticles/tsparticles/issues/5539), now shapes know when a fill function or a stroke function is needed ([cb616d3](https://github.com/tsparticles/tsparticles/commit/cb616d3d489ba65304d1f1b657d556807674567a))
- fixed issue with groups and density calculation ([eb2e20a](https://github.com/tsparticles/tsparticles/commit/eb2e20a28ae1a87d02cfbcffd3454a11f73ef2c4))
- fixed issue with the refactoring ([dd1fa73](https://github.com/tsparticles/tsparticles/commit/dd1fa7392ad3146f2ad9277da4dcf632ae0d8c6e))
- fixed rotation movement when angle was 0 ([6d02bfb](https://github.com/tsparticles/tsparticles/commit/6d02bfb69b03c111d21af7d1727338ba46272829))

### Features

- added hdr feature full implementation, colors are now hdr ready ([aee509f](https://github.com/tsparticles/tsparticles/commit/aee509fec97eed1a84c6809f73ce6a42ad19da6a))
- added hdr option, with fallback if not supported by the screen ([f42dc31](https://github.com/tsparticles/tsparticles/commit/f42dc31b8ba4e82eb04a465ebcf2bf77f041a5e0))
- added new falling confetti to demo configs ([a43767b](https://github.com/tsparticles/tsparticles/commit/a43767b71f9a4213080f35d31fe70a8f0b420f52))
- improved fireworks demo configs ([71473ec](https://github.com/tsparticles/tsparticles/commit/71473ecb48e454613d01598709dac303ae017ef9))
- improved hdr management, improved also big particles config ([92af429](https://github.com/tsparticles/tsparticles/commit/92af429a2c18976267579cc732492dbb7cb3f67a))
- using p3 (hdr) images in configs (except gifs) ([3989373](https://github.com/tsparticles/tsparticles/commit/39893734cb9fa86e0631a2516ec50e66a43012f6))

## [3.9.1](https://github.com/tsparticles/tsparticles/compare/v3.9.0...v3.9.1) (2025-08-03)

**Note:** Version bump only for package @tsparticles/workspace

# [3.9.0](https://github.com/tsparticles/tsparticles/compare/v3.8.1...v3.9.0) (2025-08-01)

### Bug Fixes

- fixed issue [#5497](https://github.com/tsparticles/tsparticles/issues/5497) ([e838665](https://github.com/tsparticles/tsparticles/commit/e8386659c6926b8b4abc951f292c358776dce530))
- fixed motion plugin ([00278a1](https://github.com/tsparticles/tsparticles/commit/00278a129374d17ad33ede2dd701cc9344b83d50))
- fixed motion plugin ([643266c](https://github.com/tsparticles/tsparticles/commit/643266ce16c716fcf265997eff33f57f8c9f2f16))
- fixed motion plugin, and its implementations in other plugins ([aa6edc9](https://github.com/tsparticles/tsparticles/commit/aa6edc94efee6cf2372f893bb20887c423693c3a))
- fixed some issues in groups, some things are still not working ([75fb526](https://github.com/tsparticles/tsparticles/commit/75fb526bcf5e264735c73eab618a0a6727b24adc))
- updated pnpm in actions ([e9e5f9d](https://github.com/tsparticles/tsparticles/commit/e9e5f9df4946adac650c1e2ff5e317cd4b77dd8a))
- updated pnpm in actions ([321fe7c](https://github.com/tsparticles/tsparticles/commit/321fe7cc5d7405f2a360ba8f579d4560dac97a33))

### Features

- added new fractal noise path, fractal and smooth value noise libs ([6cc1b6a](https://github.com/tsparticles/tsparticles/commit/6cc1b6affb3bc713257d5729d05321821c06046c))
- updated fractal noise path with 4d noise ([8c22552](https://github.com/tsparticles/tsparticles/commit/8c225529e9094d8d575abf9cf8d7e2755d11fc05))

## [3.8.1](https://github.com/tsparticles/tsparticles/compare/v3.8.0...v3.8.1) (2025-01-31)

### Bug Fixes

- fixed z-index style when fullScreen is active, closes [#5458](https://github.com/tsparticles/tsparticles/issues/5458) ([5e94ca4](https://github.com/tsparticles/tsparticles/commit/5e94ca41565c388bed275cd7d70d894d32ba506e))

# [3.8.0](https://github.com/tsparticles/tsparticles/compare/v3.7.3...v3.8.0) (2025-01-23)

### Bug Fixes

- fixed clone style, closes [#5443](https://github.com/tsparticles/tsparticles/issues/5443) ([2127236](https://github.com/tsparticles/tsparticles/commit/21272366d002d78ba801ff17262f46b474381e1d))
- fixed imports and constants ([caaf603](https://github.com/tsparticles/tsparticles/commit/caaf603932fb64de5c34bc075e0bbf2fb7821818))
- fixed style reparation and full screen toggle issues ([3e4a03a](https://github.com/tsparticles/tsparticles/commit/3e4a03a0c6662873088787502e9c1ee98c8473ca))
- improved spin initial positioning ([43edbbf](https://github.com/tsparticles/tsparticles/commit/43edbbf7e1f58137c3996be2dfbfbc3c5a930ba8))
- improved style duplication ([55a8425](https://github.com/tsparticles/tsparticles/commit/55a84255b013ca6b08b77ef38ba2a1d4a19a0fca))

## [3.7.3](https://github.com/tsparticles/tsparticles/compare/v3.7.2...v3.7.3) (2024-12-13)

### Bug Fixes

- fixed some configs ([b421f4c](https://github.com/tsparticles/tsparticles/commit/b421f4c6a6f3fa42970a3a043e391075788c4b86))

## [3.7.2](https://github.com/tsparticles/tsparticles/compare/v3.7.1...v3.7.2) (2024-11-26)

### Bug Fixes

- fixed light preset ([b621cce](https://github.com/tsparticles/tsparticles/commit/b621cce7d9409676152fa3a4e697137d17420703))

## [3.7.1](https://github.com/tsparticles/tsparticles/compare/v3.7.0...v3.7.1) (2024-11-24)

### Bug Fixes

- fix resize issues introduced in 3.7.0 with the new size variable ([41b507f](https://github.com/tsparticles/tsparticles/commit/41b507f6fc638a4ce77614621d9300ed7099ebce))
- fixed resize issue in canvas ([e7c816c](https://github.com/tsparticles/tsparticles/commit/e7c816ced7d99c0cb84c79675a0771cd4b833705))

# [3.7.0](https://github.com/tsparticles/tsparticles/compare/v3.6.0...v3.7.0) (2024-11-24)

### Bug Fixes

- fixed issue in Firefox that caused the canvas to expand each frame ([628a05d](https://github.com/tsparticles/tsparticles/commit/628a05d59786240e5f9a796262847b6f8a27681e))

### Features

- added new named color plugin, and hex color in the engine ([c4db774](https://github.com/tsparticles/tsparticles/commit/c4db7745f54fe808e20af2bdf4c0469c1aa40755))

# [3.6.0](https://github.com/tsparticles/tsparticles/compare/v3.6.0-beta.1...v3.6.0) (2024-11-18)

### Bug Fixes

- fixed color syntaxes, fixes [#5409](https://github.com/tsparticles/tsparticles/issues/5409) ([f3c976f](https://github.com/tsparticles/tsparticles/commit/f3c976f451c5bc6a37338cba0cc1ce80c4e9b137))

### Features

- added isNull function, more secure checks ([891e2a2](https://github.com/tsparticles/tsparticles/commit/891e2a25fb64b7f89ce0c75dbe49bd0b28d9a72d))
- first try of oklch color, fixes [#5409](https://github.com/tsparticles/tsparticles/issues/5409) ([5822e72](https://github.com/tsparticles/tsparticles/commit/5822e72cdf0a74de6b4bdaa90f3f4a8527dc4d6b))
- fixed oklch color, added lch color too, fixes [#5409](https://github.com/tsparticles/tsparticles/issues/5409) ([d604691](https://github.com/tsparticles/tsparticles/commit/d604691d3bb175e8c615fe1523e73487a036d7ae))

# [3.6.0-beta.1](https://github.com/tsparticles/tsparticles/compare/v3.6.0-beta.0...v3.6.0-beta.1) (2024-10-13)

### Bug Fixes

- fixed fireworks new method, was missing a thing ([3e693e7](https://github.com/tsparticles/tsparticles/commit/3e693e7c8e733392b1ab9e3ffa53cf169876b967))
- fixed fireworks new method, was missing a thing, updated docs too ([28333fa](https://github.com/tsparticles/tsparticles/commit/28333faeac507334071279bee9706730f57adc1e))

### Features

- added .create function to fireworks library, like confetti, to use a custom canvas ([d4e072e](https://github.com/tsparticles/tsparticles/commit/d4e072efdeaebc585d8248d59620534f56b222ad))

# [3.6.0-beta.0](https://github.com/tsparticles/tsparticles/compare/v3.5.0...v3.6.0-beta.0) (2024-10-07)

### Bug Fixes

- fixed issue with out modes ([85ba20f](https://github.com/tsparticles/tsparticles/commit/85ba20f4004eed3ceb84bcf5333025c8fec5d81f))
- fixed issue with removing particles when group is active, fixes [#5352](https://github.com/tsparticles/tsparticles/issues/5352) ([af57352](https://github.com/tsparticles/tsparticles/commit/af57352b3c8e5646fa2c8e784b78698c7e2c9186))

### Features

- added padding options to emoji shape, fixes [#5402](https://github.com/tsparticles/tsparticles/issues/5402) ([2a2638f](https://github.com/tsparticles/tsparticles/commit/2a2638f575cb142311927997a8ebffb25d3049ea))

# [3.6.0](https://github.com/tsparticles/tsparticles/compare/v3.5.0...v3.6.0) (2024-10-07)

### Bug Fixes

- fixed issue with out modes ([85ba20f](https://github.com/tsparticles/tsparticles/commit/85ba20f4004eed3ceb84bcf5333025c8fec5d81f))
- fixed issue with removing particles when group is active, fixes [#5352](https://github.com/tsparticles/tsparticles/issues/5352) ([af57352](https://github.com/tsparticles/tsparticles/commit/af57352b3c8e5646fa2c8e784b78698c7e2c9186))

### Features

- added padding options to emoji shape, fixes [#5402](https://github.com/tsparticles/tsparticles/issues/5402) ([2a2638f](https://github.com/tsparticles/tsparticles/commit/2a2638f575cb142311927997a8ebffb25d3049ea))

# [3.5.0](https://github.com/tsparticles/tsparticles/compare/v3.4.0...v3.5.0) (2024-07-01)

### Features

- added customization for animation loop, fixes [#5355](https://github.com/tsparticles/tsparticles/issues/5355) ([76d9dfd](https://github.com/tsparticles/tsparticles/commit/76d9dfd56b51c05a82d60bce13157f020df547c9))

# [3.4.0](https://github.com/tsparticles/tsparticles/compare/v3.3.0...v3.4.0) (2024-05-12)

### Bug Fixes

- fixed issue [#5338](https://github.com/tsparticles/tsparticles/issues/5338) ([1929d9a](https://github.com/tsparticles/tsparticles/commit/1929d9a3e86fff5b93178a1c11ec01bd9a52ca8b))
- fixed tests ([c88a3f4](https://github.com/tsparticles/tsparticles/commit/c88a3f4d2b7142f9f8a747a3d572affd86721024))
- improved trail effect and tilt ([2892549](https://github.com/tsparticles/tsparticles/commit/2892549d3f1cde8192e641c9221afc551afd5d06))

### Features

- added infinity shape ([935368b](https://github.com/tsparticles/tsparticles/commit/935368b88ad77495b3b17477ab7093e130623844))
- changed bundles loading method, no more preloading plugins ([13b00a0](https://github.com/tsparticles/tsparticles/commit/13b00a03b327fd547014a99f8cbc8ced228f31c8))

# [3.3.0](https://github.com/tsparticles/tsparticles/compare/v3.2.2...v3.3.0) (2024-02-27)

### Bug Fixes

- fixed issues in Chrome with async rAF function, reduced async methods for vite builds ([2600f6f](https://github.com/tsparticles/tsparticles/commit/2600f6f69917895ab80f9a55b1f5168d587adac6))

## [3.2.2](https://github.com/tsparticles/tsparticles/compare/v3.2.1...v3.2.2) (2024-02-20)

### Bug Fixes

- fixed circular deps detection and other issues with dynamic imports ([b6ed5d3](https://github.com/tsparticles/tsparticles/commit/b6ed5d3eaa41e0ad50c55807e1ec6439eeacd0c1))

## [3.2.1](https://github.com/tsparticles/tsparticles/compare/v3.2.0...v3.2.1) (2024-01-31)

**Note:** Version bump only for package @tsparticles/workspace

# [3.2.0](https://github.com/tsparticles/tsparticles/compare/v3.1.0...v3.2.0) (2024-01-31)

### Bug Fixes

- fixed gif images ([24d92fa](https://github.com/tsparticles/tsparticles/commit/24d92fab5d2e7df3a30bc0f621c046017bdf67a3))

### Features

- added background mask image support ([0b30b1c](https://github.com/tsparticles/tsparticles/commit/0b30b1c122bc9546727fd66d1e9393c1e05b643e))
- added new particle external interaction ([f51ce7f](https://github.com/tsparticles/tsparticles/commit/f51ce7f104fa930fc68a257b64bbe8cf65fb9794))
- added some dynamic imports, plugins will be loaded only if used ([6dab9e9](https://github.com/tsparticles/tsparticles/commit/6dab9e9b059739144c542cee22849327894c0340))
- improving dynamic imports ([bb4bc91](https://github.com/tsparticles/tsparticles/commit/bb4bc916052cf206b6e1deacac1f99d2fb160355))
- improving dynamic imports ([5a89f53](https://github.com/tsparticles/tsparticles/commit/5a89f53b93e7ba81e0773f553edca586afea4cd4))
- improving dynamic imports ([f05c2ee](https://github.com/tsparticles/tsparticles/commit/f05c2ee643978b6ed4abe8c4a54d0c3cc29727a8))
- improving dynamic imports ([f9f450d](https://github.com/tsparticles/tsparticles/commit/f9f450d438d0cc3e5710ec5c1977516fb94c6f21))
- improving dynamic imports ([c592b29](https://github.com/tsparticles/tsparticles/commit/c592b2995a3cdf6864dcc331402023373c79107d))
- improving dynamic imports ([0224706](https://github.com/tsparticles/tsparticles/commit/022470681ca6325f3d8085361e1cb47e1d58639c))
- improving dynamic imports ([f01a44b](https://github.com/tsparticles/tsparticles/commit/f01a44b22240ece1575cc431da8ca5902268fd2f))
- improving dynamic imports ([7674ee3](https://github.com/tsparticles/tsparticles/commit/7674ee37c0db306afd1338ae0bcba764cc11d5f5))

# [3.1.0](https://github.com/tsparticles/tsparticles/compare/v3.0.3...v3.1.0) (2024-01-13)

### Bug Fixes

- fixed memory allocation of emoji shape ([3d84380](https://github.com/tsparticles/tsparticles/commit/3d84380b45cbbc3f01d39deb069d37ce54268c68))
- fixed sounds in fireworks bundle ([ed77e79](https://github.com/tsparticles/tsparticles/commit/ed77e79521a73dc30ce5a7517ea8cf54b72f1f78))
- improved support for element id ([54a1683](https://github.com/tsparticles/tsparticles/commit/54a1683cfe05b8809f5ee7941f920cc1e9a13f07))

### Features

- added mute/unmute functions to sound plugin for an easier control of the volume ([b2169ef](https://github.com/tsparticles/tsparticles/commit/b2169ef5b24ab38295294ea77dd5e2549f9558df))
- added new options for sounds plugin, autoPlay and icons.enable ([cfc6ab8](https://github.com/tsparticles/tsparticles/commit/cfc6ab89799a71c5957fb478d63b0b6d69207a78))
- added new zig-zag path ([48bc5d1](https://github.com/tsparticles/tsparticles/commit/48bc5d16324989faab1830976b968c054c2003eb))
- added poisson disc plugin for better particles initial positions ([405f1df](https://github.com/tsparticles/tsparticles/commit/405f1dff34c380f576b2676cab8296e25b5d4e1f))
- improved first pointerdown/touchstart event listener for better autoplay ([34db125](https://github.com/tsparticles/tsparticles/commit/34db1258641242afee229ab9cdbd90ad1f620f43))

## [3.0.3](https://github.com/tsparticles/tsparticles/compare/v3.0.2...v3.0.3) (2023-12-26)

### Bug Fixes

- used element id when present and fixed emoji memory management ([1990bbc](https://github.com/tsparticles/tsparticles/commit/1990bbcd9079366db7ec3dedf4477ba43d2c47cf))

## [3.0.2](https://github.com/tsparticles/tsparticles/compare/v3.0.1...v3.0.2) (2023-12-06)

### Bug Fixes

- fixed trails config ([a20546e](https://github.com/tsparticles/tsparticles/commit/a20546e6968f2746788422c07a40683850568221))

## [3.0.1](https://github.com/tsparticles/tsparticles/compare/v3.0.0...v3.0.1) (2023-12-06)

### Bug Fixes

- fixed bug when using particles groups ([d8b840d](https://github.com/tsparticles/tsparticles/commit/d8b840d30a591a6febc65fbfeb74b8588f7af9c2))

# [3.0.0](https://github.com/tsparticles/tsparticles/compare/v3.0.0-beta.5...v3.0.0) (2023-12-04)

### Bug Fixes

- fixed new trail with rotated or tilted particles ([a43f809](https://github.com/tsparticles/tsparticles/commit/a43f8093204e46b2f22404960459aa0a114708c8))

### Features

- added clear flag, enabled by default, if disabled, the canvas won't be cleared ([299784c](https://github.com/tsparticles/tsparticles/commit/299784c0fc8b346646e5c6466a101c5b1b3cca89))
- added fade to trail effect ([17750ea](https://github.com/tsparticles/tsparticles/commit/17750eacdf86de208b2e723decc2ffb65521474b))

# [3.0.0-beta.5](https://github.com/tsparticles/tsparticles/compare/v3.0.0-beta.4...v3.0.0-beta.5) (2023-12-03)

### Features

- added new emoji shape, better performance than text shape ([868ee4d](https://github.com/tsparticles/tsparticles/commit/868ee4d8034e3ceb1402a5d67151b1e911e7409f))

# [3.0.0-beta.4](https://github.com/tsparticles/tsparticles/compare/v3.0.0-beta.3...v3.0.0-beta.4) (2023-11-16)

### Bug Fixes

- fixed color animation issue, regression introduced with a previous commit ([b6a423d](https://github.com/tsparticles/tsparticles/commit/b6a423d562430fced5d3b1ca0b7a21a5cbea1569))
- fixed emitters canvas shape ([863f8ab](https://github.com/tsparticles/tsparticles/commit/863f8ab91eb8f0423eaa731864fa3862af558e52))

### Features

- add more options for customizing noises values ([cbc620c](https://github.com/tsparticles/tsparticles/commit/cbc620c99a4ed30794c6ed8906ff292675089bc8))
- added curl noise path plugin ([3d40e98](https://github.com/tsparticles/tsparticles/commit/3d40e98d4d830c4b813ca3b2f8f57095e8f73ff2))
- added flat options to tsparticles-confetti options ([dff6c75](https://github.com/tsparticles/tsparticles/commit/dff6c7590c5a844e34547513637c8ad0f13a3d66))
- added trail effect plugin ([af69e9f](https://github.com/tsparticles/tsparticles/commit/af69e9f810d7c33f10902c2386fbbc6f3df2331e))
- removed multiline text shape, implemented in standard text shape ([d48d911](https://github.com/tsparticles/tsparticles/commit/d48d9116f910da987075d64e31cd3b8eecd46fe0))

# [3.0.0-beta.3](https://github.com/tsparticles/tsparticles/compare/v3.0.0-beta.2...v3.0.0-beta.3) (2023-09-20)

**Note:** Version bump only for package @tsparticles/workspace

# [3.0.0-beta.2](https://github.com/tsparticles/tsparticles/compare/v3.0.0-beta.1...v3.0.0-beta.2) (2023-09-11)

### Bug Fixes

- fixed issue with particle destroy ([86d2f8f](https://github.com/tsparticles/tsparticles/commit/86d2f8f14c7b05b04018cb68b5e40c0547deccf4))

# [3.0.0-beta.1](https://github.com/tsparticles/tsparticles/compare/v3.0.0-beta.0...v3.0.0-beta.1) (2023-08-25)

### Features

- supporting the npm exports option correctly ([bdfaca8](https://github.com/tsparticles/tsparticles/commit/bdfaca8077b8a3a4b1f482cc2ae5766914dcfaf7))

# [3.0.0-beta.0](https://github.com/tsparticles/tsparticles/compare/v2.12.0...v3.0.0-beta.0) (2023-08-24)

### Bug Fixes

- **deps:** update dependency eslint-config-prettier to v9 ([e6e2ba7](https://github.com/tsparticles/tsparticles/commit/e6e2ba7309db151c6d0fc6c01a4f01116ecf24b8))

# [2.12.0](https://github.com/tsparticles/tsparticles/compare/v2.11.1...v2.12.0) (2023-08-03)

### Bug Fixes

- fix issue with change theme when an existing canvas is used ([2c4c7cd](https://github.com/tsparticles/tsparticles/commit/2c4c7cd713bd2728b4821563e9d919fd33c23bf5))
- fix issue with change theme when an existing canvas is used ([a349b97](https://github.com/tsparticles/tsparticles/commit/a349b973b63c849ec552eca72bcce391223c3d61))
- fixed issue with some plugins that were drawn before the canvas clear ([4cff7e6](https://github.com/tsparticles/tsparticles/commit/4cff7e6817b12d3a3bcaa033eab9f9099afb53ea))
- fixed light interaction, particle shadow wasn't calculated correctly ([da86a37](https://github.com/tsparticles/tsparticles/commit/da86a379faea661db8d161b28c30b36e5bd3580b))
- fixed memory leak in destroyed particles by updaters, the z array wasn't filtered ([272bb47](https://github.com/tsparticles/tsparticles/commit/272bb4720961bab2db8b5ee5d3dc7e6f5b1bbf38)), closes [#5101](https://github.com/tsparticles/tsparticles/issues/5101)
- fixed out mode bounce ([aafaa08](https://github.com/tsparticles/tsparticles/commit/aafaa083090d7941d159273cce513427572b866a))
- fixed out modes, bounce was not checking the direction of the update request ([e2b2c94](https://github.com/tsparticles/tsparticles/commit/e2b2c94da9ba4ffd264442ab6bfed4923fac7d25))
- fixed pool on particles destroyed by updaters ([1f62e29](https://github.com/tsparticles/tsparticles/commit/1f62e299de7893145c64d006fcc2f6fb8c8540cf))

### Features

- added range values to life duration and delay of emitters ([18bc70d](https://github.com/tsparticles/tsparticles/commit/18bc70dec174387f1b49f7c49fdc587c6554a38f))
- added two new bundles: basic and all ([489f591](https://github.com/tsparticles/tsparticles/commit/489f5916a1b8b8b6c710ac16fbc691a0e591ab19))

## [2.11.1](https://github.com/tsparticles/tsparticles/compare/v2.11.0...v2.11.1) (2023-07-24)

### Bug Fixes

- fixed various plugins issues for a misplaced canvas clear ([dd98147](https://github.com/tsparticles/tsparticles/commit/dd981478fb010206f47612f009215591f35c63e1))

# [2.11.0](https://github.com/tsparticles/tsparticles/compare/v2.10.1...v2.11.0) (2023-07-12)

### Bug Fixes

- fixed calc position function ([adb0444](https://github.com/tsparticles/tsparticles/commit/adb044454ce9aacd84ed077ab2bd41541995c0b1))
- fixed getPositionOrSize function ([3e07525](https://github.com/tsparticles/tsparticles/commit/3e07525becdfe08d10c3ffc8dc00bbe0e6acf53f))
- fixed issue with emitters ([39c7d75](https://github.com/tsparticles/tsparticles/commit/39c7d758410b1f13567e4ea97bc334ba864d62c4))
- fixed video export plugin ([a3b371c](https://github.com/tsparticles/tsparticles/commit/a3b371cfad36a5d45015f5182f23aaa1ba2147d8))
- removed console log, closes [#5003](https://github.com/tsparticles/tsparticles/issues/5003) ([f5f2706](https://github.com/tsparticles/tsparticles/commit/f5f2706c027a6fa66fdcb8a243aecbffdf94f70a))

### Features

- added animated gif support to image drawer ([c65f451](https://github.com/tsparticles/tsparticles/commit/c65f451cc4edf3a5e01e436d9a14922388c01a38))
- added refresh flag for loading plugins, this will prevent multiple refresh of the instance ([9d999d6](https://github.com/tsparticles/tsparticles/commit/9d999d6fa2f0c0a45a551aab45b467a8f3b682c5))
- added setLogger and getLogger functions, this will prevent console.log mistakenly left ([38de76c](https://github.com/tsparticles/tsparticles/commit/38de76ceecc1305f416e23fdc9da223adbb8a6c1))
- added tree shaking ([86806a6](https://github.com/tsparticles/tsparticles/commit/86806a6054d89b050567599daab20da3b643b788))
- added video export plugin ([527eb6f](https://github.com/tsparticles/tsparticles/commit/527eb6f3db294f673b635e37a97be160fc420fed))
- adding export plugins ([4c1b5a6](https://github.com/tsparticles/tsparticles/commit/4c1b5a649eba2cb7d8382c2177b90515864a7402))
- created rounded polygon shape ([abee4dc](https://github.com/tsparticles/tsparticles/commit/abee4dc3258e1dcc7ab097a66313e89dde19a0b4))
- export plugins completed, image and json ([149b77d](https://github.com/tsparticles/tsparticles/commit/149b77d2995f213f6bf5fcca55c083b267eb4206))
- fixed export plugins ([775e7bd](https://github.com/tsparticles/tsparticles/commit/775e7bd53b9615fe471660d106c5747bf0cfda3b))
- improved new export function, using blob as output for all functions ([df1c862](https://github.com/tsparticles/tsparticles/commit/df1c8620e4cbeb3267423cb1aee4edc8e29253d8))
- improved new export function, using blob as output for all functions ([3521561](https://github.com/tsparticles/tsparticles/commit/3521561264540c1e3e92ec6b07d4a7e8b0b2ad79))

## [2.10.1](https://github.com/tsparticles/tsparticles/compare/v2.10.0...v2.10.1) (2023-06-04)

**Note:** Version bump only for package tsparticles-workspace

# [2.10.0](https://github.com/tsparticles/tsparticles/compare/v2.0.0-alpha.0...v2.10.0) (2023-06-03)

### Bug Fixes

- absobers and emitters plugin now will add some custom methods to Container ([e9effc8](https://github.com/tsparticles/tsparticles/commit/e9effc8e98ef739b04292891fb55ef046bb1645b))
- absorbers and emitters can have partial positions, the other coordinate will be randomized ([7525481](https://github.com/tsparticles/tsparticles/commit/75254814c3607b3179091b37ac5db042cf65d78a))
- added browserslist to fix some issues with older browsers ([24d8f52](https://github.com/tsparticles/tsparticles/commit/24d8f520ee6934bd967d63612c828705e1dc09e2))
- added missing export ([a2ce9df](https://github.com/tsparticles/tsparticles/commit/a2ce9df6793a5f3b9e061c920b486ba2974a664a))
- added missing shapes to confetti bundle ([b299012](https://github.com/tsparticles/tsparticles/commit/b2990122b280e09dc56418e0f454dd299f3ad0a1)), closes [#4905](https://github.com/tsparticles/tsparticles/issues/4905)
- added pixel ratio to shape drawers and fixed particle stroke width ([2245dd0](https://github.com/tsparticles/tsparticles/commit/2245dd0b716501d27b5b0abdaf071ec126471f31))
- added try catch in pathseg polyfill, fixes [#2264](https://github.com/tsparticles/tsparticles/issues/2264) ([6b849f2](https://github.com/tsparticles/tsparticles/commit/6b849f2455371946ab6949385de5b3b6699cae70))
- added valid string values to option enum properties, fixes [#508](https://github.com/tsparticles/tsparticles/issues/508) ([b6328cf](https://github.com/tsparticles/tsparticles/commit/b6328cf97a50e8cee736db0ac641f742cd09b38d))
- adds set method to main tsParticles instance. Closes [#515](https://github.com/tsparticles/tsparticles/issues/515) ([669ad24](https://github.com/tsparticles/tsparticles/commit/669ad24dac2661b780c41a43fc6052f007886167))
- angular demo improved ([1c1ec4b](https://github.com/tsparticles/tsparticles/commit/1c1ec4b8b849989cd3a730526cb5e0149d096cae))
- autostart feature fixed ([bed7824](https://github.com/tsparticles/tsparticles/commit/bed78248c941d57ad4cc20a455147e186e97c7a1))
- background mask opacity ([efac691](https://github.com/tsparticles/tsparticles/commit/efac691e428f9fe030c4d429bb707e3732865d1d))
- brought v2 changes to absorbers ([cbad5c2](https://github.com/tsparticles/tsparticles/commit/cbad5c2651058eeac7bda0fc79e498e3b4126232))
- changed click handler, now moved to Container class but kept compatibility ([c89e571](https://github.com/tsparticles/tsparticles/commit/c89e571161b1c3a8a00c37c05e510a037c6d633c))
- changed pauseOnOutsideViewport to be false by default ([8a6f79d](https://github.com/tsparticles/tsparticles/commit/8a6f79d27ae4570a1f8be31c1a7bad8c638bee39))
- check if all triangles vertices have link triangles enabled ([9956660](https://github.com/tsparticles/tsparticles/commit/9956660883e7334f9c9522fb43471dd458a760bb))
- confetti fixed oval rotation ([6cb99a3](https://github.com/tsparticles/tsparticles/commit/6cb99a33185f6177306beee1a7f2c6f794f32294))
- correct links to docs from readme ([47c32c8](https://github.com/tsparticles/tsparticles/commit/47c32c882e3b67313f220ac61524d0fa4d49546a))
- debounce window resize, check if [#1587](https://github.com/tsparticles/tsparticles/issues/1587) is fixed ([0045346](https://github.com/tsparticles/tsparticles/commit/00453469de5708312197e6bc9afe0f7565c1e7d3))
- **deps:** pin dependencies ([23be870](https://github.com/tsparticles/tsparticles/commit/23be8708d698e1e37a18f2ed292cbccffb0f1e47))
- **deps:** pin dependencies ([3dac0d0](https://github.com/tsparticles/tsparticles/commit/3dac0d0a594092707ddd31a70b09cdb7238d5eba))
- **deps:** update all ([d9f0ff2](https://github.com/tsparticles/tsparticles/commit/d9f0ff2f8c4ac269aaad5077492746e3da8fb422))
- **deps:** update angular monorepo to ~13.1.0 ([1f80f2b](https://github.com/tsparticles/tsparticles/commit/1f80f2b467d440ed3f2d4b4a4bd08eb561cef76f))
- **deps:** update angular monorepo to ~13.2.0 ([9467d48](https://github.com/tsparticles/tsparticles/commit/9467d483c54916099d822afef05e811dc2d6aace))
- **deps:** update angular monorepo to ~13.2.0 ([fa858b8](https://github.com/tsparticles/tsparticles/commit/fa858b8bad73331485a63d2a31124369c8cb8168))
- **deps:** update angular monorepo to ~13.3.0 ([6aa9b81](https://github.com/tsparticles/tsparticles/commit/6aa9b814962c0460949452e7ee5c84617330ffd4))
- **deps:** update angular monorepo to ~13.3.0 ([71e7a23](https://github.com/tsparticles/tsparticles/commit/71e7a2388d7871a26b4b25d691c061cacf8e08eb))
- **deps:** update angular monorepo to ~14.1.0 ([284f4fc](https://github.com/tsparticles/tsparticles/commit/284f4fcff996381a784b1eed9271fab33c23613d))
- **deps:** update angular monorepo to ~14.2.0 ([a95f5e4](https://github.com/tsparticles/tsparticles/commit/a95f5e4a70bdff2c99bd0bf0c726a3c0b61b8886))
- **deps:** update angular monorepo to v12.2.2 ([e4b6928](https://github.com/tsparticles/tsparticles/commit/e4b6928c5f35d5d2f8ed9609fcff8a53427f7a77))
- **deps:** update angular monorepo to v14 ([c620315](https://github.com/tsparticles/tsparticles/commit/c620315e06a16e0129acef06a4dac6505b4ce456))
- **deps:** update angular monorepo to v15 ([7f07d5c](https://github.com/tsparticles/tsparticles/commit/7f07d5c529ec79fc4d23209ecac28e8540b1dfbf))
- **deps:** update capacitor monorepo ([57a478c](https://github.com/tsparticles/tsparticles/commit/57a478c0ea1459ce310070a57dd9cbe95df69446))
- **deps:** update capacitor monorepo ([405fb46](https://github.com/tsparticles/tsparticles/commit/405fb46102a790fb686f05651c6b414876a0900f))
- **deps:** update capacitor monorepo ([eaeea3b](https://github.com/tsparticles/tsparticles/commit/eaeea3b5cc7a0589d2883d371aa756104c1bace8))
- **deps:** update capacitor monorepo ([f501b7e](https://github.com/tsparticles/tsparticles/commit/f501b7e93bb14fd04dfabea7e54948dca9e5219a))
- **deps:** update capacitor monorepo ([5bf40c2](https://github.com/tsparticles/tsparticles/commit/5bf40c2b300f67244341589dd5cb8671005f6921))
- **deps:** update capacitor monorepo ([628db0f](https://github.com/tsparticles/tsparticles/commit/628db0f31e93f6e035b8bf0a96ef48c391afefc9))
- **deps:** update capacitor monorepo to v4 ([a63d3a0](https://github.com/tsparticles/tsparticles/commit/a63d3a005ff47dd38ca7924b29267f4796ffebdb))
- **deps:** update dependency @capacitor/app to v1.1.1 ([0c14c5f](https://github.com/tsparticles/tsparticles/commit/0c14c5ff2e395de95e4345b5842927a73652082b))
- **deps:** update dependency @capacitor/app to v1.1.1 ([97901cd](https://github.com/tsparticles/tsparticles/commit/97901cd59e3dd5830d9d3e864eab187980f50d8e))
- **deps:** update dependency @capacitor/app to v1.1.1 ([bd69e38](https://github.com/tsparticles/tsparticles/commit/bd69e38aaf9ab0f405e33ba98132195ec5e98559))
- **deps:** update dependency @capacitor/core to v3.4.2 ([aa44c98](https://github.com/tsparticles/tsparticles/commit/aa44c9855cd819c90d6676a7c547ddd1b3de727c))
- **deps:** update dependency @capacitor/core to v3.4.2 ([b488e20](https://github.com/tsparticles/tsparticles/commit/b488e20ac54a48883bf7388ce33d6d71833cdec9))
- **deps:** update dependency @capacitor/core to v3.4.3 ([392a949](https://github.com/tsparticles/tsparticles/commit/392a949121753f9fee42a2d709b7cfca1c20b834))
- **deps:** update dependency @capacitor/core to v3.5.0 ([581bb7e](https://github.com/tsparticles/tsparticles/commit/581bb7e2f4f6aceb3535daf9223954a80f2daa81))
- **deps:** update dependency @ionic/angular to v6 ([b20503f](https://github.com/tsparticles/tsparticles/commit/b20503ff2a29f6c8617f42c764c8a868fc334c5f))
- **deps:** update dependency fs-extra to v11 ([e82352a](https://github.com/tsparticles/tsparticles/commit/e82352a685960603a58fb222f91d157ee65967de))
- **deps:** update dependency gh-pages to v4 ([cf6e957](https://github.com/tsparticles/tsparticles/commit/cf6e9577132afcec26410f7321fcf5ffcfb05930))
- **deps:** update dependency inferno to v8 ([f4f0419](https://github.com/tsparticles/tsparticles/commit/f4f04197f966a4d512f5be0c37097e963889336e))
- **deps:** update dependency jsdom to v21 ([85a816a](https://github.com/tsparticles/tsparticles/commit/85a816a2f5389afffc3a75b9e6c3bbd754a48db1))
- **deps:** update dependency jsdom to v22 ([5f8737a](https://github.com/tsparticles/tsparticles/commit/5f8737a5d3635947da822127d395a971d8feee4d))
- **deps:** update dependency minify to v10 ([eb16db3](https://github.com/tsparticles/tsparticles/commit/eb16db3e709b42517ee1ae524feaa473a9ff7590))
- **deps:** update dependency minify to v8 ([e2ffbec](https://github.com/tsparticles/tsparticles/commit/e2ffbec6b4c83a847450c1edc8b8f114f45c0eff))
- **deps:** update dependency minify to v8 ([3b7d7d0](https://github.com/tsparticles/tsparticles/commit/3b7d7d0fd7d71d014d0f6aa87453beba4f048d0f))
- **deps:** update dependency minify to v9 ([a12fb3e](https://github.com/tsparticles/tsparticles/commit/a12fb3e6f2a94677b4be32ebc69a17b085d2f3d2))
- **deps:** update dependency next to v12.2.4 [security] ([8ac6931](https://github.com/tsparticles/tsparticles/commit/8ac6931121a264d986f96e0a59db517ccb404451))
- **deps:** update dependency preact-router to v4 ([c80c3a3](https://github.com/tsparticles/tsparticles/commit/c80c3a39d7dcc44d6c173e360c7a9a07d4f60efb))
- **deps:** update dependency preact-router to v4 ([46d8edb](https://github.com/tsparticles/tsparticles/commit/46d8edb1a0d5d1047ddcf4258d895756a8f9cf7a))
- **deps:** update dependency rimraf to v4.4.1 ([370d1ca](https://github.com/tsparticles/tsparticles/commit/370d1ca4d3bb0ea8bfe5fb3e0f5e1d74f45f4de6))
- **deps:** update dependency rimraf to v5 ([c29cbc4](https://github.com/tsparticles/tsparticles/commit/c29cbc43ed0d3522b718e7236a48eae9b91cde43))
- **deps:** update dependency rimraf to v5.0.1 ([6627473](https://github.com/tsparticles/tsparticles/commit/66274734c70b5759c59f7e949c8fcb2c8529bdf2))
- **deps:** update dependency riot to v7 ([116fa3f](https://github.com/tsparticles/tsparticles/commit/116fa3f0808bb8e1e3df767513ebcb82c2f9e0e5))
- **deps:** update dependency rxjs to ~7.4.0 ([048238b](https://github.com/tsparticles/tsparticles/commit/048238b7b14b1ee49356afa47e5c7aa0ab4ac1f0))
- **deps:** update dependency rxjs to ~7.5.0 ([f2d0505](https://github.com/tsparticles/tsparticles/commit/f2d0505863dafba475f8d6275d6474a54970a814))
- **deps:** update dependency rxjs to ~7.6.0 ([250ef9c](https://github.com/tsparticles/tsparticles/commit/250ef9c3ff73fbde55abc05aa7183e280fd7f297))
- **deps:** update dependency rxjs to ~7.8.0 ([0345e0b](https://github.com/tsparticles/tsparticles/commit/0345e0becfd68e7e785e3a47007b9ea362934b49))
- **deps:** update dependency rxjs to v7 ([0b09194](https://github.com/tsparticles/tsparticles/commit/0b0919449fff69eec029e00dbab9f1d683f84682))
- **deps:** update dependency sirv-cli to v2 ([176dc1d](https://github.com/tsparticles/tsparticles/commit/176dc1dc15c080032ad2f2addc59be6efce6248d))
- **deps:** update dependency zone.js to ~0.12.0 ([eb78579](https://github.com/tsparticles/tsparticles/commit/eb7857971c8919d4c7b009c10790ece14d79cfe4))
- **deps:** update react monorepo to v18 ([3f6aa46](https://github.com/tsparticles/tsparticles/commit/3f6aa46e399d0092ae13ba494db86256c0d05c40))
- **deps:** update react monorepo to v18 ([79e531d](https://github.com/tsparticles/tsparticles/commit/79e531dc77dd73c9493e30e9eb23f5620a860ea9))
- **deps:** update react monorepo to v18 ([4a434e6](https://github.com/tsparticles/tsparticles/commit/4a434e6217f7b65291da2a053af8f2ded70c879c))
- **deps:** update react monorepo to v18.1.0 ([6b45793](https://github.com/tsparticles/tsparticles/commit/6b457937c41d7681a2135dfcb6ff220e578f22bb))
- do not load particles on the Node.js side and make its loading cancellable ([6711708](https://github.com/tsparticles/tsparticles/commit/67117085c3e2da281216a18933f53d3f9b731136))
- editor fixed with new color refactoring ([b09a5c8](https://github.com/tsparticles/tsparticles/commit/b09a5c849317cef93469203c67381ab8d5877cae))
- emitter duration fixed ([0a3b0cb](https://github.com/tsparticles/tsparticles/commit/0a3b0cb389bd3f5e0bd417bc6e232e0aad7ae108))
- emitter play/pause were not working fine from container ([f7faf7b](https://github.com/tsparticles/tsparticles/commit/f7faf7b69887f386375551d0290e4fea477fdc06))
- emitters uses the main loop, so they pause/play with the same particles logic ([a58c4de](https://github.com/tsparticles/tsparticles/commit/a58c4deb9cd1f00082212830bad16aa04880cf2c))
- fix an import and a return ([22a5a98](https://github.com/tsparticles/tsparticles/commit/22a5a983f46becc83384bed858ca4b43cc98b155))
- fix linker plugin issue ([b9505e2](https://github.com/tsparticles/tsparticles/commit/b9505e2453e893a0a30fd483595de412c70dda3c))
- fix linker plugin issue ([54ed421](https://github.com/tsparticles/tsparticles/commit/54ed42199d555162dc2c4e496f6ce5a8d53bb1e8))
- fix options loading issue in absorbers and emitters ([6afaf3e](https://github.com/tsparticles/tsparticles/commit/6afaf3e4abd31fc63746358ccea1e21bfb754142))
- fix preact component update ([1c023d7](https://github.com/tsparticles/tsparticles/commit/1c023d7a26ba51dc1c599c004354675bbde70385))
- fix responsive screen size ([6d5cdd7](https://github.com/tsparticles/tsparticles/commit/6d5cdd70ac72fea5db4c8412d2c057903ed8b1b2))
- fixed [#1587](https://github.com/tsparticles/tsparticles/issues/1587) ([1b8e75b](https://github.com/tsparticles/tsparticles/commit/1b8e75b509e4d410711c2ab0d3771ec3b5634e95))
- fixed [#1683](https://github.com/tsparticles/tsparticles/issues/1683) ([36d2073](https://github.com/tsparticles/tsparticles/commit/36d2073ea559b60173e6e74fb00aa4e1658ef24d)), closes [#1682](https://github.com/tsparticles/tsparticles/issues/1682)
- fixed [#618](https://github.com/tsparticles/tsparticles/issues/618) ([aa6fe99](https://github.com/tsparticles/tsparticles/commit/aa6fe9935b289178ec84b93dcd31160ed3107369))
- fixed angular demo ([16a219b](https://github.com/tsparticles/tsparticles/commit/16a219bffecd38b7e30d6a008dba0c0d0f0cf6eb))
- fixed angular readme, closes [#2297](https://github.com/tsparticles/tsparticles/issues/2297) ([5f51b87](https://github.com/tsparticles/tsparticles/commit/5f51b87a6fca58ee88ae51a17dbd5e0d1911b3c6))
- fixed backcolor when undefined ([d237d30](https://github.com/tsparticles/tsparticles/commit/d237d30397606fe2fcd8fc313d025b8dee653028))
- fixed background mode canvas reset ([f78252a](https://github.com/tsparticles/tsparticles/commit/f78252afee4363311c039da79216c848647da51e))
- fixed bigCircle info ([4a7b9e3](https://github.com/tsparticles/tsparticles/commit/4a7b9e3d37a078c904b24c100f34f2e53bc90dc9))
- fixed bounce for [#739](https://github.com/tsparticles/tsparticles/issues/739) ([738a16f](https://github.com/tsparticles/tsparticles/commit/738a16f1d50780c961d7c258e97b40d94762057e))
- fixed bounce on rectangular divs ([593c021](https://github.com/tsparticles/tsparticles/commit/593c0212feef94a81578d46c032c458dafa6819a))
- fixed broken movement in 1.31 ([6787035](https://github.com/tsparticles/tsparticles/commit/6787035c746bdc11055d00ca83869ed837258ec8))
- fixed bug [#748](https://github.com/tsparticles/tsparticles/issues/748) and a rotate path issue ([a8dad54](https://github.com/tsparticles/tsparticles/commit/a8dad540d4f98d77c5add63358021f245841670b))
- fixed bug for non existing interactivity object on mouse finish ([7ebb73d](https://github.com/tsparticles/tsparticles/commit/7ebb73d9a640e6d8a3474748c8ec297771a1a071))
- fixed bug for particles with radius <= 0 ([b0481ab](https://github.com/tsparticles/tsparticles/commit/b0481abc86e162bc200f19d3bc872d16fc7ab117))
- fixed canvas mask plugin size output with new multiline support ([9b00acc](https://github.com/tsparticles/tsparticles/commit/9b00acced4f670da880a045a6b963a19a38b4e3b))
- fixed class attributes on solid component ([639680a](https://github.com/tsparticles/tsparticles/commit/639680a663d865eb71b1986607f11e20fd7a24ca))
- fixed click handler with touch events ([ad4bf8a](https://github.com/tsparticles/tsparticles/commit/ad4bf8a56cb7e110114c8ec25dab1151c440f212))
- fixed click handler, it wasn't working fine ([fd9873b](https://github.com/tsparticles/tsparticles/commit/fd9873b250d236b196cc7ff952d237f2768fb26b))
- fixed click handler, it wasn't working fine ([f0a8170](https://github.com/tsparticles/tsparticles/commit/f0a81705f0f7a0ef51fc21344a7d35a02b11ad22))
- fixed code duplication in links plugin ([cb384cf](https://github.com/tsparticles/tsparticles/commit/cb384cf893d89d823d4ca439851c3ce7dc7b65b8))
- fixed confetti preset ([e3ff29f](https://github.com/tsparticles/tsparticles/commit/e3ff29f63b7df15f69dee5188a811fe122aaf00b))
- fixed confetti preset ([408c35e](https://github.com/tsparticles/tsparticles/commit/408c35ea153622e9c6bc7c69983a2e2e3c15a4b9))
- fixed confetti preset, added roll options ([d49b572](https://github.com/tsparticles/tsparticles/commit/d49b572f62def708eed29d28cb8a63622733862f))
- fixed confetti shape ([a6fbc72](https://github.com/tsparticles/tsparticles/commit/a6fbc72ebc05646d366ae199c8c55fbfe69510dc))
- fixed connect links options ([5eb3186](https://github.com/tsparticles/tsparticles/commit/5eb31866b3a9fe1328969c254f2fff0be995b1f5))
- fixed container duration, using it as seconds instead of milliseconds ([ba05eec](https://github.com/tsparticles/tsparticles/commit/ba05eec31ae30dffff6871669a34360547663605))
- fixed container refresh ([9e0c71e](https://github.com/tsparticles/tsparticles/commit/9e0c71ea8f73562f53027bb08c13603dd90157c8))
- fixed correctly both [#4031](https://github.com/tsparticles/tsparticles/issues/4031) and [#4385](https://github.com/tsparticles/tsparticles/issues/4385) ([6b57b69](https://github.com/tsparticles/tsparticles/commit/6b57b69585f931478118bd466dcdce9bbc90fa79))
- fixed deletion when surpassing limit and z index is enabled ([80cb9ce](https://github.com/tsparticles/tsparticles/commit/80cb9ce0b498db45d516da6f024d3f422f9a0cab))
- fixed demos ([ac11cab](https://github.com/tsparticles/tsparticles/commit/ac11cab60705a1cfc2b50453349389bfc9c31bf6))
- fixed double mouse events on mobile using pointer events, closes [#4622](https://github.com/tsparticles/tsparticles/issues/4622) ([1019fa4](https://github.com/tsparticles/tsparticles/commit/1019fa431f8a43cbd45d6adeb5adf94433e6e04b))
- fixed editor ([d78892e](https://github.com/tsparticles/tsparticles/commit/d78892ea1af4ad47f677af0bbbae2272eea5e5b4))
- fixed editor for v2.2 ([ae41163](https://github.com/tsparticles/tsparticles/commit/ae41163473095aba0083478a47c70d1cc44bf250))
- fixed editor issue with particles bounce factors ([093080d](https://github.com/tsparticles/tsparticles/commit/093080d0d10c1d9bce3092356f0e04e1a1bfd174))
- fixed editor issue with particles bounce factors ([202890d](https://github.com/tsparticles/tsparticles/commit/202890d274c305af83390851912d307e5cf82a95))
- fixed editor issue with particles bounce factors ([e809e7d](https://github.com/tsparticles/tsparticles/commit/e809e7ddef8267f075758aad46032d303da4f71a))
- fixed editor issue with particles bounce factors ([c14f41c](https://github.com/tsparticles/tsparticles/commit/c14f41cf7097d034f99ec3d271fb2e7fdde73152))
- fixed editor issues ([ff3fdd3](https://github.com/tsparticles/tsparticles/commit/ff3fdd318f2c503b1e201afaa0b77e4337c2fd81))
- fixed editor properties, missing themes for now ([8598460](https://github.com/tsparticles/tsparticles/commit/85984607f96f0207ebb9ed4ecce55f63929dfd53))
- fixed emitter issue on first start, closes [#3074](https://github.com/tsparticles/tsparticles/issues/3074) ([79fe654](https://github.com/tsparticles/tsparticles/commit/79fe654b0c4707337d3ceea7509cf115feddaa05))
- fixed emitters after 1.24.0 ([5693fdb](https://github.com/tsparticles/tsparticles/commit/5693fdbdab397aed482466945949a0eb6ecb88cc))
- fixed emitters issues ([c9d9a51](https://github.com/tsparticles/tsparticles/commit/c9d9a51e41fdc77a9bf544a09d979d8c2f6b10d5))
- fixed export configuration method of container ([f7c3c7f](https://github.com/tsparticles/tsparticles/commit/f7c3c7f210017e91ac3fa5a54a911d714d207ca5))
- fixed exports of engine ([f8a676b](https://github.com/tsparticles/tsparticles/commit/f8a676be85be237098712cb94387677a5ff0cf4d))
- fixed fire preset using the new density values ([94c1648](https://github.com/tsparticles/tsparticles/commit/94c1648dd85afb447c309f04f7cea8041aebf895))
- fixed fireworks presets ([3402e46](https://github.com/tsparticles/tsparticles/commit/3402e46c7a6c945c481b563fa633fd6095f9b377))
- fixed flashing issue with background mask, closes [#3514](https://github.com/tsparticles/tsparticles/issues/3514) ([6f74bf1](https://github.com/tsparticles/tsparticles/commit/6f74bf1ab62587c7f2352bfe6f72ea29bb0a31fc))
- fixed flashing issue with resize ([4e44c8e](https://github.com/tsparticles/tsparticles/commit/4e44c8e368561195441c7cd153e811e7e410e7a4))
- fixed frozen frames (more than 1 seconds), this will fix the issue with pause on blur ([5a933c1](https://github.com/tsparticles/tsparticles/commit/5a933c130d85593e9d0772bb9eb2b7a61f643712))
- fixed gravity on retina displays and an issue with inverse gravity ([54c28d1](https://github.com/tsparticles/tsparticles/commit/54c28d197918614367a2cf81a4e78f7330b23181))
- fixed ICoordinates types ([3d6fa2d](https://github.com/tsparticles/tsparticles/commit/3d6fa2d9654c4e6e3eb3f076356c02de76219de5))
- fixed image drawer when refreshing the container ([8625dd1](https://github.com/tsparticles/tsparticles/commit/8625dd12f1d8059ba89299f9141d40e00c4ad028))
- fixed images shape options ([8964fe6](https://github.com/tsparticles/tsparticles/commit/8964fe6dd3b2556de47ba307fe87306764672bcc))
- fixed infection plugin ([901b9ce](https://github.com/tsparticles/tsparticles/commit/901b9cef9f3f6df333200d52d712057b7c7fe59c))
- fixed install script for Node 8.x, fixes [#966](https://github.com/tsparticles/tsparticles/issues/966) ([3870cea](https://github.com/tsparticles/tsparticles/commit/3870ceaaa10af54257de21458c060552fb1b53d5))
- fixed issue [#1594](https://github.com/tsparticles/tsparticles/issues/1594) ([7ce7081](https://github.com/tsparticles/tsparticles/commit/7ce7081832cad7d86dd054eefbd88667799c92e3))
- fixed issue on container guard check, fixes [#4679](https://github.com/tsparticles/tsparticles/issues/4679) ([953767d](https://github.com/tsparticles/tsparticles/commit/953767d8f1d616aa58759efc8b63730cb0f94811))
- fixed issue with 0 positions on x and y with emitters ([63e8a11](https://github.com/tsparticles/tsparticles/commit/63e8a115614ca106375fdae7f77cd73181ede96a))
- fixed issue with animation random size, multiplying again the pixel ratio ([3e89c7b](https://github.com/tsparticles/tsparticles/commit/3e89c7bbc3380defd333253cc7a0cb36ab6d1592))
- fixed issue with canvas resize ([4c72a96](https://github.com/tsparticles/tsparticles/commit/4c72a96c707266da6cb1b5081bc7b504c5cfb3de))
- fixed issue with collisions, fixes [#2586](https://github.com/tsparticles/tsparticles/issues/2586), fixes [#2380](https://github.com/tsparticles/tsparticles/issues/2380) ([204cb8d](https://github.com/tsparticles/tsparticles/commit/204cb8dc188cf2c37d746652d4ea3effde2a5b9b))
- fixed issue with destroyed containers, fixes [#4385](https://github.com/tsparticles/tsparticles/issues/4385), fixes [#4413](https://github.com/tsparticles/tsparticles/issues/4413), fixes [#4534](https://github.com/tsparticles/tsparticles/issues/4534) ([4d22425](https://github.com/tsparticles/tsparticles/commit/4d22425210f64b937a5d1b7bf825624b3ed5f2b6)), closes [#4532](https://github.com/tsparticles/tsparticles/issues/4532)
- fixed issue with detectsOn with non "window" values, fixes [#4606](https://github.com/tsparticles/tsparticles/issues/4606) ([91f7890](https://github.com/tsparticles/tsparticles/commit/91f78904474b9b021c783342c5968e3debe035c4))
- fixed issue with dynamic imports and async loading ([b7f444b](https://github.com/tsparticles/tsparticles/commit/b7f444b1ef279083572e3a52f341d39091c885e6))
- fixed issue with emitters and themes, they weren't applied correctly ([3a9dcae](https://github.com/tsparticles/tsparticles/commit/3a9dcaebed687277db76f7f1016e3835284b0d48))
- fixed issue with initial window resize ([f863bdc](https://github.com/tsparticles/tsparticles/commit/f863bdcf144e15b9b24f9edbcfbd9137b92e93c5))
- fixed issue with match media query, fixed [#84](https://github.com/tsparticles/tsparticles/issues/84) (again) ([7784898](https://github.com/tsparticles/tsparticles/commit/7784898e703dc04ae5b7cf7d69a9fb18baece16c))
- fixed issue with new bounce active conditions ([9be2b73](https://github.com/tsparticles/tsparticles/commit/9be2b730ebbfe4c6ddbea91423aeb791e1d7de02))
- fixed issue with new resize checks ([0cce40c](https://github.com/tsparticles/tsparticles/commit/0cce40cf3faeff00c3ef5f5ffab3575e38aca5a0))
- fixed issue with non-generated canvas elements, closes [#4228](https://github.com/tsparticles/tsparticles/issues/4228) ([297e974](https://github.com/tsparticles/tsparticles/commit/297e9740580e11cf2c8b98a5a9e88736fdf855e4))
- fixed issue with opacity and svg with color replaced, closes [#4532](https://github.com/tsparticles/tsparticles/issues/4532) ([9119b61](https://github.com/tsparticles/tsparticles/commit/9119b61cd6f5cc4a7bcc756f08dd700a77713666))
- fixed issue with particles rotated randomically without a rotate config ([fe1b0f7](https://github.com/tsparticles/tsparticles/commit/fe1b0f7a363382603645671587df15c48f42b22e))
- fixed issue with path generators ([29644fc](https://github.com/tsparticles/tsparticles/commit/29644fc7a281fae1c438dee74e43dd611ec7af07))
- fixed issue with polygon mask bounce on edges ([3d9f1f5](https://github.com/tsparticles/tsparticles/commit/3d9f1f54fe54303efd548d5515abe1f63dbf151b))
- fixed issue with reduce duplicates flag, fixes [#4805](https://github.com/tsparticles/tsparticles/issues/4805) ([1d3fe78](https://github.com/tsparticles/tsparticles/commit/1d3fe78d63bf7fa27dc6f9eb97249ed0b6029b2e))
- fixed issue with rgb(), hsl() and hsv() values ([de63545](https://github.com/tsparticles/tsparticles/commit/de635453b874cff34bc5bef6d0bdbe6cb83350bf))
- fixed issue with size and opacity range ([84e9c16](https://github.com/tsparticles/tsparticles/commit/84e9c16ce0e0ea194cb82bdd1c62839809ee621b))
- fixed issue with size and opacity updaters ([f81e228](https://github.com/tsparticles/tsparticles/commit/f81e2280e3cff3942bdd8037df658b169d07ed30))
- fixed issue with stroke options loading ([9633356](https://github.com/tsparticles/tsparticles/commit/9633356a62e3654c3a5c11508bfefe7b255c6f32))
- fixed issue with themes/responsive options and canvas background ([c43fc96](https://github.com/tsparticles/tsparticles/commit/c43fc96e1120ae8026099b454e106ac7b09da185))
- fixed issues with absorbers and emitters plugins Container extension methods ([ce196be](https://github.com/tsparticles/tsparticles/commit/ce196bebd035281c08b5c77c5301ba1ebd7e734f))
- fixed issues with links colors and themes, fixes [#4841](https://github.com/tsparticles/tsparticles/issues/4841) ([34b570d](https://github.com/tsparticles/tsparticles/commit/34b570d780aa305d6e731a8c0b66375d65d40835))
- fixed issues with moveSpeed 0 ([6c9dd6e](https://github.com/tsparticles/tsparticles/commit/6c9dd6e1490e8d6f49188e1b2d4cff92d7a9c610))
- fixed issues with svelte 3.41.0 ([113c1c9](https://github.com/tsparticles/tsparticles/commit/113c1c9675eb365dedbedbc8ea39a8116ef66da8))
- fixed jquery component ([c1b01fd](https://github.com/tsparticles/tsparticles/commit/c1b01fd5395d203e48ca84cc8c8fa22e4061fffa))
- fixed life duration/delay sync options ([2db867c](https://github.com/tsparticles/tsparticles/commit/2db867cf52c9f26c431a6d88fabace0ca3f9b200))
- fixed line shape ([5c1c612](https://github.com/tsparticles/tsparticles/commit/5c1c6120af7e10abf26252c3c1be632675bfd3a5))
- fixed links broken with a previous commit, updated object-gui ([24b2872](https://github.com/tsparticles/tsparticles/commit/24b2872ef736efd5e03b529a94e3f695c4504e86))
- fixed missing plugins in wordpress component ([093460b](https://github.com/tsparticles/tsparticles/commit/093460b7716276644ec72666af7fcaf1efe0bddd))
- fixed more enum typings ([cc5e52d](https://github.com/tsparticles/tsparticles/commit/cc5e52d9f271c16125432e285503e7e7bd7bc71e))
- fixed more enum typings ([eed6c1f](https://github.com/tsparticles/tsparticles/commit/eed6c1f2237d78aae68beabc0c055e60770fe557))
- fixed more enum typings ([ae6501c](https://github.com/tsparticles/tsparticles/commit/ae6501c4c8ab3cbcc4d3eeb01dfe54599df88c47))
- fixed move decay type, it should be ranged ([113b6c0](https://github.com/tsparticles/tsparticles/commit/113b6c089ffda8b34188386332161f384e709a4a))
- fixed movement with broken values, fixes [#1477](https://github.com/tsparticles/tsparticles/issues/1477) ([59bb585](https://github.com/tsparticles/tsparticles/commit/59bb5856a0e70a6c4eb0d3e959b835c4f0ea42d1))
- fixed multiline text shape and relative demo ([18ebe89](https://github.com/tsparticles/tsparticles/commit/18ebe89bfcbd94d3d3865d3bfd08381c4c0c0cf2))
- fixed new multiple particles feature and particle destroy method ([aee6eff](https://github.com/tsparticles/tsparticles/commit/aee6effe57407c354c2648f2f3661981ed38a995))
- fixed older typescript version ([8665193](https://github.com/tsparticles/tsparticles/commit/8665193d54f49c85a42f17d7c2de34371cf91e38))
- fixed other animations with reduced motion ([4ba8dfd](https://github.com/tsparticles/tsparticles/commit/4ba8dfd6213261ea35b0c4426dffd7e93e1eecb9))
- fixed other shapes, multiline text had the same text bug ([3b6e7fc](https://github.com/tsparticles/tsparticles/commit/3b6e7fc86d300cf28d4bb0a178427d1b9aff21ac))
- fixed out mode when particles are moved outside the canvas bounds, closes [#4247](https://github.com/tsparticles/tsparticles/issues/4247) ([c54e2c6](https://github.com/tsparticles/tsparticles/commit/c54e2c6da7b79782e231efd7384285fd9771a9eb))
- fixed out of canvas out mode ([1f17c60](https://github.com/tsparticles/tsparticles/commit/1f17c60587c81ca8a556dcd6eb6168da32f15371))
- fixed out of canvas/bounce code mess ([28d16c0](https://github.com/tsparticles/tsparticles/commit/28d16c0bd8d81590b7d9cc1671aa034365ff9604))
- fixed overlapping issues ([442777c](https://github.com/tsparticles/tsparticles/commit/442777cac2428168e099bb2c95cd8c580206ee50))
- fixed package.json typos ([5c0cb15](https://github.com/tsparticles/tsparticles/commit/5c0cb15e21efa547b5253a57d4497686eecfbe61))
- fixed package.json, the wrong ts version was specified ([b88c6c0](https://github.com/tsparticles/tsparticles/commit/b88c6c0289242a2378055f28b96cbcc861f6151a))
- fixed parent interactivity mode ([38a37f2](https://github.com/tsparticles/tsparticles/commit/38a37f2508043f2a7c0f0a0e5bf570aa1d3317fc))
- fixed particle options override without shape type ([26e5fec](https://github.com/tsparticles/tsparticles/commit/26e5fecbd40b08974f0ca6a81b9318c48b7f4b82))
- fixed particles attract mode ([180148d](https://github.com/tsparticles/tsparticles/commit/180148d8cfc12d1250624b5cdde0d35acfebe5a4))
- fixed particles for latest changes ([2491c10](https://github.com/tsparticles/tsparticles/commit/2491c108cd5f91c8e0527f5272c260c66b7bb167))
- fixed particles number limit ([7708f92](https://github.com/tsparticles/tsparticles/commit/7708f920c62e7b77dd27e481863601f138fdde1f))
- fixed path rotation with noise setting, path rotation now ignores rotate animation ([554fef1](https://github.com/tsparticles/tsparticles/commit/554fef1058f5795c2fa8ae5294e0038e6703f53e))
- fixed pause on blur ([a7bd28f](https://github.com/tsparticles/tsparticles/commit/a7bd28f547a02434c188cdee4aa035424996559e))
- fixed plugin loading for absorbers and emitters ([5c5a9f5](https://github.com/tsparticles/tsparticles/commit/5c5a9f5e25bc1544909a4af8f4df8aa1e6383207))
- fixed polygon path generator ([146afb6](https://github.com/tsparticles/tsparticles/commit/146afb67dd0ced634f6c54d21c86d3b3372e87b6))
- fixed polygon path options ([4eac27c](https://github.com/tsparticles/tsparticles/commit/4eac27c11f6d5ece392b2a75368e57a0186a57ff))
- fixed preact build ([c636136](https://github.com/tsparticles/tsparticles/commit/c6361361d09a2a9552597003c5191189c8546b7e))
- fixed preact definitions to fix [#1003](https://github.com/tsparticles/tsparticles/issues/1003) ([778f556](https://github.com/tsparticles/tsparticles/commit/778f55602659b100837a6639cf5e4deb63b5065e))
- fixed prefers reduced motion query ([6a39ff4](https://github.com/tsparticles/tsparticles/commit/6a39ff4429bcc5158767e135b32b5c8ba8c473c5))
- fixed priority on canvas styles ([3cc3d97](https://github.com/tsparticles/tsparticles/commit/3cc3d97bb01ee9ae265b33fdba636dde9c696355))
- fixed random color ([a9ff25a](https://github.com/tsparticles/tsparticles/commit/a9ff25aa47dd9095c117844b6c0c6d9601851948))
- fixed react-tsparticles typescript template ([04a4d10](https://github.com/tsparticles/tsparticles/commit/04a4d100b97bd5828d7346c7277c5b47bd8f9208))
- fixed React/Preact/Inferno component properties/state definition, closes [#922](https://github.com/tsparticles/tsparticles/issues/922) ([6da46b2](https://github.com/tsparticles/tsparticles/commit/6da46b239ec8a87cac96b50a39cb1e999f022998))
- fixed replace svg color after new changes ([15e452f](https://github.com/tsparticles/tsparticles/commit/15e452fca158e2c0730aab806983d1857e69a8e9))
- fixed restoring canvas when not generated after full screen set, closes [#4291](https://github.com/tsparticles/tsparticles/issues/4291) ([28acc87](https://github.com/tsparticles/tsparticles/commit/28acc876335ed062fa14cfaa296dfaee0cdee8c9))
- fixed roll and tilt updaters ([d4a7df3](https://github.com/tsparticles/tsparticles/commit/d4a7df3c982dc0332890d16244d7df320cd5fd11))
- fixed rotate following path ([cd7ed78](https://github.com/tsparticles/tsparticles/commit/cd7ed789545bd38f68369407af08e4c96d6a1230))
- fixed rotation animation issues ([3641ff4](https://github.com/tsparticles/tsparticles/commit/3641ff467bb2c7737c1c5c73bc094b408bcec8c7))
- fixed rounded rect shape ([a5b844a](https://github.com/tsparticles/tsparticles/commit/a5b844a6f2f104bf08e1f8ae4946a01e081f4a1e))
- fixed some components init functions, they must be async ([0541dfa](https://github.com/tsparticles/tsparticles/commit/0541dfa82fb04264e2cd01ffd25e458b72847fdb))
- fixed some exports and comments ([389d82c](https://github.com/tsparticles/tsparticles/commit/389d82c7cf2786f2d32f54683779bd6bda96a877))
- fixed some plugins, they weren't loading correctly the options ([00053b4](https://github.com/tsparticles/tsparticles/commit/00053b4ea90fcc4385637b6a1aad955643a712b1))
- fixed some readmes ([93f371a](https://github.com/tsparticles/tsparticles/commit/93f371ab82a5074d34ec7632ade41edc3dbf0ec7))
- fixed some regex, added support for rgba/hsla/hsva string values with alpha % ([84b31fe](https://github.com/tsparticles/tsparticles/commit/84b31fefe25a7bec93f8942036d1af51e4749bbc))
- fixed spiral shape using pixel ratio ([e651ed0](https://github.com/tsparticles/tsparticles/commit/e651ed0665e87e9702494405a539210d0a92f9f7))
- fixed start types for size and opacity ([0696018](https://github.com/tsparticles/tsparticles/commit/06960183db42cba1b1f1a8077660ba8c801c9e18))
- fixed start value for size and opacity, previous fix wasn't good enough ([fce05fb](https://github.com/tsparticles/tsparticles/commit/fce05fb496432b0d80c047f839383e54c70e0ca8))
- fixed svelte component, reverted to an older svelte version for now, closes [#1924](https://github.com/tsparticles/tsparticles/issues/1924) ([80a88be](https://github.com/tsparticles/tsparticles/commit/80a88beaeb8a11b83c3f602234da0ec2cfadc10e))
- fixed svelte componente, it was having issues with TypeScript syntax inside ([1a4b01d](https://github.com/tsparticles/tsparticles/commit/1a4b01d2efaff7ed848c1606fb3e53628b6ffd94))
- fixed svelte typings, closes [#4131](https://github.com/tsparticles/tsparticles/issues/4131) ([27f1bdb](https://github.com/tsparticles/tsparticles/commit/27f1bdba71ea22f116bc882c0de86f18ed1f0573))
- fixed text drawer particle init ([8092a39](https://github.com/tsparticles/tsparticles/commit/8092a39e9171372aa2f4f56d2285c1b2177225a3))
- fixed themes ([95d5596](https://github.com/tsparticles/tsparticles/commit/95d55969536b8e30f6caf03f86aef7400129389d))
- fixed tilt back/front colors ([657585f](https://github.com/tsparticles/tsparticles/commit/657585f22d7fefa95df1cde16d6c68522fcfb34b))
- fixed type of particlesLoaded in particles.vue3, thanks to [#3129](https://github.com/tsparticles/tsparticles/issues/3129) by [@zzhenryquezz](https://github.com/zzhenryquezz) ([0ad7b70](https://github.com/tsparticles/tsparticles/commit/0ad7b70129ee11cae27b02475ae9f6e03a5a800c))
- fixed typings for tsParticles load methods ([847bbbe](https://github.com/tsparticles/tsparticles/commit/847bbbef680d72c50db6dc6ef4d3b297c9b82355))
- fixed typings in onDiv configuration, the DivType accepts also valid string values now ([164da18](https://github.com/tsparticles/tsparticles/commit/164da18be5f3feabbc7c367469446e3446cbb5f4))
- fixed typings in onDiv configuration, the DivType accepts also valid string values now ([a4aa0a3](https://github.com/tsparticles/tsparticles/commit/a4aa0a3d8a249143489052ad474e4cf5b03a6bbb))
- fixed typo in fireworks bundle exported types ([bf5b88a](https://github.com/tsparticles/tsparticles/commit/bf5b88a0243b268cad8327c70006229dbf1bc49a))
- fixed volume images position ([54c1b7d](https://github.com/tsparticles/tsparticles/commit/54c1b7d9555f486e44a9216cb479ba8879b7f688))
- fixed window resize fired during the initialization ([ffdc255](https://github.com/tsparticles/tsparticles/commit/ffdc255007f47d2161f56f865968b09bc5c5a53b))
- fixed wobble updater ([cd13fca](https://github.com/tsparticles/tsparticles/commit/cd13fca6bad6611926e5f01a43ba6412b79fb608))
- fixed wordpress plugin ([73118cc](https://github.com/tsparticles/tsparticles/commit/73118cc6563453300c99818eb6efd768b9e553d0))
- fixes [#2241](https://github.com/tsparticles/tsparticles/issues/2241) ([b5802df](https://github.com/tsparticles/tsparticles/commit/b5802dfcbf61f7d236cecc60e141ddd77d4a3d06))
- fixes [#2329](https://github.com/tsparticles/tsparticles/issues/2329) ([1982442](https://github.com/tsparticles/tsparticles/commit/1982442b6084f15ce40559c9391f097563728ff2))
- fixes [#508](https://github.com/tsparticles/tsparticles/issues/508), some values were excluded ([f0cb970](https://github.com/tsparticles/tsparticles/commit/f0cb97015ff39c3a3db5ce5cdb8301b316cc8405))
- fixes [#700](https://github.com/tsparticles/tsparticles/issues/700) ([3383b2b](https://github.com/tsparticles/tsparticles/commit/3383b2bf872709cccaf7562fc09262efb889ed43))
- fixes [#831](https://github.com/tsparticles/tsparticles/issues/831) ([3d17b4a](https://github.com/tsparticles/tsparticles/commit/3d17b4a10c33c2a736be74f076b8661c4a9ab1e5))
- fixes [#837](https://github.com/tsparticles/tsparticles/issues/837) ([9baf5b4](https://github.com/tsparticles/tsparticles/commit/9baf5b4b60d79e24156b5830b67d26ee925e6def))
- fixes [#996](https://github.com/tsparticles/tsparticles/issues/996) ([b886cd6](https://github.com/tsparticles/tsparticles/commit/b886cd669eede2c6f771937469662d98339beb21)), closes [#947](https://github.com/tsparticles/tsparticles/issues/947)
- fixes build scripts, closes [#3909](https://github.com/tsparticles/tsparticles/issues/3909), closes [#3911](https://github.com/tsparticles/tsparticles/issues/3911) ([d2c3fb3](https://github.com/tsparticles/tsparticles/commit/d2c3fb33ff9c9d529f2609f89c63cb6e1e61ecda))
- fixes issue with responsive not refreshing when changing options ([f54cefa](https://github.com/tsparticles/tsparticles/commit/f54cefac475599e7717c125490e81e2b17e89c3f))
- fixes some dynamic import issues ([8ba2415](https://github.com/tsparticles/tsparticles/commit/8ba2415d52384fd4ce722110cda02c8c0db92674))
- fixes triangles issues described in [#930](https://github.com/tsparticles/tsparticles/issues/930), still not implemented the color animation ([18f82d5](https://github.com/tsparticles/tsparticles/commit/18f82d5c7317ac002edd14335de41ce750fc3820))
- handling "mid" value in links colors ([0698d04](https://github.com/tsparticles/tsparticles/commit/0698d0461d8d2f882f219e6e08b1aa7076264462))
- image shape fixed ([cdfbd35](https://github.com/tsparticles/tsparticles/commit/cdfbd355d24501badff0cc408b3f2341f2b0e730))
- improved angular component id management ([2d8c67b](https://github.com/tsparticles/tsparticles/commit/2d8c67b514fefad3530beec2b5b83502b9659097))
- improved component and updated README ([9cf98cc](https://github.com/tsparticles/tsparticles/commit/9cf98ccf97d266aba19a42db454ca569b9fd205b))
- improved container guard check before doing stuff ([ebca38e](https://github.com/tsparticles/tsparticles/commit/ebca38ed5e208b6f1ab507fa7cd1221cdbd7cbc5))
- improved container reset ([e4996d0](https://github.com/tsparticles/tsparticles/commit/e4996d0348301a79347826511d404b3b9fc4f520))
- improved image mask plugin code, making it reusable for text or generic canvas ([579e8d8](https://github.com/tsparticles/tsparticles/commit/579e8d83f5785a033e578b351fb6629cc9ab0565))
- improved images loading ([2690f4a](https://github.com/tsparticles/tsparticles/commit/2690f4a33eeb5950af13ded2cd3be18ecae66984))
- improved new methods without id ([9b7a106](https://github.com/tsparticles/tsparticles/commit/9b7a106acd4c3225aa001f12ab25e4c2b89dde66))
- improved out modes and spin movement ([1c811cf](https://github.com/tsparticles/tsparticles/commit/1c811cfefe0b004857b3174e766a34d9bf614361))
- improved shapes with full delta object ([04430ba](https://github.com/tsparticles/tsparticles/commit/04430ba5d553373e544e46237de758b03a36453f))
- improved snow preset, added a small wobble effect ([7802f55](https://github.com/tsparticles/tsparticles/commit/7802f55d8f51ba0f1ccf41ba3741713b67bc4b4f))
- improved some linker updater code ([e29de1a](https://github.com/tsparticles/tsparticles/commit/e29de1a03f5c7625dfe495817ec63bbf9ce9f352))
- improved svg replace color ([eb45226](https://github.com/tsparticles/tsparticles/commit/eb4522653eba3fad812f4cdab035bfe4144a77fa))
- improving container destruction ([c4ebce6](https://github.com/tsparticles/tsparticles/commit/c4ebce6ba3b6e6b5b68a1fa6b342d41fee31837b))
- jquery plugin improvements ([fd89b64](https://github.com/tsparticles/tsparticles/commit/fd89b648ddf1fae2a565d3635152cc58b8bd0ead))
- jquery plugin improvements ([25024e1](https://github.com/tsparticles/tsparticles/commit/25024e1779b13d2823215072e2290c397ccb0e39))
- links fixed ([4656901](https://github.com/tsparticles/tsparticles/commit/4656901dbb88d5935a40250a7e016a529f05832e))
- links won't link non-existing particles ([078c7f9](https://github.com/tsparticles/tsparticles/commit/078c7f91a89816f1b1c4b3b4f8bb4f9a6ad6f63c))
- main demo, fixed spiral shape sample ([bb09062](https://github.com/tsparticles/tsparticles/commit/bb09062b7a3425f2b2c4df6054589b582f29bcb3))
- make it possible to use a canvas element ([cf5a667](https://github.com/tsparticles/tsparticles/commit/cf5a667741f826f61712a112f42ae0d2c0f94822))
- manual particles optional position, now they can be random positioned with custom options ([0f67407](https://github.com/tsparticles/tsparticles/commit/0f674072786c80dc45946bf904a3fc544f428901))
- mouse events works a lot better when interactivity element is not canvas ([b39ec4f](https://github.com/tsparticles/tsparticles/commit/b39ec4fc009e5c6cfd1dff04c4dad9ca8983eeaf))
- moved gradients classes to gradient updater, lighter engine ([e08d09f](https://github.com/tsparticles/tsparticles/commit/e08d09f7243c4fd790b990e1c3f75c832b9e3ef3))
- moved some specific code to the relative project, removing it from the generic engine ([09fe635](https://github.com/tsparticles/tsparticles/commit/09fe63568adc244d11b7eff009626b905d5b05e4))
- moving canvas.clear closer to drawn breaks grab links, and maybe other interactions ([9b70b78](https://github.com/tsparticles/tsparticles/commit/9b70b786bd93ba7c245b8e24113156f747dd6608))
- opacity and size clamped, this should fix [#1001](https://github.com/tsparticles/tsparticles/issues/1001) ([013039e](https://github.com/tsparticles/tsparticles/commit/013039e9aeab277d8caeba87d9609b4cf2ade5df))
- options interfaces don't have load function anymore ([62cfc82](https://github.com/tsparticles/tsparticles/commit/62cfc82a28b7fcadbe5ad3db816bd5d4614d1dc0))
- particles could result misplaced at the beginning, this is now fixed ([eae0937](https://github.com/tsparticles/tsparticles/commit/eae0937ab99d6fd5a6d3dba58062d0037ab36c78))
- **readme:** fix error 404 links ([21bd331](https://github.com/tsparticles/tsparticles/commit/21bd3315437050c6cbc48d7ad2ed8f522937385f))
- reduced and fixed some out of canvas duplicate code ([a6bfb7b](https://github.com/tsparticles/tsparticles/commit/a6bfb7b79cd85a33f581aab0bde45a5fae9b1ee7))
- reframed a sentence ([463173e](https://github.com/tsparticles/tsparticles/commit/463173ece6299dd00e4e15eaed8a4a83f05798ed))
- removed all browser flags in package.json, a lot of issues with it. closes [#3094](https://github.com/tsparticles/tsparticles/issues/3094) ([1415875](https://github.com/tsparticles/tsparticles/commit/14158755ec80ace4e0c520cef407b2d7f4078568))
- removed an old console.dir, fixes [#1412](https://github.com/tsparticles/tsparticles/issues/1412) ([0cb8708](https://github.com/tsparticles/tsparticles/commit/0cb8708f639aafd44f525f16a150a3cfd3ebb71d))
- removed bad check when retrieving color range value ([27a0778](https://github.com/tsparticles/tsparticles/commit/27a0778ae0fcb57fde4a9d660af603a994efb1ac))
- removed circular imports ([98b2d80](https://github.com/tsparticles/tsparticles/commit/98b2d802482ec8c7fe9e4f72b32b498b55736c26))
- removed console log ([7f7ad63](https://github.com/tsparticles/tsparticles/commit/7f7ad6354a77a3da1d3d3fdbb6cefced17312113))
- removed deprecated options ([fc1676d](https://github.com/tsparticles/tsparticles/commit/fc1676d94799326f2bd0285995f2b166647e6b6d))
- removed useless check ([edb272e](https://github.com/tsparticles/tsparticles/commit/edb272ec5683933ed6309d03dbdd109c76607a1e))
- removed useless console.log (debug purposes) ([93835e7](https://github.com/tsparticles/tsparticles/commit/93835e70dfaeedc9ac926f362a3ff1d4509e31fd))
- removed useless variable ([88d2927](https://github.com/tsparticles/tsparticles/commit/88d29276006f956703149f580710a360f96af1de))
- replaceColor on SVG images, refactor previous fix, fixes [#1519](https://github.com/tsparticles/tsparticles/issues/1519) ([f04af8e](https://github.com/tsparticles/tsparticles/commit/f04af8e9096dcc28fd3da411bc50e7a1eb2560aa))
- replaceColor option on image particle, fixes [#1519](https://github.com/tsparticles/tsparticles/issues/1519) ([4a19da9](https://github.com/tsparticles/tsparticles/commit/4a19da9a06cb56396c79e1131c46df8820cc1c9f))
- simplified confetti preset ([81db6ed](https://github.com/tsparticles/tsparticles/commit/81db6edc24bbc32962f9e0d5fd45783e3c72e879))
- small improvements to links interaction ([f722b22](https://github.com/tsparticles/tsparticles/commit/f722b22ebb5bd9b864bfc0639ef14ca5c836343f))
- small improvements to links interaction ([4ce54d2](https://github.com/tsparticles/tsparticles/commit/4ce54d2990b13bbf722112de78eb6c9af2526620))
- solved performance drop issue after refresh, closes [#2809](https://github.com/tsparticles/tsparticles/issues/2809), [#2815](https://github.com/tsparticles/tsparticles/issues/2815), [#2936](https://github.com/tsparticles/tsparticles/issues/2936) ([286c3e8](https://github.com/tsparticles/tsparticles/commit/286c3e867fab2fcf0660a40abda60d1e756b1fdb))
- svelte-particles updated, fixes [#621](https://github.com/tsparticles/tsparticles/issues/621) ([0bfe74c](https://github.com/tsparticles/tsparticles/commit/0bfe74cf719c8c24c2acd6b40b8c0ae9a927e05f))
- trying fixing issue [#4151](https://github.com/tsparticles/tsparticles/issues/4151) ([83e3e06](https://github.com/tsparticles/tsparticles/commit/83e3e0625743decef39c8496f8b30ed367803a4f))
- typo in readme for react-tsparticles ([478460c](https://github.com/tsparticles/tsparticles/commit/478460cef74761d4bba88d8c5c97d41b4e73708a))
- updated all mermaid charts in the readme files, closes [#4763](https://github.com/tsparticles/tsparticles/issues/4763) ([eac8139](https://github.com/tsparticles/tsparticles/commit/eac813939b0857902cda1be0585e35e23e541723))
- updated all plugins to use new build system, improves imports compatibility ([0d75d97](https://github.com/tsparticles/tsparticles/commit/0d75d97c02c8a8f55e1697e4e7f0fdcf4c24ae4a))
- updated property to params to options ([bb6b287](https://github.com/tsparticles/tsparticles/commit/bb6b287ad22f1bee384dd0e51e7a8f7850348bb8))
- upgrade @angular/common from 13.3.1 to 13.3.2 ([aa4ea55](https://github.com/tsparticles/tsparticles/commit/aa4ea55966bdb85dac6c3d147dfa5f993ea1ea3c))
- upgrade core-js from 3.16.2 to 3.20.3 ([ca703e5](https://github.com/tsparticles/tsparticles/commit/ca703e5dffeb92843c2da7605f6d9af5f54d15a2))
- upgrade core-js from 3.17.3 to 3.20.1 ([bb54ae4](https://github.com/tsparticles/tsparticles/commit/bb54ae4727875006def6ebacdec1d904707c7440))
- upgrade core-js from 3.21.0 to 3.21.1 ([c405f3b](https://github.com/tsparticles/tsparticles/commit/c405f3bb3992bb3a5aa25c5e3d6b92559fa12df9))
- upgrade fs-extra from 10.0.0 to 10.0.1 ([35e46c6](https://github.com/tsparticles/tsparticles/commit/35e46c6dc0f3a35a582ef62dd94cca9b7fbc9bd3))
- upgrade highlight.js from 11.2.0 to 11.4.0 ([112a342](https://github.com/tsparticles/tsparticles/commit/112a342be47511c7ae15a788cbf377ad151f74c4))
- upgrade highlight.js from 11.4.0 to 11.5.0 ([59243fe](https://github.com/tsparticles/tsparticles/commit/59243feac3117efd871ba30023e43c2f3cacdccf))
- upgrade inferno from 7.4.9 to 7.4.11 ([29f7229](https://github.com/tsparticles/tsparticles/commit/29f7229192fc522accb8258d2b5905c90e38e421))
- upgrade inferno from 8.0.0 to 8.0.1 ([a62c06a](https://github.com/tsparticles/tsparticles/commit/a62c06ac36516159d5e10ce84f37b1bce4596c08))
- upgrade minify from 8.0.3 to 8.0.4 ([f91828c](https://github.com/tsparticles/tsparticles/commit/f91828c8321505d8861bbf154794eb4e8f061d72))
- upgrade multiple dependencies with Snyk ([796d33c](https://github.com/tsparticles/tsparticles/commit/796d33c91553ea4cf99b06f18fbf1ccf446f8152))
- upgrade multiple dependencies with Snyk ([d0726ef](https://github.com/tsparticles/tsparticles/commit/d0726efc7a97dfb6d18f864d215d357d1005ca3e))
- upgrade multiple dependencies with Snyk ([0667f67](https://github.com/tsparticles/tsparticles/commit/0667f67e403d331684cf5fb85036a0a76fc426d5))
- upgrade multiple dependencies with Snyk ([997ba11](https://github.com/tsparticles/tsparticles/commit/997ba11c2b03508778ef8931c3a4b701dc44970b))
- upgrade preact from 10.5.14 to 10.6.4 ([0e83038](https://github.com/tsparticles/tsparticles/commit/0e830385d790f8f84b875aefc7fdbcda19f01b12))
- upgrade preact from 10.6.5 to 10.6.6 ([525d1b7](https://github.com/tsparticles/tsparticles/commit/525d1b7e6145bcbbd205235982c2478796c882d2))
- upgrade preact from 10.8.1 to 10.8.2 ([b66330b](https://github.com/tsparticles/tsparticles/commit/b66330bd3af1cb14ea47abc6d1b62f6a0e8854e2))
- upgrade preact-render-to-string from 5.1.19 to 5.1.20 ([1b85be0](https://github.com/tsparticles/tsparticles/commit/1b85be0123f24a9cf23e54e70ba2c0dbabe0c0f1))
- upgrade preact-render-to-string from 5.1.20 to 5.1.21 ([f2fc2b9](https://github.com/tsparticles/tsparticles/commit/f2fc2b9d4cb454dfbae3e13f747b0392f135d537))
- upgrade preact-router from 4.0.0 to 4.0.1 ([c8740e1](https://github.com/tsparticles/tsparticles/commit/c8740e13db83fb95cdbd980f0b531e6ac1e09ff9))
- upgrade riot from 6.0.4 to 6.1.1 ([9e22dbd](https://github.com/tsparticles/tsparticles/commit/9e22dbda3869f16657266b5d4cc096947502c864))
- upgrade riot from 6.1.1 to 6.1.2 ([5eaa71c](https://github.com/tsparticles/tsparticles/commit/5eaa71c8d4af857a6829b2c1b371921e2d9f53e1))
- upgrade rxjs from 7.3.0 to 7.4.0 ([5579eff](https://github.com/tsparticles/tsparticles/commit/5579eff8393a8685f038a94de42f7bf057f73a79))
- upgrade rxjs from 7.3.0 to 7.5.2 ([ac52db7](https://github.com/tsparticles/tsparticles/commit/ac52db7274471a02caaf10e6aa0bcd587efdae3b))
- upgrade rxjs from 7.4.0 to 7.5.1 ([edf9c98](https://github.com/tsparticles/tsparticles/commit/edf9c98613fdf7c080275eecfcffac0c7048af46))
- upgrade rxjs from 7.5.4 to 7.5.5 ([866f8a8](https://github.com/tsparticles/tsparticles/commit/866f8a8ce102aeb04c66c4d21f26583643aa6aab))
- upgrade sass from 1.38.0 to 1.49.9 ([ff3f4fa](https://github.com/tsparticles/tsparticles/commit/ff3f4fadb6e3858985b810c14983258a8d8f16a3))
- upgrade sass from 1.51.0 to 1.52.0 ([854882b](https://github.com/tsparticles/tsparticles/commit/854882b4d490f9429f8f99a9098bfaf1f8e341d8))
- upgrade sass from 1.52.3 to 1.53.0 ([fb2ec98](https://github.com/tsparticles/tsparticles/commit/fb2ec98631e18673b008cd14e6b7c4cb4e40d94c))
- upgrade sirv-cli from 2.0.1 to 2.0.2 ([70f74fe](https://github.com/tsparticles/tsparticles/commit/70f74fed6693561fac9f259b3de6ea16a9c2fa32))
- upgrade stringify-object from 4.0.0 to 4.0.1 ([ffdcdff](https://github.com/tsparticles/tsparticles/commit/ffdcdff66691186cce6956df8ec41104dfd63594))
- upgrade vue from 3.2.29 to 3.2.30 ([5e13e9d](https://github.com/tsparticles/tsparticles/commit/5e13e9dad9efb691570369307eef39be9bc75d92))
- upgrade vue from 3.2.4 to 3.2.26 ([c9434b6](https://github.com/tsparticles/tsparticles/commit/c9434b67c361d96e537f27251f0dbd98a1dd215d))
- upgrade zone.js from 0.10.3 to 0.11.1 ([2f752ef](https://github.com/tsparticles/tsparticles/commit/2f752ef8cb9bda47e63c6c69486b80cafb32d2ed))
- used getRandom in canvas mask plugin for shuffling ([0161280](https://github.com/tsparticles/tsparticles/commit/0161280614b56461a87bfe06ed02c38982cda361))
- **website:** not loading font awesome script ([81b95a7](https://github.com/tsparticles/tsparticles/commit/81b95a793bf04b74f1cfceb91538e34bc0ff0c71))
- **website:** presets not scrollable in demos page ([4fae0ea](https://github.com/tsparticles/tsparticles/commit/4fae0ea70a13265ce1008543eabdbb158a0f1ad9))
- working on issues [#1269](https://github.com/tsparticles/tsparticles/issues/1269) and [#1256](https://github.com/tsparticles/tsparticles/issues/1256) ([2fd1c5c](https://github.com/tsparticles/tsparticles/commit/2fd1c5c3808db243edaa754d0a3fae314bc0722c))
- working on issues [#1269](https://github.com/tsparticles/tsparticles/issues/1269) and [#1256](https://github.com/tsparticles/tsparticles/issues/1256) ([ecd2170](https://github.com/tsparticles/tsparticles/commit/ecd2170404f2d796b0d3648dac76bbb5cfa54806))

### Code Refactoring

- **engine:** changed all enums to const, smaller output size ([9536087](https://github.com/tsparticles/tsparticles/commit/953608731be325c0c6b5f6811eb58f8898a1e353))

### Features

- add hsv color support ([39ad40a](https://github.com/tsparticles/tsparticles/commit/39ad40a0e67076985aa9cac684f337ea3e052a29))
- add multiline text shape ([c55a9d2](https://github.com/tsparticles/tsparticles/commit/c55a9d217967041e3d847b10a3f476a760bcc0bb))
- added a configs package, this will contains all the presets used in demos ([92fc41b](https://github.com/tsparticles/tsparticles/commit/92fc41b77a35295aee787b72952134d25899f251))
- added a first release of riot.js component ([1b373bd](https://github.com/tsparticles/tsparticles/commit/1b373bd976aed80ed106e685fc1fcbe557c2ba08))
- added all files for supporting the smaller engine, preparing for v2 incoming changes ([4d90c83](https://github.com/tsparticles/tsparticles/commit/4d90c83867b4801eeebd86651381ecf8e8ce5cec))
- added aria-hidden="true" to canvas element, fixes [#4785](https://github.com/tsparticles/tsparticles/issues/4785) ([8aaa038](https://github.com/tsparticles/tsparticles/commit/8aaa03862d2f23a51e0cbb997b853b4bd54bddda))
- added arrow shape ([09d962b](https://github.com/tsparticles/tsparticles/commit/09d962be91b721d4b93811e75d8b44912b1a6c45))
- added background mode to make the canvas acts like an animated background ([d911467](https://github.com/tsparticles/tsparticles/commit/d91146765581cc2d6ff42c6c68fd2726079638e0))
- added bounce to mouse hover event ([8bf39a2](https://github.com/tsparticles/tsparticles/commit/8bf39a2ef2a4a6649b99c394fe9e639c2c5997b1))
- added cards to wordpress plugin ([27ed9c3](https://github.com/tsparticles/tsparticles/commit/27ed9c344c26da592a83595837dea891b74d0b8b))
- added collisions to fountain preset ([3138f7f](https://github.com/tsparticles/tsparticles/commit/3138f7f4f50fbc467f5b3447fa0b1d1d8ca60709))
- added color and colorOffset options to split options ([74902b3](https://github.com/tsparticles/tsparticles/commit/74902b33cdd37839b48dbd694c2e070735f9956b))
- added compatibility to marc bruederlin's archived particles.js ([f4fa42b](https://github.com/tsparticles/tsparticles/commit/f4fa42b0424b4a67d9329047627ee1b86b5b6606))
- added confetti cannon preset ([625eeff](https://github.com/tsparticles/tsparticles/commit/625eeffa151b7d236f25414e8464628f166d0478))
- added cra-template-particles ([915f6bc](https://github.com/tsparticles/tsparticles/commit/915f6bcf809a070a073149e281622a3aca44c1f3))
- added cra-template-particles-typescript ([05b5417](https://github.com/tsparticles/tsparticles/commit/05b54170d009fa3243e9eafee662306c167a3eff))
- added custom events ([13fe1fe](https://github.com/tsparticles/tsparticles/commit/13fe1fe9d1a81db22a55c9a11adc706643a60d50))
- added decay options (not used yet) to animation objects ([141e1b2](https://github.com/tsparticles/tsparticles/commit/141e1b229e60fc8161d4060b8cfec111bfb60e0e))
- added decay to all animations ([954858e](https://github.com/tsparticles/tsparticles/commit/954858ec9ef85a7d9d676838399777e4a1a8b885))
- added delay to gradient animations ([0bbc1fc](https://github.com/tsparticles/tsparticles/commit/0bbc1fc0f528b6074726aff8833df94f7ecf7d9d))
- added delay to root options, fixes [#4766](https://github.com/tsparticles/tsparticles/issues/4766) ([8f0c377](https://github.com/tsparticles/tsparticles/commit/8f0c377601659ffaf9345c80f1aba3ed686b615f))
- added delta to path generators ([910eda1](https://github.com/tsparticles/tsparticles/commit/910eda1285663a5e340911fcb1adcf6ae768d9c7))
- added distance to move.attract options ([e5da4c6](https://github.com/tsparticles/tsparticles/commit/e5da4c648c876deccedf4e7ae605ef44142540bf))
- added divs selector on interactivity events ([831249f](https://github.com/tsparticles/tsparticles/commit/831249fde50fcfe888d4fd6c69691b4cbad48f5a))
- added domId property to Emitters options ([9408d14](https://github.com/tsparticles/tsparticles/commit/9408d148138e0bacea6d2e426c885a66c625e1a6))
- added drift (numeric or min/max object) ([87adda3](https://github.com/tsparticles/tsparticles/commit/87adda3451c46708dfcfd4431bc9fdf6ff25765f))
- added duration to options ([d4c0a8d](https://github.com/tsparticles/tsparticles/commit/d4c0a8ddb88d3699a1d3974db9bda38f4c47dd79))
- added easings to attract and repulse interactions ([071f515](https://github.com/tsparticles/tsparticles/commit/071f5157f28ec91948c07ee9f30e9bc0b15a01db))
- added element options to canvas mask, for using an external created canvas ([0770c13](https://github.com/tsparticles/tsparticles/commit/0770c13fa7e22e6ffd286c97f0854415f9cc450d))
- added error prefix to standardize error messages ([f735252](https://github.com/tsparticles/tsparticles/commit/f73525291139f45c1b5abda04b604813f9247d9f))
- added event handler for svelte component ([86a5e65](https://github.com/tsparticles/tsparticles/commit/86a5e6563e6485fb9ead75a88c9b23cfeee96871))
- added external presets to editor ([ef06afc](https://github.com/tsparticles/tsparticles/commit/ef06afc13ae42e3569a125ba92971408b15864a9))
- added feature from issue [#797](https://github.com/tsparticles/tsparticles/issues/797) ([79197c9](https://github.com/tsparticles/tsparticles/commit/79197c96a4ed55a9d9ba62232ae7c1ffe78c5890))
- added filter option to sounds event, it's a function that checks if an event can play a sound ([a0be41b](https://github.com/tsparticles/tsparticles/commit/a0be41b616d42217d8a57798a3ff3d3cafd6b6a0))
- added fireworks preset ([0615bc1](https://github.com/tsparticles/tsparticles/commit/0615bc177ce39b5127d70812df281757ec3e851e))
- added font options to text mask ([ddcfa6d](https://github.com/tsparticles/tsparticles/commit/ddcfa6d68e3b8030bbbf8085a2177b845b0d86df))
- added getEmitter and getAbsorber to plugin container ([24c9f97](https://github.com/tsparticles/tsparticles/commit/24c9f971627b2ea8bad921a7b619ca207f3b717d))
- added gradient angle animated rotation support ([de8f0a4](https://github.com/tsparticles/tsparticles/commit/de8f0a46436601aeb580651b1f87741fd9fc3c79))
- added gradient options for particles ([c8ecec7](https://github.com/tsparticles/tsparticles/commit/c8ecec7eeda3ecedcdda3bf21eb8fa71c2a276ef))
- added gravity and edge bounce customization ([cfdfe53](https://github.com/tsparticles/tsparticles/commit/cfdfe53de72a33686fb73ea345c08a7a27542ba0))
- added HSV support ([5083e08](https://github.com/tsparticles/tsparticles/commit/5083e089d55bf92eab2505d440be7b226b67d01a))
- added image preload ([b8072f6](https://github.com/tsparticles/tsparticles/commit/b8072f60863a5138d746621e69f4699c8b3b6366))
- added init state to react, preact and inferno components ([2fbc361](https://github.com/tsparticles/tsparticles/commit/2fbc361060d58db48faa6836b249e704e0b04e04))
- added languages folder and file to wordpress plugin, fixes [#4807](https://github.com/tsparticles/tsparticles/issues/4807) ([ab12d1d](https://github.com/tsparticles/tsparticles/commit/ab12d1d186ea83c01b8206c784a9915fde308d03))
- added localization support to wordpress plugin, fixes [#4807](https://github.com/tsparticles/tsparticles/issues/4807) ([8a93b8a](https://github.com/tsparticles/tsparticles/commit/8a93b8a3d6a1327903c745d7a3b04cb41e5249c8))
- added loop options to sounds audio values ([3f017b6](https://github.com/tsparticles/tsparticles/commit/3f017b6f93ac8e3a539184ab8d30b4f67db1b1f2))
- added mass to particle, this will improve collisions ([65779c9](https://github.com/tsparticles/tsparticles/commit/65779c936412a9ae6ee8eb7898bc4a5bb347de83))
- added max speed value to collisions options ([6708716](https://github.com/tsparticles/tsparticles/commit/670871683deb645fde69f781e7845648250efa2a))
- Added missing TypeDefinitions for TypeScript 4.4 ([99c31c8](https://github.com/tsparticles/tsparticles/commit/99c31c8755916a16123506606fdb408bc4b574f0))
- added mode to more coordinates options ([543cfab](https://github.com/tsparticles/tsparticles/commit/543cfabb07f2ba56d3a4394ffc74cf0f57489f41))
- added more absorber size limit options ([f2d0493](https://github.com/tsparticles/tsparticles/commit/f2d0493f34bc373846d8a8ae78e36dd56816308e))
- added more easing types ([5f8f1c4](https://github.com/tsparticles/tsparticles/commit/5f8f1c43503b022494b28dbff229337da9f45fd1))
- added more events to emitters and polygon mask ([cea5ed6](https://github.com/tsparticles/tsparticles/commit/cea5ed6cb778dfba07316673311a794585993760))
- added motion options to editor ([80a30a7](https://github.com/tsparticles/tsparticles/commit/80a30a783de4741032cc791bc5c36469e9ab2e6f))
- added motion options to handle prefers-reduced-motion media query, fixes [#888](https://github.com/tsparticles/tsparticles/issues/888) ([89a4ffb](https://github.com/tsparticles/tsparticles/commit/89a4ffb7f13b1c6585097c1e9e2a4a0c78074512))
- added movement speed affected by particles size ([3a3d893](https://github.com/tsparticles/tsparticles/commit/3a3d893c8091fe8d550c31e49d448f4969b00685))
- added multiple emitters supported, instead of single or randomized ([cf401aa](https://github.com/tsparticles/tsparticles/commit/cf401aac3be9d3baaa2f01fb4ddf97d437a4343f))
- added multiple melodies to melody for creating two handed melodies, für elise demo ([b2ed85f](https://github.com/tsparticles/tsparticles/commit/b2ed85f12961091280b4a98b528dc92f6846070e))
- added mutation observer to avoid style changes to the canvas when in fullscreen mode ([65b33e2](https://github.com/tsparticles/tsparticles/commit/65b33e2f6827c6822e0abf4332cabbffa945e8bf))
- added new cards shape, containing all 4 suits ([79c625e](https://github.com/tsparticles/tsparticles/commit/79c625ed818d42616bb8fbc0d5c098f5f8cf1a69))
- added new cog shape ([03a0d86](https://github.com/tsparticles/tsparticles/commit/03a0d86630ecaef396f1dd86904401c9370ceeee))
- added new external shape rounded-rect, closes [#1220](https://github.com/tsparticles/tsparticles/issues/1220) ([a403902](https://github.com/tsparticles/tsparticles/commit/a4039026f0bdd53abc0158502f0b16484192fd63))
- added new functions for loading options, this will be useful for removing all the classes ([89501c5](https://github.com/tsparticles/tsparticles/commit/89501c540596892109f7e9cf24bd69064a30a70d))
- added new methods to particle class ([5743453](https://github.com/tsparticles/tsparticles/commit/5743453906001569f262888aa54539ad4e1463ac))
- added new move direction: inside and outside, out modes needs more fixes ([32a70a6](https://github.com/tsparticles/tsparticles/commit/32a70a68a155db1ed796519addd7298e33a39094))
- added new opacity options to editor ([f8bb792](https://github.com/tsparticles/tsparticles/commit/f8bb792f3430df73e7467b9f849343c75787344c))
- added new preset ([f3c677a](https://github.com/tsparticles/tsparticles/commit/f3c677a2872bde43e4bce6e2886cc1d3f6d64297))
- added new resize object to interactivity options, can change the debounce delay, fixes [#4803](https://github.com/tsparticles/tsparticles/issues/4803) ([c79cccc](https://github.com/tsparticles/tsparticles/commit/c79ccccdc1f3be6c1a9fc2d471d5d7b5ab64d7a7))
- added new sections to editor ([a16e164](https://github.com/tsparticles/tsparticles/commit/a16e164bf71d063edb557ce481a218fb68fc437d))
- added new speed object for wobble effect ([a450513](https://github.com/tsparticles/tsparticles/commit/a450513b04dedb7f4c18ad98278ef23094f22016))
- added new split options to editor ([d115feb](https://github.com/tsparticles/tsparticles/commit/d115feb5e7c220ae986b89fb472579f82098c5d4))
- added new tspRandom function and setRandom for customizing all the random behaviors ([bd83a57](https://github.com/tsparticles/tsparticles/commit/bd83a57b2eb8b455450a5940ba4c4d5ff34834b2))
- added noise/path generator in plugins management ([7599d90](https://github.com/tsparticles/tsparticles/commit/7599d901120be8b4f6730df86addc8b9516754ab))
- added option to pause the animation while the element is outside the viewport ([e28a624](https://github.com/tsparticles/tsparticles/commit/e28a624e3ac9e7510d136390841b26fc030cde1b))
- added orbits as a plugin from v2, closes [#188](https://github.com/tsparticles/tsparticles/issues/188) ([a78aaac](https://github.com/tsparticles/tsparticles/commit/a78aaac436e14a196031c4a0fe3da16a65b91ad1)), closes [#609](https://github.com/tsparticles/tsparticles/issues/609)
- added outside and inside movement to out modes ([8d648e2](https://github.com/tsparticles/tsparticles/commit/8d648e2876249d8acd6b5e5a56455200ab03f117))
- added overlap options to collisions ([62d43b9](https://github.com/tsparticles/tsparticles/commit/62d43b9876c13c17398a65640081f6b3453c262d))
- added particle back color used in roll options ([497525a](https://github.com/tsparticles/tsparticles/commit/497525a1855cf87e35e9248337bb819c8777f2af))
- added particles loaded event to angular component ([81400e8](https://github.com/tsparticles/tsparticles/commit/81400e88c8451643828684e521c9900637165ca1))
- added particles options to trail interactivity options ([c814550](https://github.com/tsparticles/tsparticles/commit/c81455011e93971ea920f6f08ffe984ca8d4a207))
- added particles pool for reusing destroyed particles ([ee56851](https://github.com/tsparticles/tsparticles/commit/ee568519b343cfc234bd1de2d7da2d6b90e9a8fa))
- added pauseOnStop on trail hover mode ([14cd117](https://github.com/tsparticles/tsparticles/commit/14cd117b223706df57ecb9aaf0fa0f13fd347ef3))
- added polygon path plugin ([623b62d](https://github.com/tsparticles/tsparticles/commit/623b62d14636a50082fc3709f299bc4c7d5c44cb))
- added position options to canvas mask ([8759b84](https://github.com/tsparticles/tsparticles/commit/8759b84f7abbbfe374c0ba570d2ca27b69316896))
- added range colors to all color fields ([1b6f32a](https://github.com/tsparticles/tsparticles/commit/1b6f32ad50beb3dc4813187a6e1d03f3013f3ca9))
- added ranged values in stroke width and opacity properties ([5d3806d](https://github.com/tsparticles/tsparticles/commit/5d3806dd5d097f2913b0f7f480eaeaab512d0be1))
- added reset method to updaters ([ad7a960](https://github.com/tsparticles/tsparticles/commit/ad7a9601a7088c786ab6b04dd0a0381069ff2dc2))
- added reset to path generators, this fixes issues with sea anemone and polygon path plugins ([97830dc](https://github.com/tsparticles/tsparticles/commit/97830dc8dffbb0356c82449727ec85a8ac042391))
- added resize observer, this will replace window.resize if available ([4197f26](https://github.com/tsparticles/tsparticles/commit/4197f2654e8767039dbfd66eca34f261ee3d88c8))
- added roll editor ([4560212](https://github.com/tsparticles/tsparticles/commit/45602123f0b6462e63245397da63aabb8f75c68c))
- added roll options to particles, this is the latest missing feature to the confetti rework ([98d9428](https://github.com/tsparticles/tsparticles/commit/98d94285cb653a7d5fa1da4fe4d3bf0f73785e29))
- added shape options to circle, added range values to polygon and star shape options ([694e728](https://github.com/tsparticles/tsparticles/commit/694e728118ed42301dff6d310959cfcc1343c1d3))
- added shapes and fill options to emitters ([e8b32a3](https://github.com/tsparticles/tsparticles/commit/e8b32a372190511c3350f6ddb112d0ff8f736c27))
- added sides count to particle to improve the shadow for the light over ([d9110ef](https://github.com/tsparticles/tsparticles/commit/d9110efa8ebf049a876f0f001e858548921156f9))
- added sizeOffset option to destroy split section ([a6b9ba0](https://github.com/tsparticles/tsparticles/commit/a6b9ba0e207f7976c7a91fe1e2091e7fd40effb4))
- added smooth options, it ignores the fpsLimit trying to create a smoother animation\* ([5ad1a27](https://github.com/tsparticles/tsparticles/commit/5ad1a27dd7496377aa2f87e2c32b1b45b2c68ef7))
- added start count to emitters ([5403426](https://github.com/tsparticles/tsparticles/commit/540342630e67baf665f114f9667001638cf5dc3d))
- added style options ([12045cd](https://github.com/tsparticles/tsparticles/commit/12045cdfe3111e018258a7bc1c88974e28b6f31e))
- added support for multiline text in canvas mask text options ([eceacbe](https://github.com/tsparticles/tsparticles/commit/eceacbe1a66974518e6179bb9ea7199787bef220))
- added support for multiple shapes declared at once ([463d099](https://github.com/tsparticles/tsparticles/commit/463d099b9e50cfe99b494a49329f9431a5e1ced3))
- added support to text and generic canvas input to canvas mask plugin ([c576656](https://github.com/tsparticles/tsparticles/commit/c57665631903623b18832387a3e73e77841c0b69))
- added tilt effect to particles, this was called wobble in previous commit ([7eade2e](https://github.com/tsparticles/tsparticles/commit/7eade2e5558055cd14ec524cd323c76c81c29549))
- added triangles frequency, but needs some work to be completed, started working on [#691](https://github.com/tsparticles/tsparticles/issues/691) ([37e1c92](https://github.com/tsparticles/tsparticles/commit/37e1c926e647e5d450e998ff7f7bb3c45aa3d850))
- added triangles preset ([2a7aa6a](https://github.com/tsparticles/tsparticles/commit/2a7aa6a98666defea5ecc2bc42aed44d6257a70e))
- added v1 plugins to slim and full bundle, fixed some stuff in pjs plugin ([411ddce](https://github.com/tsparticles/tsparticles/commit/411ddcec5e47940546884bf3135800e06b267a21))
- added Vector class taken from v2, this will be used wisely ([14249aa](https://github.com/tsparticles/tsparticles/commit/14249aa08e71b2915636bc02ee87a40c310f0030))
- added version to engine ([9406873](https://github.com/tsparticles/tsparticles/commit/9406873c6551b59e64edbe3a0e4fe59ef2cde4c6))
- added volume buttons to sounds plugin ([3c914c1](https://github.com/tsparticles/tsparticles/commit/3c914c1c24ccda0bdda37ebe507ae0abb1ecf050))
- added vue plugin for simpler usage ([930a892](https://github.com/tsparticles/tsparticles/commit/930a892a65d6742c315a68eb63ee84b4c3736aa9))
- added web component ([d226304](https://github.com/tsparticles/tsparticles/commit/d2263046fbf215ac9a374a8afd92c1bf7e3ab520))
- added wobble effect to particles, bringing confetti animations to all particles ([4146eec](https://github.com/tsparticles/tsparticles/commit/4146eecf83ceb35a6f6455339f2c8649be433b57))
- adding new path plugin, using svg paths as a source ([72316ec](https://github.com/tsparticles/tsparticles/commit/72316ec38ee3556ad2db0af4e84a14529ddb1b9b))
- adding plugins to wordpress gutenberg block ([dd340be](https://github.com/tsparticles/tsparticles/commit/dd340be2a9f83dac1ce11c70ba97e8d1d75c6e27))
- adding SolidJS component ([96677e7](https://github.com/tsparticles/tsparticles/commit/96677e7d43474e4454843eb6fd6a2aec900f2f0b))
- animation loop count for opacity and size ([d38a0a3](https://github.com/tsparticles/tsparticles/commit/d38a0a32b20c26faab97691993079bd48e1cd5d6))
- async presets ([86f3038](https://github.com/tsparticles/tsparticles/commit/86f3038bfc336744e88bb3d6ab7dfd4a36ada4e6))
- attract interaction improvements ([a66769a](https://github.com/tsparticles/tsparticles/commit/a66769aa7a3650bf8ec9df1c5b702b25f7c24d34))
- auto themes ([d80b78c](https://github.com/tsparticles/tsparticles/commit/d80b78cb49ae04796473bd06f827d5d5a29a3e35))
- base attraction class, just repulse with opposite sign ([d39c20b](https://github.com/tsparticles/tsparticles/commit/d39c20bf68681f2482dcd4bbcf76dd24fb8da0cd))
- bounce mode for divs, working only on squared divs but it's something ([24aeb1e](https://github.com/tsparticles/tsparticles/commit/24aeb1e69c3a8847e52efd6c81b11fabbc1050bc))
- bounce mode is now working fine for circular divs too ([b92ef32](https://github.com/tsparticles/tsparticles/commit/b92ef321010904d84c4b365bd111bd0c6c5ef47b))
- bubble color can now be mixed with the original one to have a smoother effect ([df11d66](https://github.com/tsparticles/tsparticles/commit/df11d66ee94fb9594805a5dfb7d4c776a93c4532))
- by default motion is reduced when css motion reduction is enabled ([fe4d59d](https://github.com/tsparticles/tsparticles/commit/fe4d59d2f39b67efa6f8630c7417a86d6bdb2c06))
- changed angular and vue component name and syntax, changed version to 2.0.0 for breaking changes ([58d58f9](https://github.com/tsparticles/tsparticles/commit/58d58f9a37a116cab7ad656331f59ee9236ccf1b))
- changed collision absorb code, added absorb.speed option to collisions section ([346b5be](https://github.com/tsparticles/tsparticles/commit/346b5be40b5e7384f54378f3f4fcf67bd0af3488))
- changed despawn confetti action using opacity animation, was life duration, closes [#4978](https://github.com/tsparticles/tsparticles/issues/4978) ([6032aa9](https://github.com/tsparticles/tsparticles/commit/6032aa95f43d474adf6423e4b7e2c319500cd114))
- changed load interactivity options to load mode options and moved to external interactors only ([697a155](https://github.com/tsparticles/tsparticles/commit/697a155856c81ad2d4793404f9fc9e34ff78ed68))
- changed loadJSON with multiple configs and an optional index to select one of them ([bdba2ef](https://github.com/tsparticles/tsparticles/commit/bdba2ef691d272bc6b3d29f45dac25b4c8469c3e))
- changed particles move distance to an horizontal/vertical object, single number still valid ([a0b16ed](https://github.com/tsparticles/tsparticles/commit/a0b16ed6df01371d8f00f29047efc04aad10bdbe))
- changed particles.js compatibility with a new plugin ([4b7c90b](https://github.com/tsparticles/tsparticles/commit/4b7c90bfd5d4299f828bc855d08fb1c4781cbdf2))
- changed particlesInit on angular, is a property now and not an event ([38f6219](https://github.com/tsparticles/tsparticles/commit/38f62190549bb194e6ab542ba834ae2118f99ba6))
- collisions between particles have now the bounce factor customizable ([da68ce7](https://github.com/tsparticles/tsparticles/commit/da68ce7ca974206af7781b833203ea0b1a6b0966))
- completed [#691](https://github.com/tsparticles/tsparticles/issues/691), need to improve links and triangles performance ([9d82c2c](https://github.com/tsparticles/tsparticles/commit/9d82c2c888a9e93cd4b5c2523a055561e01af8de))
- completed HSV support ([0cf39d0](https://github.com/tsparticles/tsparticles/commit/0cf39d03cb5494965087d8dc4ee40ae3468aeafd))
- confetti animations are now splitted in two generic particles sections (tilt, wobble) ([b88afaf](https://github.com/tsparticles/tsparticles/commit/b88afaf6fbd59991e97e22560ccd2c61f00c0362))
- confetti shape, closes [#605](https://github.com/tsparticles/tsparticles/issues/605) ([ae0dbd4](https://github.com/tsparticles/tsparticles/commit/ae0dbd49cfc58972a93d29f10546b525476b1097))
- containers now can have more than one path generator, each particle will keep its own ([94f2985](https://github.com/tsparticles/tsparticles/commit/94f29855b6fd646a61bf2c7bd2df8ffe18990c77))
- created and implemented move plugins ([752483a](https://github.com/tsparticles/tsparticles/commit/752483aeeb94dd851dc27fe75e4c258fd87f0a90))
- created destroy updater, moved all particles destroy (split and similar) code from engine ([f8642fd](https://github.com/tsparticles/tsparticles/commit/f8642fda3f43688ae7a0df55f5b06bb2a45d9e80))
- created gradient updater library, only colors for now ([7d31c62](https://github.com/tsparticles/tsparticles/commit/7d31c62ecb8f023234514b5ef46f0de55f75c283))
- created inferno component ([ba2f150](https://github.com/tsparticles/tsparticles/commit/ba2f150bade64ec2e295267a8f8b5ae181747647))
- created motion plugin for handling motion sickness ([c8b5b09](https://github.com/tsparticles/tsparticles/commit/c8b5b090f5059219c8ab1578e7a52ebc1fac6e14))
- created path shape ([d46adbf](https://github.com/tsparticles/tsparticles/commit/d46adbfaabad01bd5487bb96a6849bba034f49b6))
- created sounds plugin, no sounds yet, added only mute/unmute icon ([5a5970d](https://github.com/tsparticles/tsparticles/commit/5a5970d31682c62197608757cfd66b4b9c876e06))
- created vue3 component, closes [#832](https://github.com/tsparticles/tsparticles/issues/832) ([e6430e9](https://github.com/tsparticles/tsparticles/commit/e6430e9162b6cb1ac72c38c02c70521d2e77d949))
- created wordpress plugin folder, working on it to create a tsParticles block ([ac6de31](https://github.com/tsparticles/tsparticles/commit/ac6de3168c4761af258bc5ec45cafca45eb9b3f2))
- creating confetti and fireworks bundles, easier use for these features ([6a7af46](https://github.com/tsparticles/tsparticles/commit/6a7af46f82b6ea70bbbba78b6f68e2529b6109a4))
- emitter rate delay and quantity are now RangeValues so they can be randomized ([2fb937a](https://github.com/tsparticles/tsparticles/commit/2fb937a1bd1790c9acc8ab2bb75089f274a61c38))
- emitters and absorbers now can have a name in options ([d2b731e](https://github.com/tsparticles/tsparticles/commit/d2b731e67ec47ea7d50d3d8d7cf3e9b1ab9d840b))
- emitters plugin adds play/pause emitters methods to container (closes [#1184](https://github.com/tsparticles/tsparticles/issues/1184)) ([80eeed2](https://github.com/tsparticles/tsparticles/commit/80eeed2f6ab414d8d292172d4e30b85d714e8978))
- emitters spawn color ([f37fa01](https://github.com/tsparticles/tsparticles/commit/f37fa010b2c945c02b0db951642eb3bbde9f8c1e))
- enabled full screen by default, window is now the default interacitivity target ([e205e4c](https://github.com/tsparticles/tsparticles/commit/e205e4c9811b73c53ece9bb53a8a541c88afc017))
- first attempt of repulse bounce back ([8379f9c](https://github.com/tsparticles/tsparticles/commit/8379f9ce912f310b0602b462dda03c61924fe9f3))
- first round of vector on particles done ([c76ce11](https://github.com/tsparticles/tsparticles/commit/c76ce114a4a0546d29efa909b321a8dfb04db1ff))
- first version of image mask plugin, needs refactoring but works ([fd8a142](https://github.com/tsparticles/tsparticles/commit/fd8a1425f47e480c5703b8b3e2fe48ccdba5c79c))
- fixed [#739](https://github.com/tsparticles/tsparticles/issues/739), added outModes instead of a single out mode, every edge now can be customized ([67194dc](https://github.com/tsparticles/tsparticles/commit/67194dcceb2a78d75c75d331e4940d3900557875))
- fixed firefly and fireworks presets ([ec952c9](https://github.com/tsparticles/tsparticles/commit/ec952c9ac0b42dc1c5350279a44a1255ca1f4fca))
- fixed fountain presets ([3b47867](https://github.com/tsparticles/tsparticles/commit/3b478673153181396446f510d7ca5ad09abfcd4f))
- fixed lazy loading ([0f774ef](https://github.com/tsparticles/tsparticles/commit/0f774ef3d837f41b872bf866c4f4a87e4bafed6e))
- fixed lazy loading ([60f9689](https://github.com/tsparticles/tsparticles/commit/60f96899bc564e547a49a5e17be4f40fe12288ba))
- fixed links and triangles presets ([fdd4d8b](https://github.com/tsparticles/tsparticles/commit/fdd4d8b13ae7c23a5bafd001d2f0169193804f12))
- fixed links presets ([9812393](https://github.com/tsparticles/tsparticles/commit/9812393eafea002d7d68dc5b302c5c56346e3319))
- fixed new wait life emitter option ([ae88774](https://github.com/tsparticles/tsparticles/commit/ae88774239060da6d7b9e98029bf1819511202d6))
- fixed sea anemone presets ([0df846d](https://github.com/tsparticles/tsparticles/commit/0df846d81b736b38f8e920b207ab973811695622))
- fixed snow preset ([38cba58](https://github.com/tsparticles/tsparticles/commit/38cba5884e01be5721395e5f084eb24ac15806de))
- fixed some editor outdated fields and added some new ([30b4ac9](https://github.com/tsparticles/tsparticles/commit/30b4ac9f59c2b09768fcb3432114bcbb027c8577))
- fixed stars preset ([04e7f4c](https://github.com/tsparticles/tsparticles/commit/04e7f4cd9bda078410940c561a20d57a5502f6e1))
- found a good solution with good performance to fix [#691](https://github.com/tsparticles/tsparticles/issues/691) ([08c37a5](https://github.com/tsparticles/tsparticles/commit/08c37a5e38221d100de5b538242169f37947e668))
- hsv color documentation ([c63423d](https://github.com/tsparticles/tsparticles/commit/c63423d6c77e5276c6956ed1a91080257291aed0))
- implemented decay options in opacity and size updaters ([aace4cc](https://github.com/tsparticles/tsparticles/commit/aace4ccfc5c855b94d7a9ec46eafc268321408ad))
- implemented delay options in opacity, size and colors updaters ([dfd4e9f](https://github.com/tsparticles/tsparticles/commit/dfd4e9f711a83ff5ef6e1bcf5f6fdf62d61dc157))
- improved density values, now is 1:1 with number on 1080 resolution with pixel ratio of 1 ([3ff8fbf](https://github.com/tsparticles/tsparticles/commit/3ff8fbfefb01f1d6fe8be836c3c2909b74630475))
- improved fireworks preset ([cd23778](https://github.com/tsparticles/tsparticles/commit/cd23778190327340272fb53f9de7c44a2ae23aa2))
- improved image loading, now if an image is missing it will be loaded at runtime ([5155bef](https://github.com/tsparticles/tsparticles/commit/5155bef24ef3e3fa5ba4654361aabaab074c9957))
- improved image mask plugin options ([af527bc](https://github.com/tsparticles/tsparticles/commit/af527bc648ad9e6aa85fc0f2a27e29b35520398c))
- improved move path generators ([9b67377](https://github.com/tsparticles/tsparticles/commit/9b67377f9208a005b122e312ad4ad3c95a50deb7))
- improving the path svg plugin ([94c8e94](https://github.com/tsparticles/tsparticles/commit/94c8e94af897aebc3043c8a98a95e37c09a8c6ba))
- improving the path svg plugin ([8a830a2](https://github.com/tsparticles/tsparticles/commit/8a830a2751c67a601efec1c2dddd50059ac1d843))
- interactivity options overrides in particles options, closes [#4120](https://github.com/tsparticles/tsparticles/issues/4120) ([309afb5](https://github.com/tsparticles/tsparticles/commit/309afb5749e40373648bf9173800334da4dbf965))
- loading updater options in updaters instead of in the engine, started from wobble ([85abd01](https://github.com/tsparticles/tsparticles/commit/85abd01a618efd3afd17f6fd605d46005cd842dd))
- loadJSON can accept also a string array and an optional index parameter ([2ecd9f9](https://github.com/tsparticles/tsparticles/commit/2ecd9f9322293a80ded07f70acc5be2f12aca8f0))
- manual particles, fixes [#839](https://github.com/tsparticles/tsparticles/issues/839) ([4531b4a](https://github.com/tsparticles/tsparticles/commit/4531b4a567db2b31715a3be59e9b50161a23ea9d))
- migrated to chunks ([58b69c1](https://github.com/tsparticles/tsparticles/commit/58b69c130d1e768c0dc0a1b61e904c23408e6ec5))
- more rangeable options ([a2598c0](https://github.com/tsparticles/tsparticles/commit/a2598c07e968ab383c0a1eb311e22c4a0f52d9b8))
- mouse acts like a light source, closes [#606](https://github.com/tsparticles/tsparticles/issues/606) ([84aad25](https://github.com/tsparticles/tsparticles/commit/84aad25f3dfd5da9e99818e87c9b3f6a30c6f590))
- mouse attract now have better speed values for click ([3f5cb8e](https://github.com/tsparticles/tsparticles/commit/3f5cb8eb7fc7a9a2540aa467fac313d589c856f6))
- mouse attract now have better speed values for hover ([8e10252](https://github.com/tsparticles/tsparticles/commit/8e102522321c5e048be2bdd4846db2bf6237e8d8))
- moved absorbers to an external plugin, breaking ([5e7223f](https://github.com/tsparticles/tsparticles/commit/5e7223fb6b505260eb72899ec1e9762d96a5c4d7))
- moved all easings to plugin packages, slim now depends on easing-quad since it's the default ([d4e4b8f](https://github.com/tsparticles/tsparticles/commit/d4e4b8f6685ab748e82322877bf1e9d2d23574d4))
- moved all interactions in external packages, breaking ([76c44df](https://github.com/tsparticles/tsparticles/commit/76c44dfa64cae994ddb1a004e7ff6cdbe3a4b5a9))
- moved all plugins to external packages, breaking ([a3edcec](https://github.com/tsparticles/tsparticles/commit/a3edcecd129009e7d9af138dd9a1285360e7003d))
- moved all shapes to external packages, breaking ([77e4113](https://github.com/tsparticles/tsparticles/commit/77e411338f65ab076fe85c0f143c13417147d4b5))
- moved emitter shapes to a plugin system, so they can be customized by users ([5bec360](https://github.com/tsparticles/tsparticles/commit/5bec36067804b425af12766275da74fbfe89d20c))
- moved gravity data from engine to base mover ([ead8f6e](https://github.com/tsparticles/tsparticles/commit/ead8f6e7d6e8fc579b6a5f45949b196b523c26f7))
- moved hsv color management to external plugin since it's not commonly used ([d2cf77b](https://github.com/tsparticles/tsparticles/commit/d2cf77b6b4a81c09ed46c137941e7d6eddf5ea43))
- moved life options to life updater ([ea85856](https://github.com/tsparticles/tsparticles/commit/ea85856de8246e09a01bdcd4d12fb86bc04631ee))
- moved links options out from engine ([3d1dd68](https://github.com/tsparticles/tsparticles/commit/3d1dd6884337f3d6c77d8348351d985364a1aae1))
- moved more code out from engine to specific plugins ([ea70ea2](https://github.com/tsparticles/tsparticles/commit/ea70ea22ebc03579b31d0b926bfac8bcfb9606c5))
- moved more code out from engine to specific plugins ([14d4887](https://github.com/tsparticles/tsparticles/commit/14d488756b759b7650e02886ed862f821a6e8ed1))
- moved more code out from engine to specific plugins ([e28e28d](https://github.com/tsparticles/tsparticles/commit/e28e28d7b1a2d3d49334024c012bd49c3b0a40a6))
- moved more code out from engine to specific plugins ([eea8fee](https://github.com/tsparticles/tsparticles/commit/eea8fee6512722fce084385f8ae36f9e99a44ab9))
- moved more code out from engine to specific plugins ([9e00627](https://github.com/tsparticles/tsparticles/commit/9e00627dc5e7c864b559f53e79bcd49a537c17a4))
- moved more code out from engine to specific plugins ([7cc8ee4](https://github.com/tsparticles/tsparticles/commit/7cc8ee41b80cd151ae71eb6551484ab473b04175))
- moved more code out from engine to specific plugins ([cf88d6e](https://github.com/tsparticles/tsparticles/commit/cf88d6e2529cafd15c82253ab0099ed082eb2456))
- moved more code out from engine to specific plugins ([336a940](https://github.com/tsparticles/tsparticles/commit/336a9404a6f88e53a0f318d847e48bc54a5b4c03))
- moved more code out from engine to specific plugins ([bdd916b](https://github.com/tsparticles/tsparticles/commit/bdd916b157de7edd96e6401a2366f4e60416ab72))
- moved more code out from engine to specific plugins ([9279a1b](https://github.com/tsparticles/tsparticles/commit/9279a1b962cd20cce6e99a9ca3f137e60a51fc30))
- moved more code out from engine to specific plugins ([b504a14](https://github.com/tsparticles/tsparticles/commit/b504a147d6664faccf4fbc990d32c5dc07ef3945))
- moved more code out from engine to specific plugins, added new method to interactors ([c3aab68](https://github.com/tsparticles/tsparticles/commit/c3aab68c6ce3317ece3f76e6cd8745db8a7dd6d7))
- moved orbit options to orbit updater package ([8542054](https://github.com/tsparticles/tsparticles/commit/8542054c3a71ed17341411efd88353a1dbb94072))
- moved out all the external interactors from the engine ([9d3c325](https://github.com/tsparticles/tsparticles/commit/9d3c32514c8682fa6ed466185751de80c4fe0baa))
- moved out click interactions to external packages, breaking ([466973d](https://github.com/tsparticles/tsparticles/commit/466973ddbcc382c27c03f7b3518dea99c5e1949c))
- moved particles.js compatibility to another package ([70404b7](https://github.com/tsparticles/tsparticles/commit/70404b74b26da4b9a28b5d6d646cd9ed6c0635f1))
- moved polygon mask to external plugin (breaking) ([abdfe37](https://github.com/tsparticles/tsparticles/commit/abdfe37f250a4f357f4491bb7ff0e54da6a7303e))
- moved roll options to orbit updater package ([e70e482](https://github.com/tsparticles/tsparticles/commit/e70e482f9d17969885da9c7b0c07edba0fb38447))
- moved roll options to orbit updater package ([521c784](https://github.com/tsparticles/tsparticles/commit/521c784ff71022af3b02cac181eb6942d36aa592))
- moved tilt options to orbit updater package ([735b4b4](https://github.com/tsparticles/tsparticles/commit/735b4b4c9747195296c435fa2e2c9c84423bd658))
- moved twinkle options to twinkle updater package ([d6389d4](https://github.com/tsparticles/tsparticles/commit/d6389d4750bdbd2945a1fe84a781671e618122d2))
- moving all updaters to external packages, breaking ([94bdde6](https://github.com/tsparticles/tsparticles/commit/94bdde67d0b546c22b7841ff8e969d15ddef3430))
- opacity animation options have now startValue and destroy like size animation options ([9512a27](https://github.com/tsparticles/tsparticles/commit/9512a27022b1edb4aea6c9718925d7a114cf2cbe))
- optmize demo of vue3 ([88664ef](https://github.com/tsparticles/tsparticles/commit/88664ef4dea5a9bd42c12a8cc2975b4fea78d4a4))
- optmize demo of vue3 ([6618f5d](https://github.com/tsparticles/tsparticles/commit/6618f5ddd384fa4b3ca3e984033e45691a1ed986))
- particle init on shape drawers ([5d31dc1](https://github.com/tsparticles/tsparticles/commit/5d31dc1a6baa668cb13c2970a820ac2f125ff022))
- particle when destroyed can be splitted, closes [#994](https://github.com/tsparticles/tsparticles/issues/994) ([f1522ec](https://github.com/tsparticles/tsparticles/commit/f1522ec4982f7848f356f283b87a91d6579751da))
- particle with move max distance are now good, closes [#740](https://github.com/tsparticles/tsparticles/issues/740) ([e1453c7](https://github.com/tsparticles/tsparticles/commit/e1453c735c2af23453f4f8e5efefb70c415496d3))
- prepared confetti preset ([d290ec1](https://github.com/tsparticles/tsparticles/commit/d290ec1cef191507a79a5950dd72a1810df22046))
- preparing attract mouse interaction mode ([94bc3b3](https://github.com/tsparticles/tsparticles/commit/94bc3b36c9fc06af3fe244437eda87a8ca4536d6))
- preparing react-particles and switching alternate packages ([49e749e](https://github.com/tsparticles/tsparticles/commit/49e749e90e076f0cb22eefe0f3399102f5b9fb35))
- preparing simpler options for confetti preset ([59d4963](https://github.com/tsparticles/tsparticles/commit/59d496345bb85b85c7cbd15b9e4d76c3c0cd5b4c))
- refactor click repulse, now it uses the same algorithm as the hover and div events ([b552869](https://github.com/tsparticles/tsparticles/commit/b55286956bbf8217af7338842528884abfdbdda4))
- refactored image mask plugin, closes [#4492](https://github.com/tsparticles/tsparticles/issues/4492) ([15c1191](https://github.com/tsparticles/tsparticles/commit/15c1191d0b1ca7985a9e2dfc4d5aa2f753dd7cab))
- removed active from slow mode, it was obsolete, small breaking change but smaller engine ([378bc65](https://github.com/tsparticles/tsparticles/commit/378bc65516dbbf8e6b80bbc026695145f7c9a867))
- removed all canvas context save/restore calls ([208722f](https://github.com/tsparticles/tsparticles/commit/208722f0a521246165b7cdc529dfbfbd7a3cf7eb))
- removed dynamic import of the pathseg polyfill, used the standard one ([c8ecc89](https://github.com/tsparticles/tsparticles/commit/c8ecc899b961cdf8888a347b11c1e29cdbe3a76d))
- removed some constants from engine that are relative only to polygon mask plugin ([2920980](https://github.com/tsparticles/tsparticles/commit/29209805481f2d6a7704ec73800bc416233b3362))
- removed support for very old browsers that don't support requestAnimationFrame ([edf5f9d](https://github.com/tsparticles/tsparticles/commit/edf5f9dc70ea7cd3c3ef278e88ed448fabbf688f))
- removing the id constraint, a random one will be generated ([3b6b48e](https://github.com/tsparticles/tsparticles/commit/3b6b48efd8962ccc11549339b38888808da2a657))
- responsive options ([f694555](https://github.com/tsparticles/tsparticles/commit/f694555d21082de95e31668280303d22286be8c3))
- restored options compatibility with v1 and pjs, it's easier to migrate to v2 this way ([78dd8cd](https://github.com/tsparticles/tsparticles/commit/78dd8cd49eb9d7a69d1cf2f26d727615c8cf1e15))
- restored particles.js compatibility ([88b9dfe](https://github.com/tsparticles/tsparticles/commit/88b9dfebef79d1f826215449ddc9197692f15a2a))
- reworked image shape, now supports multiple colors in svg replace color, random value too ([3173ebc](https://github.com/tsparticles/tsparticles/commit/3173ebc14716b241fbb84ae9f1a2cd3c5567f846))
- reworked move.trail options, created an object with color and image, closes [#4882](https://github.com/tsparticles/tsparticles/issues/4882) ([b26505b](https://github.com/tsparticles/tsparticles/commit/b26505b1235980120a98c05b1c5151838b562987))
- reworking image shape for supporting multiple colors in svg replace color ([c28bc85](https://github.com/tsparticles/tsparticles/commit/c28bc85fded04a54a3d4cb25dca1701f1f6b1f01))
- size, opacity and rotate particles options support now also min/max objects in value ([c33e447](https://github.com/tsparticles/tsparticles/commit/c33e4477f2667cd171aa3f5bf0a262e133d2fdbf))
- some options refactoring (breaking) ([eff3c17](https://github.com/tsparticles/tsparticles/commit/eff3c17a81344d76b677aa5134aff0705ba57410))
- speed decay ([1b7ec28](https://github.com/tsparticles/tsparticles/commit/1b7ec28ab1e8a9cc36819a2dc925d2384e92076d))
- spin movement enabled from v2 ([240a38f](https://github.com/tsparticles/tsparticles/commit/240a38f9a8c78e5b683d655d5f94476e396a5076))
- splitting engine from slim and full bundles (v2) ([268b78c](https://github.com/tsparticles/tsparticles/commit/268b78c12d6c54069893d27643cfe7a30f3be777))
- stroke color animation ([deabadd](https://github.com/tsparticles/tsparticles/commit/deabadd7fad1b78f76e5afeea64ae5d4ac87fd61))
- svelte component ([1d0a0d5](https://github.com/tsparticles/tsparticles/commit/1d0a0d575ebcd50debbae62d74e016da58055d5f))
- try adding particles options to trail interactivity options ([d9b442b](https://github.com/tsparticles/tsparticles/commit/d9b442b099ba9548828785269cb6997a1ba70b7a))
- unified mouse click/hover attract animation. closes [#504](https://github.com/tsparticles/tsparticles/issues/504) ([666c266](https://github.com/tsparticles/tsparticles/commit/666c266cb54e4358a308caf1de86b82730abb0d4))
- unified mouse click/hover attract animation. closes [#532](https://github.com/tsparticles/tsparticles/issues/532) ([043ddc3](https://github.com/tsparticles/tsparticles/commit/043ddc306f8d8e07bfb38f142549dfac65830113))
- updated fpsLimit default value to 120 build: updated all presets to have a fpsLimit of 120 ([d1eff05](https://github.com/tsparticles/tsparticles/commit/d1eff050224c4d65727c0abc3f100d70d3807eb8))
- updated ng-particles to Angular 13 ([802e290](https://github.com/tsparticles/tsparticles/commit/802e2904fcf01e713fe74bcdb4efb32979e27cc8))
- updated to angular 10.1 (rc) to support TS 4.0 ([429cf89](https://github.com/tsparticles/tsparticles/commit/429cf893fb364101aeaddc2d2248245b0926741f))
- updated wordpress plugins list ([e0e077a](https://github.com/tsparticles/tsparticles/commit/e0e077a80c8d746372f9e4dd33fb69597fd67c67))
- updating editor to Object GUI v2 ([12ea540](https://github.com/tsparticles/tsparticles/commit/12ea540a040aae301401e3941c0cd1ca18f4ed3e))
- upgraded components ([47060c2](https://github.com/tsparticles/tsparticles/commit/47060c2bafb0f7e21955e2e3ea736592ae189167))
- used particle id to reduce duplicates to to close [#437](https://github.com/tsparticles/tsparticles/issues/437) ([7a3aef1](https://github.com/tsparticles/tsparticles/commit/7a3aef16f494df8f6622eb35cb0eb5d08b2b6a58))
- working on issue [#1269](https://github.com/tsparticles/tsparticles/issues/1269) and [#1256](https://github.com/tsparticles/tsparticles/issues/1256) ([8eba78b](https://github.com/tsparticles/tsparticles/commit/8eba78b0a7be078cbc2903895084a311945bb7d1))
- zIndex, closes [#979](https://github.com/tsparticles/tsparticles/issues/979) ([09e4932](https://github.com/tsparticles/tsparticles/commit/09e4932222177dd9453759ff6a35b3a1cf5fd037))

### Reverts

- Revert "Update nodejs.yml" ([dd1486c](https://github.com/tsparticles/tsparticles/commit/dd1486c07a5315897b2f75d84cd479ad9621100c))
- links and triangles frequency are rolled back, I didn't like the performances ([4a6875c](https://github.com/tsparticles/tsparticles/commit/4a6875ca61e0fd6277e4af4b7931d9096d5ca071))

### BREAKING CHANGES

- **engine:** enums are not exported anymore, this could break javascript usages
