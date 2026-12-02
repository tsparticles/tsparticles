# Worker migration acceptance ledger

**Browser fixtures: awaiting owner run.** [Expected filenames by suite](evidence/worker-audit/owner-slots.json). Use one receipt per suite/run, separate result kinds for each alias, option, lifecycle, race or variant. Apply [closing states](WORKER-SUPPORT-PLAN.md#8-feature-inventory-and-completion-accounting). The [audit](WORKER-PACKAGE-AUDIT.md) owns runtime roots; this table owns remaining manifests.

## Running the ledger

1. Execute PLAN A’s audit with `--check`. Compare both generated inventories to Git manifests and workspace rows to pnpm project paths in the archived revision, both directions. Assign each path, option, export and variant. Duplicate paths or either difference fail.
2. Save fixture ID, path, feature, route, revision, command, browser/toolchain, assertion, output and evidence link per parameter. Test import, registration, option conversion, enabled behavior, reset and teardown separately. Assert effective worker execution, negative controls and independent results for each scene/variant.
3. For tooling, execute the public generator/build step in its own process and test the resulting packed consumer. Record SSR/CMS/legacy contracts separately. Keep every missing, failed or skipped fixture open; classify evidence using PLAN §8.

## Evidence recipes

| Owner                       | Acceptance                                                                                                                                                                                                                                                           |
| --------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Runtime                     | Run audit registry/render or feature cases, [bundles](WORKER-SUPPORT-PLAN.md#j-ship-and-test-product-bundles-individually), [presets](WORKER-SUPPORT-PLAN.md#k-presets-and-plugin-completion) and export checks. Test disabled branches and independent engines.     |
| CLI and shared build config | Exercise each command or config on an isolated host + worker consumer. Check generated workspace/package, chunks/types/URLs, compilation, lint, formatting, cleanup or reports according to that tool's contract. Generate the empty-project fixture via its parent. |
| Templates                   | Generate every listed variant, install packed dependencies, build, serve, verify worker URLs, first visible animation and teardown. For an empty scaffold add a minimal managed scene.                                                                               |
| Wrappers                    | Compile loaded callback/handle types, mount both modes, update/rebind, unmount during startup, remount and trigger input in a production build. Exercise SSR/hydration as applicable; pack nested Angular projects.                                                  |
| Demos                       | Build and launch each public app, verify its specific helper/wrapper, visible output, input, navigation/reload and disposal.                                                                                                                                         |
| Websites and integration    | Run actual examples and snippets, validate generated option/return docs, production preview, MCP configs and diagnostics.                                                                                                                                            |
| Test package and root       | Verify suite discovery for both modes, graph reconciliation, downstream builds, full tests/format/lint, installed consumer, visual and performance evidence.                                                                                                         |

<a id="bundles-9"></a>
<a id="cli-40"></a>
<a id="demo-24"></a>
<a id="effects-5"></a>
<a id="foundation-2"></a>
<a id="integrations-1"></a>
<a id="interactions-22"></a>
<a id="palettes-193"></a>
<a id="paths-14"></a>
<a id="plugins-49"></a>
<a id="presets-22"></a>
<a id="root-1"></a>
<a id="shapes-21"></a>
<a id="templates-172"></a>
<a id="updaters-14"></a>
<a id="utils-10"></a>
<a id="websites-3"></a>
<a id="wrappers-23"></a>

<!-- worker-audit:start -->

<!-- prettier-ignore -->
| Directory | Membership | Remaining manifest directories (relative to directory) |
| --- | --- | --- |
| cli | workspace | commands/build-bundle-rolldown, commands/build-bundle-rollup, commands/build-bundle-webpack, commands/build-circular-deps, commands/build-clear, commands/build-distfiles, commands/build-diststats, commands/build-eslint, commands/build-prettier, commands/build-tsc, commands/build, commands/create-app, commands/create-bundle, commands/create-effect, commands/create-interaction, commands/create-palette, commands/create-path, commands/create-plugin, commands/create-preset, commands/create-shape, commands/create-updater, commands/create-utils, commands/create, packages/cli-build, packages/cli-create, packages/create-404, packages/create-confetti, packages/create-particles, packages/create-ribbons, packages/create-tsparticles, packages/nx-plugin, utils/browserslist-config, utils/depcruise-config, utils/eslint-config, utils/prettier-config, utils/rolldown-plugin, utils/rollup-plugin, utils/tsconfig, utils/webpack-config |
| cli | nested | commands/create-utils/files/empty-project |
| demo | workspace | angular, astro, electron, ember, inferno, ionic, jquery, lit, nextjs-legacy, nextjs, nuxt4, preact, qwik, react, riot, solid, stencil, svelte-kit, svelte, vanilla, vanilla_new, vite, vue3, webcomponents |
| integrations | workspace | mcp-server |
| root | workspace | . |
| templates | workspace | 404, confetti, landing, login, particles, portfolio, react-ts, react, ribbons, scaffold, tictactoe |
| templates | nested | 404/template/vanilla, confetti/template/angular-confetti, confetti/template/angular-fireworks, confetti/template/angular, confetti/template/astro, confetti/template/ember, confetti/template/inferno, confetti/template/jquery, confetti/template/lit, confetti/template/nextjs, confetti/template/nuxt4, confetti/template/preact, confetti/template/qwik, confetti/template/react, confetti/template/riot, confetti/template/solid, confetti/template/stencil, confetti/template/svelte, confetti/template/vanilla, confetti/template/vue3, confetti/template/webcomponents, landing/template/angular-confetti, landing/template/angular-fireworks, landing/template/angular, landing/template/astro, landing/template/ember, landing/template/inferno, landing/template/jquery, landing/template/lit, landing/template/nextjs, landing/template/nuxt4, landing/template/preact, landing/template/qwik, landing/template/react, landing/template/riot, landing/template/solid, landing/template/stencil, landing/template/svelte, landing/template/vanilla, landing/template/vue3, landing/template/webcomponents, login/template/angular-confetti, login/template/angular-fireworks, login/template/angular, login/template/astro, login/template/ember, login/template/inferno, login/template/jquery, login/template/lit, login/template/nextjs, login/template/nuxt4, login/template/preact, login/template/qwik, login/template/react, login/template/riot, login/template/solid, login/template/stencil, login/template/svelte, login/template/vanilla, login/template/vue3, login/template/webcomponents, particles/template/angular-confetti, particles/template/angular-fireworks, particles/template/angular, particles/template/astro, particles/template/ember, particles/template/inferno, particles/template/jquery, particles/template/lit, particles/template/nextjs, particles/template/nuxt4, particles/template/preact, particles/template/qwik, particles/template/react, particles/template/riot, particles/template/solid, particles/template/stencil, particles/template/svelte, particles/template/vanilla, particles/template/vue3, particles/template/webcomponents, portfolio/template/angular-confetti, portfolio/template/angular-fireworks, portfolio/template/angular, portfolio/template/astro, portfolio/template/ember, portfolio/template/inferno, portfolio/template/jquery, portfolio/template/lit, portfolio/template/nextjs, portfolio/template/nuxt4, portfolio/template/preact, portfolio/template/qwik, portfolio/template/react, portfolio/template/riot, portfolio/template/solid, portfolio/template/stencil, portfolio/template/svelte, portfolio/template/vanilla, portfolio/template/vue3, portfolio/template/webcomponents, ribbons/template/angular-confetti, ribbons/template/angular-fireworks, ribbons/template/angular, ribbons/template/astro, ribbons/template/ember, ribbons/template/inferno, ribbons/template/jquery, ribbons/template/lit, ribbons/template/nextjs, ribbons/template/nuxt4, ribbons/template/preact, ribbons/template/qwik, ribbons/template/react, ribbons/template/riot, ribbons/template/solid, ribbons/template/stencil, ribbons/template/svelte, ribbons/template/vanilla, ribbons/template/vue3, ribbons/template/webcomponents, scaffold/template/angular-confetti, scaffold/template/angular-fireworks, scaffold/template/angular, scaffold/template/astro, scaffold/template/ember, scaffold/template/inferno, scaffold/template/jquery, scaffold/template/lit, scaffold/template/nextjs, scaffold/template/nuxt4, scaffold/template/preact, scaffold/template/qwik, scaffold/template/react, scaffold/template/riot, scaffold/template/solid, scaffold/template/stencil, scaffold/template/svelte, scaffold/template/vanilla, scaffold/template/vue3, scaffold/template/webcomponents, tictactoe/template/angular-confetti, tictactoe/template/angular-fireworks, tictactoe/template/angular, tictactoe/template/astro, tictactoe/template/ember, tictactoe/template/inferno, tictactoe/template/jquery, tictactoe/template/lit, tictactoe/template/nextjs, tictactoe/template/nuxt4, tictactoe/template/preact, tictactoe/template/qwik, tictactoe/template/react, tictactoe/template/riot, tictactoe/template/solid, tictactoe/template/stencil, tictactoe/template/svelte, tictactoe/template/vanilla, tictactoe/template/vue3, tictactoe/template/webcomponents |
| utils | workspace | tests |
| websites | workspace | confetti, ribbons, website |
| wrappers | workspace | angular-confetti, angular-fireworks, angular, astro, ember, inferno, jquery, lit, nextjs, nuxt4, preact, qwik, react, riot, solid, stencil, svelte, vue3, webcomponents, wordpress |
| wrappers | nested | angular-confetti/projects/ng-confetti, angular-fireworks/projects/ng-fireworks, angular/projects/ng-particles |

<!-- worker-audit:end -->

## Config catalog within the configs package

Enumerate baseline `utils/configs/src/[a-z]/*.ts`, excluding bucket index files; join actual eager and lazy exports and aliases. Execute each key under worker:true with deterministic equivalents for URL/DOM assets. Report missing keys, active presets/services, deterministic equivalent resources, observed behavior, visible output, input and teardown per config. The list is reproducible with `git ls-tree -r --name-only 79acabd0a3 utils/configs/src`.
