# Worker migration acceptance ledger

Baseline `79acabd0a3`. Reconciled against the file paths returned by Git and the project paths returned by pnpm. Paths are the primary key because generated projects can reuse a package name. **All rows are implementation assignments awaiting evidence.** The [runtime audit](WORKER-PACKAGE-AUDIT.md) supplies the enabled-feature tests and [the implementation plan](WORKER-SUPPORT-PLAN.md) defines the host and worker contracts.

Of 625 tracked manifests, 460 are pnpm projects including the repository root, and 165 belong to nested consumers, publication roots or generator fixtures. Count each manifest once. Resolve additional Nx targets and output artifacts within their owning project.

## Running the ledger

1. Assign an owner to every row below. Use its manifest path and the public export or generated variant as the test key. Reconcile this set at the revision being implemented. Derive the pnpm set with `pnpm -r list --depth -1 --json` and the tracked set by filtering `git ls-files` for basename `package.json`. Both directional differences between those source sets and their corresponding ledger rows must be empty.
2. For each product family run the tests described below. Save a result keyed by path, feature/alias, mode, browser or toolchain, source revision, exact command, assertion, and evidence location. Shared parameterized harnesses are encouraged. Each parameter/variant must produce its own result, including failures and skips.
3. Package registration, import safety, option conversion, actual behavior, reset and teardown are separate assertions. For worker-capable runtime features verify the renderer actually executes in a dedicated worker with a transferred canvas. Run with fallback disabled. An import smoke, main-thread-only success or passing sibling cannot close a runtime row.
4. For CLI/build tooling run the tool in its intended process; verify its artifact, generator output or consuming build supports the new execution mode. For CMS, legacy and SSR surfaces record host-specific behavior as well. If a promised behavior cannot be delivered, record its minimal repro and keep its row open for an explicit product decision.

## Evidence recipes

| Key | Owner and acceptance requirement                                                                                                                                                                                                                                                                                                                                                                        |
| --- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| R   | Runtime package owner. Run every applicable eager, lazy and public subpath registration in its dependency order, then exercise the named active-feature case in the runtime audit through a real worker. Compare deterministic state/pixels/callback order against DOM, verify disposal and repeat after reset.                                                                                         |
| P   | Palette owner. Independently load the specified palette ID through the package entry and lazy entry where exported. Compare its entire resolved option object to its source options and DOM registration. Activate it in a scene, compare background, fill/stroke and blend settings where defined, then compare seeded color output. Replace it with a second palette on reset and detect stale state. |
| F   | Foundation owners. Verify imports, public types and entry points from a packed consumer; cover core options/registration types and engine creation, lifecycle, renderer and routing through direct, DOM and managed-worker loads.                                                                                                                                                                       |
| U   | Utility owner. Run the stated consumer scenario in the realm that uses the utility. Compare results with baseline data; check the published import graph and test teardown for cached resources.                                                                                                                                                                                                        |
| C   | CLI owner. Exercise the listed command, generator, build adapter or shared config through its public consumer. Build or generate in an isolated temp workspace, inspect published exports/chunks/types and run the applicable worker scene from the artifact. For formatting, lint, cleanup or reports, verify their task on a host + worker fixture and compare expected outputs.                      |
| T   | Template owner. Materialize this exact variant through its normal generator or its owning template package. Run its documented build against packed versions, serve the output, check generated worker URL, first visible animation and teardown for any particles integration. For scaffold-only projects install and run a minimal managed scene in the generated app.                                |
| W   | Wrapper owner. Compile DOM/worker prop and callback contracts; use the actual framework to mount, update, rebind, unmount during startup, remount and trigger an interaction in production build. SSR or static entry must load safely under the framework deployment mode.                                                                                                                             |
| D   | Demo owner. Build and launch the listed app through its normal entry. Exercise the specific helper or wrapper it demonstrates, rendering, input where supported, page navigation, and cleanup in both supported modes.                                                                                                                                                                                  |
| S   | Site/integration owner. Run authored examples against published APIs, verify generated option and return-type docs, and execute production snippets/previews. For MCP validate generated configs and diagnostic guidance against the capability matrix.                                                                                                                                                 |
| A   | Workspace maintainer. Reconcile full graph and evidence, rebuild impacted consumers, run workspace tests/format/lint and record installed-consumer, visual and performance results before declaring full coverage.                                                                                                                                                                                      |

## bundles (9)

| Manifest                                                               | Membership | Evidence                   |
| ---------------------------------------------------------------------- | ---------- | -------------------------- |
| [bundles/all/package.json](../../bundles/all/package.json)             | pnpm       | R · @tsparticles/all       |
| [bundles/basic/package.json](../../bundles/basic/package.json)         | pnpm       | R · @tsparticles/basic     |
| [bundles/confetti/package.json](../../bundles/confetti/package.json)   | pnpm       | R · @tsparticles/confetti  |
| [bundles/fireworks/package.json](../../bundles/fireworks/package.json) | pnpm       | R · @tsparticles/fireworks |
| [bundles/full/package.json](../../bundles/full/package.json)           | pnpm       | R · tsparticles            |
| [bundles/particles/package.json](../../bundles/particles/package.json) | pnpm       | R · @tsparticles/particles |
| [bundles/pjs/package.json](../../bundles/pjs/package.json)             | pnpm       | R · @tsparticles/pjs       |
| [bundles/ribbons/package.json](../../bundles/ribbons/package.json)     | pnpm       | R · @tsparticles/ribbons   |
| [bundles/slim/package.json](../../bundles/slim/package.json)           | pnpm       | R · @tsparticles/slim      |

## cli (40)

| Manifest                                                                                                                       | Membership | Evidence                                                                                                                       |
| ------------------------------------------------------------------------------------------------------------------------------ | ---------- | ------------------------------------------------------------------------------------------------------------------------------ |
| [cli/commands/build-bundle-rolldown/package.json](../../cli/commands/build-bundle-rolldown/package.json)                       | pnpm       | C · Run @tsparticles/cli-command-build-bundle-rolldown on a consumer with a module worker entry.                               |
| [cli/commands/build-bundle-rollup/package.json](../../cli/commands/build-bundle-rollup/package.json)                           | pnpm       | C · Run @tsparticles/cli-command-build-bundle-rollup on a consumer with a module worker entry.                                 |
| [cli/commands/build-bundle-webpack/package.json](../../cli/commands/build-bundle-webpack/package.json)                         | pnpm       | C · Run @tsparticles/cli-command-build-bundle-webpack on a consumer with a module worker entry.                                |
| [cli/commands/build-circular-deps/package.json](../../cli/commands/build-circular-deps/package.json)                           | pnpm       | C · Run @tsparticles/cli-command-build-circular-deps on a consumer with a module worker entry.                                 |
| [cli/commands/build-clear/package.json](../../cli/commands/build-clear/package.json)                                           | pnpm       | C · Run @tsparticles/cli-command-build-clear on a consumer with a module worker entry.                                         |
| [cli/commands/build-distfiles/package.json](../../cli/commands/build-distfiles/package.json)                                   | pnpm       | C · Run @tsparticles/cli-command-build-distfiles on a consumer with a module worker entry.                                     |
| [cli/commands/build-diststats/package.json](../../cli/commands/build-diststats/package.json)                                   | pnpm       | C · Run @tsparticles/cli-command-build-diststats on a consumer with a module worker entry.                                     |
| [cli/commands/build-eslint/package.json](../../cli/commands/build-eslint/package.json)                                         | pnpm       | C · Run @tsparticles/cli-command-build-eslint on a consumer with a module worker entry.                                        |
| [cli/commands/build-prettier/package.json](../../cli/commands/build-prettier/package.json)                                     | pnpm       | C · Run @tsparticles/cli-command-build-prettier on a consumer with a module worker entry.                                      |
| [cli/commands/build-tsc/package.json](../../cli/commands/build-tsc/package.json)                                               | pnpm       | C · Run @tsparticles/cli-command-build-tsc on a consumer with a module worker entry.                                           |
| [cli/commands/build/package.json](../../cli/commands/build/package.json)                                                       | pnpm       | C · Run @tsparticles/cli-command-build on a consumer with a module worker entry.                                               |
| [cli/commands/create-app/package.json](../../cli/commands/create-app/package.json)                                             | pnpm       | C · Generate through @tsparticles/cli-command-create-app and validate the resulting workspace/package or its consumer.         |
| [cli/commands/create-bundle/package.json](../../cli/commands/create-bundle/package.json)                                       | pnpm       | C · Generate through @tsparticles/cli-command-create-bundle and validate the resulting workspace/package or its consumer.      |
| [cli/commands/create-effect/package.json](../../cli/commands/create-effect/package.json)                                       | pnpm       | C · Generate through @tsparticles/cli-command-create-effect and validate the resulting workspace/package or its consumer.      |
| [cli/commands/create-interaction/package.json](../../cli/commands/create-interaction/package.json)                             | pnpm       | C · Generate through @tsparticles/cli-command-create-interaction and validate the resulting workspace/package or its consumer. |
| [cli/commands/create-palette/package.json](../../cli/commands/create-palette/package.json)                                     | pnpm       | C · Generate through @tsparticles/cli-command-create-palette and validate the resulting workspace/package or its consumer.     |
| [cli/commands/create-path/package.json](../../cli/commands/create-path/package.json)                                           | pnpm       | C · Generate through @tsparticles/cli-command-create-path and validate the resulting workspace/package or its consumer.        |
| [cli/commands/create-plugin/package.json](../../cli/commands/create-plugin/package.json)                                       | pnpm       | C · Generate through @tsparticles/cli-command-create-plugin and validate the resulting workspace/package or its consumer.      |
| [cli/commands/create-preset/package.json](../../cli/commands/create-preset/package.json)                                       | pnpm       | C · Generate through @tsparticles/cli-command-create-preset and validate the resulting workspace/package or its consumer.      |
| [cli/commands/create-shape/package.json](../../cli/commands/create-shape/package.json)                                         | pnpm       | C · Generate through @tsparticles/cli-command-create-shape and validate the resulting workspace/package or its consumer.       |
| [cli/commands/create-updater/package.json](../../cli/commands/create-updater/package.json)                                     | pnpm       | C · Generate through @tsparticles/cli-command-create-updater and validate the resulting workspace/package or its consumer.     |
| [cli/commands/create-utils/files/empty-project/package.json](../../cli/commands/create-utils/files/empty-project/package.json) | nested     | T · Materialize empty-project and exercise it through create-utils.                                                            |
| [cli/commands/create-utils/package.json](../../cli/commands/create-utils/package.json)                                         | pnpm       | C · Generate through @tsparticles/cli-create-utils and validate the resulting workspace/package or its consumer.               |
| [cli/commands/create/package.json](../../cli/commands/create/package.json)                                                     | pnpm       | C · Generate through @tsparticles/cli-command-create and validate the resulting workspace/package or its consumer.             |
| [cli/packages/cli-build/package.json](../../cli/packages/cli-build/package.json)                                               | pnpm       | C · Run @tsparticles/cli-build on a consumer with a module worker entry.                                                       |
| [cli/packages/cli-create/package.json](../../cli/packages/cli-create/package.json)                                             | pnpm       | C · Generate through @tsparticles/cli-create and validate the resulting workspace/package or its consumer.                     |
| [cli/packages/create-404/package.json](../../cli/packages/create-404/package.json)                                             | pnpm       | C · Generate through create-404 and validate the resulting workspace/package or its consumer.                                  |
| [cli/packages/create-confetti/package.json](../../cli/packages/create-confetti/package.json)                                   | pnpm       | C · Generate through create-confetti and validate the resulting workspace/package or its consumer.                             |
| [cli/packages/create-particles/package.json](../../cli/packages/create-particles/package.json)                                 | pnpm       | C · Generate through create-particles and validate the resulting workspace/package or its consumer.                            |
| [cli/packages/create-ribbons/package.json](../../cli/packages/create-ribbons/package.json)                                     | pnpm       | C · Generate through create-ribbons and validate the resulting workspace/package or its consumer.                              |
| [cli/packages/create-tsparticles/package.json](../../cli/packages/create-tsparticles/package.json)                             | pnpm       | C · Generate through create-tsparticles and validate the resulting workspace/package or its consumer.                          |
| [cli/packages/nx-plugin/package.json](../../cli/packages/nx-plugin/package.json)                                               | pnpm       | C · Generate through @tsparticles/cli-nx-plugin and validate the resulting workspace/package or its consumer.                  |
| [cli/utils/browserslist-config/package.json](../../cli/utils/browserslist-config/package.json)                                 | pnpm       | C · Run @tsparticles/browserslist-config on a consumer with a module worker entry.                                             |
| [cli/utils/depcruise-config/package.json](../../cli/utils/depcruise-config/package.json)                                       | pnpm       | C · Run @tsparticles/depcruise-config on a consumer with a module worker entry.                                                |
| [cli/utils/eslint-config/package.json](../../cli/utils/eslint-config/package.json)                                             | pnpm       | C · Run @tsparticles/eslint-config on a consumer with a module worker entry.                                                   |
| [cli/utils/prettier-config/package.json](../../cli/utils/prettier-config/package.json)                                         | pnpm       | C · Run @tsparticles/prettier-config on a consumer with a module worker entry.                                                 |
| [cli/utils/rolldown-plugin/package.json](../../cli/utils/rolldown-plugin/package.json)                                         | pnpm       | C · Run @tsparticles/rolldown-plugin on a consumer with a module worker entry.                                                 |
| [cli/utils/rollup-plugin/package.json](../../cli/utils/rollup-plugin/package.json)                                             | pnpm       | C · Run @tsparticles/rollup-plugin on a consumer with a module worker entry.                                                   |
| [cli/utils/tsconfig/package.json](../../cli/utils/tsconfig/package.json)                                                       | pnpm       | C · Run @tsparticles/tsconfig on a consumer with a module worker entry.                                                        |
| [cli/utils/webpack-config/package.json](../../cli/utils/webpack-config/package.json)                                           | pnpm       | C · Run @tsparticles/webpack-plugin on a consumer with a module worker entry.                                                  |

## demo (24)

| Manifest                                                                 | Membership | Evidence                            |
| ------------------------------------------------------------------------ | ---------- | ----------------------------------- |
| [demo/angular/package.json](../../demo/angular/package.json)             | pnpm       | D · @tsparticles/angular-demo       |
| [demo/astro/package.json](../../demo/astro/package.json)                 | pnpm       | D · @tsparticles/astro-demo         |
| [demo/electron/package.json](../../demo/electron/package.json)           | pnpm       | D · @tsparticles/electron-demo      |
| [demo/ember/package.json](../../demo/ember/package.json)                 | pnpm       | D · @tsparticles/ember-demo         |
| [demo/inferno/package.json](../../demo/inferno/package.json)             | pnpm       | D · @tsparticles/inferno-demo       |
| [demo/ionic/package.json](../../demo/ionic/package.json)                 | pnpm       | D · @tsparticles/ionic-demo         |
| [demo/jquery/package.json](../../demo/jquery/package.json)               | pnpm       | D · @tsparticles/jquery-demo        |
| [demo/lit/package.json](../../demo/lit/package.json)                     | pnpm       | D · @tsparticles/lit-demo           |
| [demo/nextjs-legacy/package.json](../../demo/nextjs-legacy/package.json) | pnpm       | D · @tsparticles/nextjs-legacy-demo |
| [demo/nextjs/package.json](../../demo/nextjs/package.json)               | pnpm       | D · @tsparticles/nextjs-demo        |
| [demo/nuxt4/package.json](../../demo/nuxt4/package.json)                 | pnpm       | D · @tsparticles/nuxt4-demo         |
| [demo/preact/package.json](../../demo/preact/package.json)               | pnpm       | D · @tsparticles/preact-demo        |
| [demo/qwik/package.json](../../demo/qwik/package.json)                   | pnpm       | D · @tsparticles/qwik-demo          |
| [demo/react/package.json](../../demo/react/package.json)                 | pnpm       | D · @tsparticles/react-demo         |
| [demo/riot/package.json](../../demo/riot/package.json)                   | pnpm       | D · @tsparticles/riot-demo          |
| [demo/solid/package.json](../../demo/solid/package.json)                 | pnpm       | D · @tsparticles/solid-demo         |
| [demo/stencil/package.json](../../demo/stencil/package.json)             | pnpm       | D · @tsparticles/stencil-demo       |
| [demo/svelte-kit/package.json](../../demo/svelte-kit/package.json)       | pnpm       | D · @tsparticles/svelte-kit-demo    |
| [demo/svelte/package.json](../../demo/svelte/package.json)               | pnpm       | D · @tsparticles/svelte-demo        |
| [demo/vanilla/package.json](../../demo/vanilla/package.json)             | pnpm       | D · @tsparticles/vanilla-demo       |
| [demo/vanilla_new/package.json](../../demo/vanilla_new/package.json)     | pnpm       | D · @tsparticles/vanilla-new-demo   |
| [demo/vite/package.json](../../demo/vite/package.json)                   | pnpm       | D · @tsparticles/vite-demo          |
| [demo/vue3/package.json](../../demo/vue3/package.json)                   | pnpm       | D · @tsparticles/vue3-demo          |
| [demo/webcomponents/package.json](../../demo/webcomponents/package.json) | pnpm       | D · @tsparticles/webcomponents-demo |

## effects (5)

| Manifest                                                               | Membership | Evidence                          |
| ---------------------------------------------------------------------- | ---------- | --------------------------------- |
| [effects/bubble/package.json](../../effects/bubble/package.json)       | pnpm       | R · @tsparticles/effect-bubble    |
| [effects/filter/package.json](../../effects/filter/package.json)       | pnpm       | R · @tsparticles/effect-filter    |
| [effects/particles/package.json](../../effects/particles/package.json) | pnpm       | R · @tsparticles/effect-particles |
| [effects/shadow/package.json](../../effects/shadow/package.json)       | pnpm       | R · @tsparticles/effect-shadow    |
| [effects/trail/package.json](../../effects/trail/package.json)         | pnpm       | R · @tsparticles/effect-trail     |

## foundation (2)

| Manifest                                                               | Membership | Evidence                |
| ---------------------------------------------------------------------- | ---------- | ----------------------- |
| [foundation/core/package.json](../../foundation/core/package.json)     | pnpm       | F · @tsparticles/core   |
| [foundation/engine/package.json](../../foundation/engine/package.json) | pnpm       | F · @tsparticles/engine |

## integrations (1)

| Manifest                                                                           | Membership | Evidence                    |
| ---------------------------------------------------------------------------------- | ---------- | --------------------------- |
| [integrations/mcp-server/package.json](../../integrations/mcp-server/package.json) | pnpm       | S · @tsparticles/mcp-server |

## interactions (22)

| Manifest                                                                                               | Membership | Evidence                                          |
| ------------------------------------------------------------------------------------------------------ | ---------- | ------------------------------------------------- |
| [interactions/external/attract/package.json](../../interactions/external/attract/package.json)         | pnpm       | R · @tsparticles/interaction-external-attract     |
| [interactions/external/bounce/package.json](../../interactions/external/bounce/package.json)           | pnpm       | R · @tsparticles/interaction-external-bounce      |
| [interactions/external/bubble/package.json](../../interactions/external/bubble/package.json)           | pnpm       | R · @tsparticles/interaction-external-bubble      |
| [interactions/external/cannon/package.json](../../interactions/external/cannon/package.json)           | pnpm       | R · @tsparticles/interaction-external-cannon      |
| [interactions/external/connect/package.json](../../interactions/external/connect/package.json)         | pnpm       | R · @tsparticles/interaction-external-connect     |
| [interactions/external/destroy/package.json](../../interactions/external/destroy/package.json)         | pnpm       | R · @tsparticles/interaction-external-destroy     |
| [interactions/external/drag/package.json](../../interactions/external/drag/package.json)               | pnpm       | R · @tsparticles/interaction-external-drag        |
| [interactions/external/grab/package.json](../../interactions/external/grab/package.json)               | pnpm       | R · @tsparticles/interaction-external-grab        |
| [interactions/external/parallax/package.json](../../interactions/external/parallax/package.json)       | pnpm       | R · @tsparticles/interaction-external-parallax    |
| [interactions/external/particle/package.json](../../interactions/external/particle/package.json)       | pnpm       | R · @tsparticles/interaction-external-particle    |
| [interactions/external/pause/package.json](../../interactions/external/pause/package.json)             | pnpm       | R · @tsparticles/interaction-external-pause       |
| [interactions/external/pop/package.json](../../interactions/external/pop/package.json)                 | pnpm       | R · @tsparticles/interaction-external-pop         |
| [interactions/external/push/package.json](../../interactions/external/push/package.json)               | pnpm       | R · @tsparticles/interaction-external-push        |
| [interactions/external/remove/package.json](../../interactions/external/remove/package.json)           | pnpm       | R · @tsparticles/interaction-external-remove      |
| [interactions/external/repulse/package.json](../../interactions/external/repulse/package.json)         | pnpm       | R · @tsparticles/interaction-external-repulse     |
| [interactions/external/slow/package.json](../../interactions/external/slow/package.json)               | pnpm       | R · @tsparticles/interaction-external-slow        |
| [interactions/external/trail/package.json](../../interactions/external/trail/package.json)             | pnpm       | R · @tsparticles/interaction-external-trail       |
| [interactions/light/package.json](../../interactions/light/package.json)                               | pnpm       | R · @tsparticles/interaction-light                |
| [interactions/particles/attract/package.json](../../interactions/particles/attract/package.json)       | pnpm       | R · @tsparticles/interaction-particles-attract    |
| [interactions/particles/collisions/package.json](../../interactions/particles/collisions/package.json) | pnpm       | R · @tsparticles/interaction-particles-collisions |
| [interactions/particles/links/package.json](../../interactions/particles/links/package.json)           | pnpm       | R · @tsparticles/interaction-particles-links      |
| [interactions/particles/repulse/package.json](../../interactions/particles/repulse/package.json)       | pnpm       | R · @tsparticles/interaction-particles-repulse    |

## palettes (193)

| Manifest                                                                                                           | Membership | Evidence                                    |
| ------------------------------------------------------------------------------------------------------------------ | ---------- | ------------------------------------------- |
| [palettes/atmosphere/coloredSmokeAmber/package.json](../../palettes/atmosphere/coloredSmokeAmber/package.json)     | pnpm       | P · Activate `colored-smoke-amber`.         |
| [palettes/atmosphere/coloredSmokeBlue/package.json](../../palettes/atmosphere/coloredSmokeBlue/package.json)       | pnpm       | P · Activate `colored-smoke-blue`.          |
| [palettes/atmosphere/coloredSmokeGreen/package.json](../../palettes/atmosphere/coloredSmokeGreen/package.json)     | pnpm       | P · Activate `colored-smoke-green`.         |
| [palettes/atmosphere/coloredSmokeMagenta/package.json](../../palettes/atmosphere/coloredSmokeMagenta/package.json) | pnpm       | P · Activate `colored-smoke-magenta`.       |
| [palettes/atmosphere/coloredSmokeOrange/package.json](../../palettes/atmosphere/coloredSmokeOrange/package.json)   | pnpm       | P · Activate `colored-smoke-orange`.        |
| [palettes/atmosphere/coloredSmokePurple/package.json](../../palettes/atmosphere/coloredSmokePurple/package.json)   | pnpm       | P · Activate `colored-smoke-purple`.        |
| [palettes/atmosphere/coloredSmokeRainbow/package.json](../../palettes/atmosphere/coloredSmokeRainbow/package.json) | pnpm       | P · Activate `colored-smoke-rainbow`.       |
| [palettes/atmosphere/coloredSmokeRed/package.json](../../palettes/atmosphere/coloredSmokeRed/package.json)         | pnpm       | P · Activate `colored-smoke-red`.           |
| [palettes/atmosphere/coloredSmokeTeal/package.json](../../palettes/atmosphere/coloredSmokeTeal/package.json)       | pnpm       | P · Activate `colored-smoke-teal`.          |
| [palettes/atmosphere/dustHaze/package.json](../../palettes/atmosphere/dustHaze/package.json)                       | pnpm       | P · Activate `dust-haze`.                   |
| [palettes/atmosphere/fogMorning/package.json](../../palettes/atmosphere/fogMorning/package.json)                   | pnpm       | P · Activate `fog-morning`.                 |
| [palettes/atmosphere/volcanicAsh/package.json](../../palettes/atmosphere/volcanicAsh/package.json)                 | pnpm       | P · Activate `volcanic-ash`.                |
| [palettes/atmospheric/heatDuality/package.json](../../palettes/atmospheric/heatDuality/package.json)               | pnpm       | P · Activate `heat-duality`.                |
| [palettes/atmospheric/heatHaze/package.json](../../palettes/atmospheric/heatHaze/package.json)                     | pnpm       | P · Activate `heat-haze`.                   |
| [palettes/atmospheric/lightning/package.json](../../palettes/atmospheric/lightning/package.json)                   | pnpm       | P · Activate `lightning`.                   |
| [palettes/atmospheric/shockwave/package.json](../../palettes/atmospheric/shockwave/package.json)                   | pnpm       | P · Activate `shockwave`.                   |
| [palettes/atmospheric/smokeCold/package.json](../../palettes/atmospheric/smokeCold/package.json)                   | pnpm       | P · Activate `smoke-cold`.                  |
| [palettes/atmospheric/smokeWarm/package.json](../../palettes/atmospheric/smokeWarm/package.json)                   | pnpm       | P · Activate `smoke-warm`.                  |
| [palettes/atmospheric/sunriseGold/package.json](../../palettes/atmospheric/sunriseGold/package.json)               | pnpm       | P · Activate `sunrise-gold`.                |
| [palettes/atmospheric/sunsetBinary/package.json](../../palettes/atmospheric/sunsetBinary/package.json)             | pnpm       | P · Activate `sunset-binary`.               |
| [palettes/atmospheric/thermalMap/package.json](../../palettes/atmospheric/thermalMap/package.json)                 | pnpm       | P · Activate `thermal-map`.                 |
| [palettes/atmospheric/thunderstorm/package.json](../../palettes/atmospheric/thunderstorm/package.json)             | pnpm       | P · Activate `thunderstorm`.                |
| [palettes/confetti/default/package.json](../../palettes/confetti/default/package.json)                             | pnpm       | P · Activate `confetti`.                    |
| [palettes/confetti/gold/package.json](../../palettes/confetti/gold/package.json)                                   | pnpm       | P · Activate `confetti-gold`.               |
| [palettes/confetti/monochromeBlue/package.json](../../palettes/confetti/monochromeBlue/package.json)               | pnpm       | P · Activate `confetti-monochrome-blue`.    |
| [palettes/confetti/monochromeGreen/package.json](../../palettes/confetti/monochromeGreen/package.json)             | pnpm       | P · Activate `confetti-monochrome-green`.   |
| [palettes/confetti/monochromePink/package.json](../../palettes/confetti/monochromePink/package.json)               | pnpm       | P · Activate `confetti-monochrome-pink`.    |
| [palettes/confetti/monochromePurple/package.json](../../palettes/confetti/monochromePurple/package.json)           | pnpm       | P · Activate `confetti-monochrome-purple`.  |
| [palettes/confetti/monochromeRed/package.json](../../palettes/confetti/monochromeRed/package.json)                 | pnpm       | P · Activate `confetti-monochrome-red`.     |
| [palettes/confetti/neon/package.json](../../palettes/confetti/neon/package.json)                                   | pnpm       | P · Activate `confetti-neon`.               |
| [palettes/confetti/pastel/package.json](../../palettes/confetti/pastel/package.json)                               | pnpm       | P · Activate `confetti-pastel`.             |
| [palettes/confetti/patriotic/package.json](../../palettes/confetti/patriotic/package.json)                         | pnpm       | P · Activate `confetti-patriotic`.          |
| [palettes/confetti/rainbow/package.json](../../palettes/confetti/rainbow/package.json)                             | pnpm       | P · Activate `confetti-rainbow`.            |
| [palettes/confetti/winter/package.json](../../palettes/confetti/winter/package.json)                               | pnpm       | P · Activate `confetti-winter`.             |
| [palettes/earth/caustics/package.json](../../palettes/earth/caustics/package.json)                                 | pnpm       | P · Activate `caustics`.                    |
| [palettes/earth/desertSand/package.json](../../palettes/earth/desertSand/package.json)                             | pnpm       | P · Activate `desert-sand`.                 |
| [palettes/earth/mudAndDirt/package.json](../../palettes/earth/mudAndDirt/package.json)                             | pnpm       | P · Activate `mud-and-dirt`.                |
| [palettes/earth/oilSlick/package.json](../../palettes/earth/oilSlick/package.json)                                 | pnpm       | P · Activate `oil-slick`.                   |
| [palettes/earth/rockAndGravel/package.json](../../palettes/earth/rockAndGravel/package.json)                       | pnpm       | P · Activate `rock-and-gravel`.             |
| [palettes/earth/rustAndCorrosion/package.json](../../palettes/earth/rustAndCorrosion/package.json)                 | pnpm       | P · Activate `rust-and-corrosion`.          |
| [palettes/earth/skinAndOrganic/package.json](../../palettes/earth/skinAndOrganic/package.json)                     | pnpm       | P · Activate `skin-and-organic`.            |
| [palettes/fantasy/bioluminescence/package.json](../../palettes/fantasy/bioluminescence/package.json)               | pnpm       | P · Activate `bioluminescence`.             |
| [palettes/fantasy/bloodAndGore/package.json](../../palettes/fantasy/bloodAndGore/package.json)                     | pnpm       | P · Activate `blood-and-gore`.              |
| [palettes/fantasy/fairyDust/package.json](../../palettes/fantasy/fairyDust/package.json)                           | pnpm       | P · Activate `fairy-dust`.                  |
| [palettes/fantasy/holyLight/package.json](../../palettes/fantasy/holyLight/package.json)                           | pnpm       | P · Activate `holy-light`.                  |
| [palettes/fantasy/iceMagic/package.json](../../palettes/fantasy/iceMagic/package.json)                             | pnpm       | P · Activate `ice-magic`.                   |
| [palettes/fantasy/iceTriad/package.json](../../palettes/fantasy/iceTriad/package.json)                             | pnpm       | P · Activate `ice-triad`.                   |
| [palettes/fantasy/iris/package.json](../../palettes/fantasy/iris/package.json)                                     | pnpm       | P · Activate `iris`.                        |
| [palettes/fantasy/jellyfishGlow/package.json](../../palettes/fantasy/jellyfishGlow/package.json)                   | pnpm       | P · Activate `jellyfish-glow`.              |
| [palettes/fantasy/mermaid/package.json](../../palettes/fantasy/mermaid/package.json)                               | pnpm       | P · Activate `mermaid`.                     |
| [palettes/fantasy/poisonAndVenom/package.json](../../palettes/fantasy/poisonAndVenom/package.json)                 | pnpm       | P · Activate `poison-and-venom`.            |
| [palettes/fantasy/unicorn/package.json](../../palettes/fantasy/unicorn/package.json)                               | pnpm       | P · Activate `unicorn`.                     |
| [palettes/fire/candlelight/package.json](../../palettes/fire/candlelight/package.json)                             | pnpm       | P · Activate `candlelight`.                 |
| [palettes/fire/default/package.json](../../palettes/fire/default/package.json)                                     | pnpm       | P · Activate `fire`.                        |
| [palettes/fire/embersAndAsh/package.json](../../palettes/fire/embersAndAsh/package.json)                           | pnpm       | P · Activate `embers-and-ash`.              |
| [palettes/fire/fullFireGradient/package.json](../../palettes/fire/fullFireGradient/package.json)                   | pnpm       | P · Activate `full-fire-gradient`.          |
| [palettes/fire/lavaLamp/package.json](../../palettes/fire/lavaLamp/package.json)                                   | pnpm       | P · Activate `lava-lamp`.                   |
| [palettes/fire/metalSparks/package.json](../../palettes/fire/metalSparks/package.json)                             | pnpm       | P · Activate `metal-sparks`.                |
| [palettes/fire/moltenMetal/package.json](../../palettes/fire/moltenMetal/package.json)                             | pnpm       | P · Activate `molten-metal`.                |
| [palettes/fire/seed/package.json](../../palettes/fire/seed/package.json)                                           | pnpm       | P · Activate `fire-seed`.                   |
| [palettes/fireworks/blue/package.json](../../palettes/fireworks/blue/package.json)                                 | pnpm       | P · Activate `fireworks-blue`.              |
| [palettes/fireworks/blueStroke/package.json](../../palettes/fireworks/blueStroke/package.json)                     | pnpm       | P · Activate `fireworks-blue-stroke`.       |
| [palettes/fireworks/copper/package.json](../../palettes/fireworks/copper/package.json)                             | pnpm       | P · Activate `fireworks-copper`.            |
| [palettes/fireworks/copperStroke/package.json](../../palettes/fireworks/copperStroke/package.json)                 | pnpm       | P · Activate `fireworks-copper-stroke`.     |
| [palettes/fireworks/gold/package.json](../../palettes/fireworks/gold/package.json)                                 | pnpm       | P · Activate `fireworks-gold`.              |
| [palettes/fireworks/goldStroke/package.json](../../palettes/fireworks/goldStroke/package.json)                     | pnpm       | P · Activate `fireworks-gold-stroke`.       |
| [palettes/fireworks/green/package.json](../../palettes/fireworks/green/package.json)                               | pnpm       | P · Activate `fireworks-green`.             |
| [palettes/fireworks/greenStroke/package.json](../../palettes/fireworks/greenStroke/package.json)                   | pnpm       | P · Activate `fireworks-green-stroke`.      |
| [palettes/fireworks/ice/package.json](../../palettes/fireworks/ice/package.json)                                   | pnpm       | P · Activate `fireworks-ice`.               |
| [palettes/fireworks/iceStroke/package.json](../../palettes/fireworks/iceStroke/package.json)                       | pnpm       | P · Activate `fireworks-ice-stroke`.        |
| [palettes/fireworks/multicolor/package.json](../../palettes/fireworks/multicolor/package.json)                     | pnpm       | P · Activate `fireworks-multicolor`.        |
| [palettes/fireworks/multicolorStroke/package.json](../../palettes/fireworks/multicolorStroke/package.json)         | pnpm       | P · Activate `fireworks-multicolor-stroke`. |
| [palettes/fireworks/neon/package.json](../../palettes/fireworks/neon/package.json)                                 | pnpm       | P · Activate `fireworks-neon`.              |
| [palettes/fireworks/neonStroke/package.json](../../palettes/fireworks/neonStroke/package.json)                     | pnpm       | P · Activate `fireworks-neon-stroke`.       |
| [palettes/fireworks/pastel/package.json](../../palettes/fireworks/pastel/package.json)                             | pnpm       | P · Activate `fireworks-pastel`.            |
| [palettes/fireworks/pastelStroke/package.json](../../palettes/fireworks/pastelStroke/package.json)                 | pnpm       | P · Activate `fireworks-pastel-stroke`.     |
| [palettes/fireworks/purple/package.json](../../palettes/fireworks/purple/package.json)                             | pnpm       | P · Activate `fireworks-purple`.            |
| [palettes/fireworks/purpleStroke/package.json](../../palettes/fireworks/purpleStroke/package.json)                 | pnpm       | P · Activate `fireworks-purple-stroke`.     |
| [palettes/fireworks/rainbow/package.json](../../palettes/fireworks/rainbow/package.json)                           | pnpm       | P · Activate `fireworks-rainbow`.           |
| [palettes/fireworks/rainbowStroke/package.json](../../palettes/fireworks/rainbowStroke/package.json)               | pnpm       | P · Activate `fireworks-rainbow-stroke`.    |
| [palettes/fireworks/red/package.json](../../palettes/fireworks/red/package.json)                                   | pnpm       | P · Activate `fireworks-red`.               |
| [palettes/fireworks/redStroke/package.json](../../palettes/fireworks/redStroke/package.json)                       | pnpm       | P · Activate `fireworks-red-stroke`.        |
| [palettes/fireworks/silver/package.json](../../palettes/fireworks/silver/package.json)                             | pnpm       | P · Activate `fireworks-silver`.            |
| [palettes/fireworks/silverStroke/package.json](../../palettes/fireworks/silverStroke/package.json)                 | pnpm       | P · Activate `fireworks-silver-stroke`.     |
| [palettes/food/apple-green/package.json](../../palettes/food/apple-green/package.json)                             | pnpm       | P · Activate `apple-green`.                 |
| [palettes/food/apple-red/package.json](../../palettes/food/apple-red/package.json)                                 | pnpm       | P · Activate `apple-red`.                   |
| [palettes/food/apple/package.json](../../palettes/food/apple/package.json)                                         | pnpm       | P · Activate `apple`.                       |
| [palettes/food/avocado/package.json](../../palettes/food/avocado/package.json)                                     | pnpm       | P · Activate `avocado`.                     |
| [palettes/food/bell-peppers/package.json](../../palettes/food/bell-peppers/package.json)                           | pnpm       | P · Activate `bell-peppers`.                |
| [palettes/food/berries/package.json](../../palettes/food/berries/package.json)                                     | pnpm       | P · Activate `berries`.                     |
| [palettes/food/cherry/package.json](../../palettes/food/cherry/package.json)                                       | pnpm       | P · Activate `cherry`.                      |
| [palettes/food/citrus-twist/package.json](../../palettes/food/citrus-twist/package.json)                           | pnpm       | P · Activate `citrus-twist`.                |
| [palettes/food/gingerbread-house/package.json](../../palettes/food/gingerbread-house/package.json)                 | pnpm       | P · Activate `gingerbread-house`.           |
| [palettes/food/grapes/package.json](../../palettes/food/grapes/package.json)                                       | pnpm       | P · Activate `grapes`.                      |
| [palettes/food/macaron/package.json](../../palettes/food/macaron/package.json)                                     | pnpm       | P · Activate `macaron`.                     |
| [palettes/food/melon/package.json](../../palettes/food/melon/package.json)                                         | pnpm       | P · Activate `melon`.                       |
| [palettes/food/pineapple/package.json](../../palettes/food/pineapple/package.json)                                 | pnpm       | P · Activate `pineapple`.                   |
| [palettes/food/pizza/package.json](../../palettes/food/pizza/package.json)                                         | pnpm       | P · Activate `pizza`.                       |
| [palettes/food/sakura/package.json](../../palettes/food/sakura/package.json)                                       | pnpm       | P · Activate `sakura`.                      |
| [palettes/food/salad/package.json](../../palettes/food/salad/package.json)                                         | pnpm       | P · Activate `salad`.                       |
| [palettes/food/spice-rack/package.json](../../palettes/food/spice-rack/package.json)                               | pnpm       | P · Activate `spice-rack`.                  |
| [palettes/food/steak/package.json](../../palettes/food/steak/package.json)                                         | pnpm       | P · Activate `steak`.                       |
| [palettes/food/sushi/package.json](../../palettes/food/sushi/package.json)                                         | pnpm       | P · Activate `sushi`.                       |
| [palettes/food/tropical-fruits/package.json](../../palettes/food/tropical-fruits/package.json)                     | pnpm       | P · Activate `tropical-fruits`.             |
| [palettes/food/watermelon/package.json](../../palettes/food/watermelon/package.json)                               | pnpm       | P · Activate `watermelon`.                  |
| [palettes/gaming/minecraft/package.json](../../palettes/gaming/minecraft/package.json)                             | pnpm       | P · Activate `minecraft`.                   |
| [palettes/gaming/pacman/package.json](../../palettes/gaming/pacman/package.json)                                   | pnpm       | P · Activate `pacman`.                      |
| [palettes/gaming/superMarioBros/package.json](../../palettes/gaming/superMarioBros/package.json)                   | pnpm       | P · Activate `super-mario-bros`.            |
| [palettes/gaming/tetris/package.json](../../palettes/gaming/tetris/package.json)                                   | pnpm       | P · Activate `tetris`.                      |
| [palettes/impact/bulletHit/package.json](../../palettes/impact/bulletHit/package.json)                             | pnpm       | P · Activate `bullet-hit`.                  |
| [palettes/impact/explosionDebris/package.json](../../palettes/impact/explosionDebris/package.json)                 | pnpm       | P · Activate `explosion-debris`.            |
| [palettes/impact/glassBurst/package.json](../../palettes/impact/glassBurst/package.json)                           | pnpm       | P · Activate `glass-burst`.                 |
| [palettes/impact/meteorImpact/package.json](../../palettes/impact/meteorImpact/package.json)                       | pnpm       | P · Activate `meteor-impact`.               |
| [palettes/impact/nuclearGlow/package.json](../../palettes/impact/nuclearGlow/package.json)                         | pnpm       | P · Activate `nuclear-glow`.                |
| [palettes/impact/shockwaveBlast/package.json](../../palettes/impact/shockwaveBlast/package.json)                   | pnpm       | P · Activate `shockwave-blast`.             |
| [palettes/impact/splatterDark/package.json](../../palettes/impact/splatterDark/package.json)                       | pnpm       | P · Activate `splatter-dark`.               |
| [palettes/monochromatic/blues/package.json](../../palettes/monochromatic/blues/package.json)                       | pnpm       | P · Activate `monochrome-blues`.            |
| [palettes/monochromatic/brown/package.json](../../palettes/monochromatic/brown/package.json)                       | pnpm       | P · Activate `monochrome-brown`.            |
| [palettes/monochromatic/cyan/package.json](../../palettes/monochromatic/cyan/package.json)                         | pnpm       | P · Activate `monochrome-cyan`.             |
| [palettes/monochromatic/gold/package.json](../../palettes/monochromatic/gold/package.json)                         | pnpm       | P · Activate `monochrome-gold`.             |
| [palettes/monochromatic/greens/package.json](../../palettes/monochromatic/greens/package.json)                     | pnpm       | P · Activate `monochrome-greens`.           |
| [palettes/monochromatic/noir/package.json](../../palettes/monochromatic/noir/package.json)                         | pnpm       | P · Activate `monochrome-noir`.             |
| [palettes/monochromatic/oranges/package.json](../../palettes/monochromatic/oranges/package.json)                   | pnpm       | P · Activate `monochrome-oranges`.          |
| [palettes/monochromatic/pinks/package.json](../../palettes/monochromatic/pinks/package.json)                       | pnpm       | P · Activate `monochrome-pinks`.            |
| [palettes/monochromatic/purples/package.json](../../palettes/monochromatic/purples/package.json)                   | pnpm       | P · Activate `monochrome-purples`.          |
| [palettes/monochromatic/reds/package.json](../../palettes/monochromatic/reds/package.json)                         | pnpm       | P · Activate `monochrome-reds`.             |
| [palettes/monochromatic/silver/package.json](../../palettes/monochromatic/silver/package.json)                     | pnpm       | P · Activate `monochrome-silver`.           |
| [palettes/monochromatic/teal/package.json](../../palettes/monochromatic/teal/package.json)                         | pnpm       | P · Activate `monochrome-teal`.             |
| [palettes/monochromatic/white/package.json](../../palettes/monochromatic/white/package.json)                       | pnpm       | P · Activate `monochrome-white`.            |
| [palettes/monochromatic/yellows/package.json](../../palettes/monochromatic/yellows/package.json)                   | pnpm       | P · Activate `monochrome-yellows`.          |
| [palettes/nature/autumnLeaves/package.json](../../palettes/nature/autumnLeaves/package.json)                       | pnpm       | P · Activate `autumn-leaves`.               |
| [palettes/nature/cherryBlossom/package.json](../../palettes/nature/cherryBlossom/package.json)                     | pnpm       | P · Activate `cherry-blossom`.              |
| [palettes/nature/dandelionSeeds/package.json](../../palettes/nature/dandelionSeeds/package.json)                   | pnpm       | P · Activate `dandelion-seeds`.             |
| [palettes/nature/earthyNature/package.json](../../palettes/nature/earthyNature/package.json)                       | pnpm       | P · Activate `earthy-nature`.               |
| [palettes/nature/fireflies/package.json](../../palettes/nature/fireflies/package.json)                             | pnpm       | P · Activate `fireflies`.                   |
| [palettes/nature/forestCanopy/package.json](../../palettes/nature/forestCanopy/package.json)                       | pnpm       | P · Activate `forest-canopy`.               |
| [palettes/nature/pollenAndSpores/package.json](../../palettes/nature/pollenAndSpores/package.json)                 | pnpm       | P · Activate `pollen-and-spores`.           |
| [palettes/nature/snowfall/package.json](../../palettes/nature/snowfall/package.json)                               | pnpm       | P · Activate `snowfall`.                    |
| [palettes/nature/springBloom/package.json](../../palettes/nature/springBloom/package.json)                         | pnpm       | P · Activate `spring-bloom`.                |
| [palettes/optics/bokehCold/package.json](../../palettes/optics/bokehCold/package.json)                             | pnpm       | P · Activate `bokeh-cold`.                  |
| [palettes/optics/bokehGold/package.json](../../palettes/optics/bokehGold/package.json)                             | pnpm       | P · Activate `bokeh-gold`.                  |
| [palettes/optics/bokehPastel/package.json](../../palettes/optics/bokehPastel/package.json)                         | pnpm       | P · Activate `bokeh-pastel`.                |
| [palettes/optics/holographicShimmer/package.json](../../palettes/optics/holographicShimmer/package.json)           | pnpm       | P · Activate `holographic-shimmer`.         |
| [palettes/optics/laserScatter/package.json](../../palettes/optics/laserScatter/package.json)                       | pnpm       | P · Activate `laser-scatter`.               |
| [palettes/optics/lensFlareDust/package.json](../../palettes/optics/lensFlareDust/package.json)                     | pnpm       | P · Activate `lens-flare-dust`.             |
| [palettes/optics/prismSpectrum/package.json](../../palettes/optics/prismSpectrum/package.json)                     | pnpm       | P · Activate `prism-spectrum`.              |
| [palettes/pastel/cool/package.json](../../palettes/pastel/cool/package.json)                                       | pnpm       | P · Activate `pastel-cool`.                 |
| [palettes/pastel/dream/package.json](../../palettes/pastel/dream/package.json)                                     | pnpm       | P · Activate `pastel-dream`.                |
| [palettes/pastel/mint/package.json](../../palettes/pastel/mint/package.json)                                       | pnpm       | P · Activate `pastel-mint`.                 |
| [palettes/pastel/sunset/package.json](../../palettes/pastel/sunset/package.json)                                   | pnpm       | P · Activate `pastel-sunset`.               |
| [palettes/pastel/warm/package.json](../../palettes/pastel/warm/package.json)                                       | pnpm       | P · Activate `pastel-warm`.                 |
| [palettes/space/auroraBorealis/package.json](../../palettes/space/auroraBorealis/package.json)                     | pnpm       | P · Activate `aurora-borealis`.             |
| [palettes/space/cosmicRadiation/package.json](../../palettes/space/cosmicRadiation/package.json)                   | pnpm       | P · Activate `cosmic-radiation`.            |
| [palettes/space/darkMatter/package.json](../../palettes/space/darkMatter/package.json)                             | pnpm       | P · Activate `dark-matter`.                 |
| [palettes/space/galaxyDust/package.json](../../palettes/space/galaxyDust/package.json)                             | pnpm       | P · Activate `galaxy-dust`.                 |
| [palettes/space/nebula/package.json](../../palettes/space/nebula/package.json)                                     | pnpm       | P · Activate `nebula`.                      |
| [palettes/space/portal/package.json](../../palettes/space/portal/package.json)                                     | pnpm       | P · Activate `portal`.                      |
| [palettes/space/pulsar/package.json](../../palettes/space/pulsar/package.json)                                     | pnpm       | P · Activate `pulsar`.                      |
| [palettes/space/solarWind/package.json](../../palettes/space/solarWind/package.json)                               | pnpm       | P · Activate `solar-wind`.                  |
| [palettes/space/supernova/package.json](../../palettes/space/supernova/package.json)                               | pnpm       | P · Activate `supernova`.                   |
| [palettes/spectrum/acidPair/package.json](../../palettes/spectrum/acidPair/package.json)                           | pnpm       | P · Activate `acid-pair`.                   |
| [palettes/spectrum/cmySecondaries/package.json](../../palettes/spectrum/cmySecondaries/package.json)               | pnpm       | P · Activate `cmy-secondaries`.             |
| [palettes/spectrum/dualityBlueYellow/package.json](../../palettes/spectrum/dualityBlueYellow/package.json)         | pnpm       | P · Activate `duality-blue-yellow`.         |
| [palettes/spectrum/dualityGreenMagenta/package.json](../../palettes/spectrum/dualityGreenMagenta/package.json)     | pnpm       | P · Activate `duality-green-magenta`.       |
| [palettes/spectrum/dualityRedCyan/package.json](../../palettes/spectrum/dualityRedCyan/package.json)               | pnpm       | P · Activate `duality-red-cyan`.            |
| [palettes/spectrum/fullSpectrum/package.json](../../palettes/spectrum/fullSpectrum/package.json)                   | pnpm       | P · Activate `full-spectrum`.               |
| [palettes/spectrum/okabeItoAccessible/package.json](../../palettes/spectrum/okabeItoAccessible/package.json)       | pnpm       | P · Activate `okabe-ito-accessible`.        |
| [palettes/spectrum/prismScatter/package.json](../../palettes/spectrum/prismScatter/package.json)                   | pnpm       | P · Activate `prism-scatter`.               |
| [palettes/spectrum/rainbow/package.json](../../palettes/spectrum/rainbow/package.json)                             | pnpm       | P · Activate `rainbow`.                     |
| [palettes/spectrum/rgbPrimaries/package.json](../../palettes/spectrum/rgbPrimaries/package.json)                   | pnpm       | P · Activate `rgb-primaries`.               |
| [palettes/tech/crtPhosphor/package.json](../../palettes/tech/crtPhosphor/package.json)                             | pnpm       | P · Activate `crt-phosphor`.                |
| [palettes/tech/glitch/package.json](../../palettes/tech/glitch/package.json)                                       | pnpm       | P · Activate `glitch`.                      |
| [palettes/tech/hologram/package.json](../../palettes/tech/hologram/package.json)                                   | pnpm       | P · Activate `hologram`.                    |
| [palettes/tech/lofiWarm/package.json](../../palettes/tech/lofiWarm/package.json)                                   | pnpm       | P · Activate `lofi-warm`.                   |
| [palettes/tech/matrixRain/package.json](../../palettes/tech/matrixRain/package.json)                               | pnpm       | P · Activate `matrix-rain`.                 |
| [palettes/tech/neonCity/package.json](../../palettes/tech/neonCity/package.json)                                   | pnpm       | P · Activate `neon-city`.                   |
| [palettes/tech/networkNodes/package.json](../../palettes/tech/networkNodes/package.json)                           | pnpm       | P · Activate `network-nodes`.               |
| [palettes/tech/plasmaArc/package.json](../../palettes/tech/plasmaArc/package.json)                                 | pnpm       | P · Activate `plasma-arc`.                  |
| [palettes/tech/vaporwave/package.json](../../palettes/tech/vaporwave/package.json)                                 | pnpm       | P · Activate `vaporwave`.                   |
| [palettes/vibrant/default/package.json](../../palettes/vibrant/default/package.json)                               | pnpm       | P · Activate `vibrant`.                     |
| [palettes/vibrant/electric/package.json](../../palettes/vibrant/electric/package.json)                             | pnpm       | P · Activate `vibrant-electric`.            |
| [palettes/vibrant/neon/package.json](../../palettes/vibrant/neon/package.json)                                     | pnpm       | P · Activate `vibrant-neon`.                |
| [palettes/vibrant/retro/package.json](../../palettes/vibrant/retro/package.json)                                   | pnpm       | P · Activate `vibrant-retro`.               |
| [palettes/vibrant/tropical/package.json](../../palettes/vibrant/tropical/package.json)                             | pnpm       | P · Activate `vibrant-tropical`.            |
| [palettes/water/deepOcean/package.json](../../palettes/water/deepOcean/package.json)                               | pnpm       | P · Activate `deep-ocean`.                  |
| [palettes/water/default/package.json](../../palettes/water/default/package.json)                                   | pnpm       | P · Activate `water`.                       |
| [palettes/water/foamAndBubbles/package.json](../../palettes/water/foamAndBubbles/package.json)                     | pnpm       | P · Activate `foam-and-bubbles`.            |
| [palettes/water/fogCoastal/package.json](../../palettes/water/fogCoastal/package.json)                             | pnpm       | P · Activate `fog-coastal`.                 |
| [palettes/water/inkInWater/package.json](../../palettes/water/inkInWater/package.json)                             | pnpm       | P · Activate `ink-in-water`.                |
| [palettes/water/lagoon/package.json](../../palettes/water/lagoon/package.json)                                     | pnpm       | P · Activate `lagoon`.                      |
| [palettes/water/rain/package.json](../../palettes/water/rain/package.json)                                         | pnpm       | P · Activate `rain`.                        |
| [palettes/water/risingBubbles/package.json](../../palettes/water/risingBubbles/package.json)                       | pnpm       | P · Activate `rising-bubbles`.              |
| [palettes/water/splash/package.json](../../palettes/water/splash/package.json)                                     | pnpm       | P · Activate `water-splash`.                |

## paths (14)

| Manifest                                                                 | Membership | Evidence                            |
| ------------------------------------------------------------------------ | ---------- | ----------------------------------- |
| [paths/branches/package.json](../../paths/branches/package.json)         | pnpm       | R · @tsparticles/path-branches      |
| [paths/brownian/package.json](../../paths/brownian/package.json)         | pnpm       | R · @tsparticles/path-brownian      |
| [paths/curlNoise/package.json](../../paths/curlNoise/package.json)       | pnpm       | R · @tsparticles/path-curl-noise    |
| [paths/curves/package.json](../../paths/curves/package.json)             | pnpm       | R · @tsparticles/path-curves        |
| [paths/fractalNoise/package.json](../../paths/fractalNoise/package.json) | pnpm       | R · @tsparticles/path-fractal-noise |
| [paths/grid/package.json](../../paths/grid/package.json)                 | pnpm       | R · @tsparticles/path-grid          |
| [paths/levy/package.json](../../paths/levy/package.json)                 | pnpm       | R · @tsparticles/path-levy          |
| [paths/perlinNoise/package.json](../../paths/perlinNoise/package.json)   | pnpm       | R · @tsparticles/path-perlin-noise  |
| [paths/polygon/package.json](../../paths/polygon/package.json)           | pnpm       | R · @tsparticles/path-polygon       |
| [paths/random/package.json](../../paths/random/package.json)             | pnpm       | R · @tsparticles/path-random        |
| [paths/simplexNoise/package.json](../../paths/simplexNoise/package.json) | pnpm       | R · @tsparticles/path-simplex-noise |
| [paths/spiral/package.json](../../paths/spiral/package.json)             | pnpm       | R · @tsparticles/path-spiral        |
| [paths/svg/package.json](../../paths/svg/package.json)                   | pnpm       | R · @tsparticles/path-svg           |
| [paths/zigzag/package.json](../../paths/zigzag/package.json)             | pnpm       | R · @tsparticles/path-zig-zag       |

## plugins (49)

| Manifest                                                                                         | Membership | Evidence                                       |
| ------------------------------------------------------------------------------------------------ | ---------- | ---------------------------------------------- |
| [plugins/absorbers/package.json](../../plugins/absorbers/package.json)                           | pnpm       | R · @tsparticles/plugin-absorbers              |
| [plugins/backgroundMask/package.json](../../plugins/backgroundMask/package.json)                 | pnpm       | R · @tsparticles/plugin-background-mask        |
| [plugins/blend/package.json](../../plugins/blend/package.json)                                   | pnpm       | R · @tsparticles/plugin-blend                  |
| [plugins/canvasMask/package.json](../../plugins/canvasMask/package.json)                         | pnpm       | R · @tsparticles/plugin-canvas-mask            |
| [plugins/colors/hex/package.json](../../plugins/colors/hex/package.json)                         | pnpm       | R · @tsparticles/plugin-hex-color              |
| [plugins/colors/hsl/package.json](../../plugins/colors/hsl/package.json)                         | pnpm       | R · @tsparticles/plugin-hsl-color              |
| [plugins/colors/hsv/package.json](../../plugins/colors/hsv/package.json)                         | pnpm       | R · @tsparticles/plugin-hsv-color              |
| [plugins/colors/hwb/package.json](../../plugins/colors/hwb/package.json)                         | pnpm       | R · @tsparticles/plugin-hwb-color              |
| [plugins/colors/lab/package.json](../../plugins/colors/lab/package.json)                         | pnpm       | R · @tsparticles/plugin-lab-color              |
| [plugins/colors/lch/package.json](../../plugins/colors/lch/package.json)                         | pnpm       | R · @tsparticles/plugin-lch-color              |
| [plugins/colors/named/package.json](../../plugins/colors/named/package.json)                     | pnpm       | R · @tsparticles/plugin-named-color            |
| [plugins/colors/oklab/package.json](../../plugins/colors/oklab/package.json)                     | pnpm       | R · @tsparticles/plugin-oklab-color            |
| [plugins/colors/oklch/package.json](../../plugins/colors/oklch/package.json)                     | pnpm       | R · @tsparticles/plugin-oklch-color            |
| [plugins/colors/rgb/package.json](../../plugins/colors/rgb/package.json)                         | pnpm       | R · @tsparticles/plugin-rgb-color              |
| [plugins/easings/back/package.json](../../plugins/easings/back/package.json)                     | pnpm       | R · @tsparticles/plugin-easing-back            |
| [plugins/easings/bounce/package.json](../../plugins/easings/bounce/package.json)                 | pnpm       | R · @tsparticles/plugin-easing-bounce          |
| [plugins/easings/circ/package.json](../../plugins/easings/circ/package.json)                     | pnpm       | R · @tsparticles/plugin-easing-circ            |
| [plugins/easings/cubic/package.json](../../plugins/easings/cubic/package.json)                   | pnpm       | R · @tsparticles/plugin-easing-cubic           |
| [plugins/easings/elastic/package.json](../../plugins/easings/elastic/package.json)               | pnpm       | R · @tsparticles/plugin-easing-elastic         |
| [plugins/easings/expo/package.json](../../plugins/easings/expo/package.json)                     | pnpm       | R · @tsparticles/plugin-easing-expo            |
| [plugins/easings/gaussian/package.json](../../plugins/easings/gaussian/package.json)             | pnpm       | R · @tsparticles/plugin-easing-gaussian        |
| [plugins/easings/linear/package.json](../../plugins/easings/linear/package.json)                 | pnpm       | R · @tsparticles/plugin-easing-linear          |
| [plugins/easings/quad/package.json](../../plugins/easings/quad/package.json)                     | pnpm       | R · @tsparticles/plugin-easing-quad            |
| [plugins/easings/quart/package.json](../../plugins/easings/quart/package.json)                   | pnpm       | R · @tsparticles/plugin-easing-quart           |
| [plugins/easings/quint/package.json](../../plugins/easings/quint/package.json)                   | pnpm       | R · @tsparticles/plugin-easing-quint           |
| [plugins/easings/sigmoid/package.json](../../plugins/easings/sigmoid/package.json)               | pnpm       | R · @tsparticles/plugin-easing-sigmoid         |
| [plugins/easings/sine/package.json](../../plugins/easings/sine/package.json)                     | pnpm       | R · @tsparticles/plugin-easing-sine            |
| [plugins/easings/smoothstep/package.json](../../plugins/easings/smoothstep/package.json)         | pnpm       | R · @tsparticles/plugin-easing-smoothstep      |
| [plugins/emitters/package.json](../../plugins/emitters/package.json)                             | pnpm       | R · @tsparticles/plugin-emitters               |
| [plugins/emittersShapes/canvas/package.json](../../plugins/emittersShapes/canvas/package.json)   | pnpm       | R · @tsparticles/plugin-emitters-shape-canvas  |
| [plugins/emittersShapes/circle/package.json](../../plugins/emittersShapes/circle/package.json)   | pnpm       | R · @tsparticles/plugin-emitters-shape-circle  |
| [plugins/emittersShapes/path/package.json](../../plugins/emittersShapes/path/package.json)       | pnpm       | R · @tsparticles/plugin-emitters-shape-path    |
| [plugins/emittersShapes/polygon/package.json](../../plugins/emittersShapes/polygon/package.json) | pnpm       | R · @tsparticles/plugin-emitters-shape-polygon |
| [plugins/emittersShapes/square/package.json](../../plugins/emittersShapes/square/package.json)   | pnpm       | R · @tsparticles/plugin-emitters-shape-square  |
| [plugins/exports/image/package.json](../../plugins/exports/image/package.json)                   | pnpm       | R · @tsparticles/plugin-export-image           |
| [plugins/exports/json/package.json](../../plugins/exports/json/package.json)                     | pnpm       | R · @tsparticles/plugin-export-json            |
| [plugins/exports/video/package.json](../../plugins/exports/video/package.json)                   | pnpm       | R · @tsparticles/plugin-export-video           |
| [plugins/infection/package.json](../../plugins/infection/package.json)                           | pnpm       | R · @tsparticles/plugin-infection              |
| [plugins/interactivity/package.json](../../plugins/interactivity/package.json)                   | pnpm       | R · @tsparticles/plugin-interactivity          |
| [plugins/manualParticles/package.json](../../plugins/manualParticles/package.json)               | pnpm       | R · @tsparticles/plugin-manual-particles       |
| [plugins/motion/package.json](../../plugins/motion/package.json)                                 | pnpm       | R · @tsparticles/plugin-motion                 |
| [plugins/move/package.json](../../plugins/move/package.json)                                     | pnpm       | R · @tsparticles/plugin-move                   |
| [plugins/poisson/package.json](../../plugins/poisson/package.json)                               | pnpm       | R · @tsparticles/plugin-poisson-disc           |
| [plugins/polygonMask/package.json](../../plugins/polygonMask/package.json)                       | pnpm       | R · @tsparticles/plugin-polygon-mask           |
| [plugins/responsive/package.json](../../plugins/responsive/package.json)                         | pnpm       | R · @tsparticles/plugin-responsive             |
| [plugins/sounds/package.json](../../plugins/sounds/package.json)                                 | pnpm       | R · @tsparticles/plugin-sounds                 |
| [plugins/themes/package.json](../../plugins/themes/package.json)                                 | pnpm       | R · @tsparticles/plugin-themes                 |
| [plugins/trail/package.json](../../plugins/trail/package.json)                                   | pnpm       | R · @tsparticles/plugin-trail                  |
| [plugins/zoom/package.json](../../plugins/zoom/package.json)                                     | pnpm       | R · @tsparticles/plugin-zoom                   |

## presets (22)

| Manifest                                                                                 | Membership | Evidence                                    |
| ---------------------------------------------------------------------------------------- | ---------- | ------------------------------------------- |
| [presets/ambient/package.json](../../presets/ambient/package.json)                       | pnpm       | R · @tsparticles/preset-ambient             |
| [presets/bigCircles/package.json](../../presets/bigCircles/package.json)                 | pnpm       | R · @tsparticles/preset-big-circles         |
| [presets/bubbles/package.json](../../presets/bubbles/package.json)                       | pnpm       | R · @tsparticles/preset-bubbles             |
| [presets/confetti/package.json](../../presets/confetti/package.json)                     | pnpm       | R · @tsparticles/preset-confetti            |
| [presets/confettiCannon/package.json](../../presets/confettiCannon/package.json)         | pnpm       | R · @tsparticles/preset-confetti-cannon     |
| [presets/confettiExplosions/package.json](../../presets/confettiExplosions/package.json) | pnpm       | R · @tsparticles/preset-confetti-explosions |
| [presets/confettiFalling/package.json](../../presets/confettiFalling/package.json)       | pnpm       | R · @tsparticles/preset-confetti-falling    |
| [presets/confettiParade/package.json](../../presets/confettiParade/package.json)         | pnpm       | R · @tsparticles/preset-confetti-parade     |
| [presets/fire/package.json](../../presets/fire/package.json)                             | pnpm       | R · @tsparticles/preset-fire                |
| [presets/firefly/package.json](../../presets/firefly/package.json)                       | pnpm       | R · @tsparticles/preset-firefly             |
| [presets/fireworks/package.json](../../presets/fireworks/package.json)                   | pnpm       | R · @tsparticles/preset-fireworks           |
| [presets/fountain/package.json](../../presets/fountain/package.json)                     | pnpm       | R · @tsparticles/preset-fountain            |
| [presets/hyperspace/package.json](../../presets/hyperspace/package.json)                 | pnpm       | R · @tsparticles/preset-hyperspace          |
| [presets/links/package.json](../../presets/links/package.json)                           | pnpm       | R · @tsparticles/preset-links               |
| [presets/matrix/package.json](../../presets/matrix/package.json)                         | pnpm       | R · @tsparticles/preset-matrix              |
| [presets/meteors/package.json](../../presets/meteors/package.json)                       | pnpm       | R · @tsparticles/preset-meteors             |
| [presets/party/package.json](../../presets/party/package.json)                           | pnpm       | R · @tsparticles/preset-party               |
| [presets/seaAnemone/package.json](../../presets/seaAnemone/package.json)                 | pnpm       | R · @tsparticles/preset-sea-anemone         |
| [presets/snow/package.json](../../presets/snow/package.json)                             | pnpm       | R · @tsparticles/preset-snow                |
| [presets/squares/package.json](../../presets/squares/package.json)                       | pnpm       | R · @tsparticles/preset-squares             |
| [presets/stars/package.json](../../presets/stars/package.json)                           | pnpm       | R · @tsparticles/preset-stars               |
| [presets/triangles/package.json](../../presets/triangles/package.json)                   | pnpm       | R · @tsparticles/preset-triangles           |

## root (1)

| Manifest                           | Membership | Evidence                                       |
| ---------------------------------- | ---------- | ---------------------------------------------- |
| [package.json](../../package.json) | pnpm       | A · Release evidence for the entire workspace. |

## shapes (21)

| Manifest                                                                         | Membership | Evidence                               |
| -------------------------------------------------------------------------------- | ---------- | -------------------------------------- |
| [shapes/arrow/package.json](../../shapes/arrow/package.json)                     | pnpm       | R · @tsparticles/shape-arrow           |
| [shapes/cards/package.json](../../shapes/cards/package.json)                     | pnpm       | R · @tsparticles/shape-cards           |
| [shapes/circle/package.json](../../shapes/circle/package.json)                   | pnpm       | R · @tsparticles/shape-circle          |
| [shapes/cog/package.json](../../shapes/cog/package.json)                         | pnpm       | R · @tsparticles/shape-cog             |
| [shapes/emoji/package.json](../../shapes/emoji/package.json)                     | pnpm       | R · @tsparticles/shape-emoji           |
| [shapes/gif/package.json](../../shapes/gif/package.json)                         | pnpm       | R · @tsparticles/shape-gif             |
| [shapes/heart/package.json](../../shapes/heart/package.json)                     | pnpm       | R · @tsparticles/shape-heart           |
| [shapes/image/package.json](../../shapes/image/package.json)                     | pnpm       | R · @tsparticles/shape-image           |
| [shapes/infinity/package.json](../../shapes/infinity/package.json)               | pnpm       | R · @tsparticles/shape-infinity        |
| [shapes/line/package.json](../../shapes/line/package.json)                       | pnpm       | R · @tsparticles/shape-line            |
| [shapes/matrix/package.json](../../shapes/matrix/package.json)                   | pnpm       | R · @tsparticles/shape-matrix          |
| [shapes/path/package.json](../../shapes/path/package.json)                       | pnpm       | R · @tsparticles/shape-path            |
| [shapes/polygon/package.json](../../shapes/polygon/package.json)                 | pnpm       | R · @tsparticles/shape-polygon         |
| [shapes/ribbon/package.json](../../shapes/ribbon/package.json)                   | pnpm       | R · @tsparticles/shape-ribbon          |
| [shapes/rounded-polygon/package.json](../../shapes/rounded-polygon/package.json) | pnpm       | R · @tsparticles/shape-rounded-polygon |
| [shapes/rounded-rect/package.json](../../shapes/rounded-rect/package.json)       | pnpm       | R · @tsparticles/shape-rounded-rect    |
| [shapes/spiral/package.json](../../shapes/spiral/package.json)                   | pnpm       | R · @tsparticles/shape-spiral          |
| [shapes/square/package.json](../../shapes/square/package.json)                   | pnpm       | R · @tsparticles/shape-square          |
| [shapes/squircle/package.json](../../shapes/squircle/package.json)               | pnpm       | R · @tsparticles/shape-squircle        |
| [shapes/star/package.json](../../shapes/star/package.json)                       | pnpm       | R · @tsparticles/shape-star            |
| [shapes/text/package.json](../../shapes/text/package.json)                       | pnpm       | R · @tsparticles/shape-text            |

## templates (172)

| Manifest                                                                                                                         | Membership | Evidence                                                |
| -------------------------------------------------------------------------------------------------------------------------------- | ---------- | ------------------------------------------------------- |
| [templates/404/package.json](../../templates/404/package.json)                                                                   | pnpm       | T · Generate all nested variants listed below.          |
| [templates/404/template/vanilla/package.json](../../templates/404/template/vanilla/package.json)                                 | nested     | T · Generate and verify this exact application variant. |
| [templates/confetti/package.json](../../templates/confetti/package.json)                                                         | pnpm       | T · Generate all nested variants listed below.          |
| [templates/confetti/template/angular-confetti/package.json](../../templates/confetti/template/angular-confetti/package.json)     | nested     | T · Generate and verify this exact application variant. |
| [templates/confetti/template/angular-fireworks/package.json](../../templates/confetti/template/angular-fireworks/package.json)   | nested     | T · Generate and verify this exact application variant. |
| [templates/confetti/template/angular/package.json](../../templates/confetti/template/angular/package.json)                       | nested     | T · Generate and verify this exact application variant. |
| [templates/confetti/template/astro/package.json](../../templates/confetti/template/astro/package.json)                           | nested     | T · Generate and verify this exact application variant. |
| [templates/confetti/template/ember/package.json](../../templates/confetti/template/ember/package.json)                           | nested     | T · Generate and verify this exact application variant. |
| [templates/confetti/template/inferno/package.json](../../templates/confetti/template/inferno/package.json)                       | nested     | T · Generate and verify this exact application variant. |
| [templates/confetti/template/jquery/package.json](../../templates/confetti/template/jquery/package.json)                         | nested     | T · Generate and verify this exact application variant. |
| [templates/confetti/template/lit/package.json](../../templates/confetti/template/lit/package.json)                               | nested     | T · Generate and verify this exact application variant. |
| [templates/confetti/template/nextjs/package.json](../../templates/confetti/template/nextjs/package.json)                         | nested     | T · Generate and verify this exact application variant. |
| [templates/confetti/template/nuxt4/package.json](../../templates/confetti/template/nuxt4/package.json)                           | nested     | T · Generate and verify this exact application variant. |
| [templates/confetti/template/preact/package.json](../../templates/confetti/template/preact/package.json)                         | nested     | T · Generate and verify this exact application variant. |
| [templates/confetti/template/qwik/package.json](../../templates/confetti/template/qwik/package.json)                             | nested     | T · Generate and verify this exact application variant. |
| [templates/confetti/template/react/package.json](../../templates/confetti/template/react/package.json)                           | nested     | T · Generate and verify this exact application variant. |
| [templates/confetti/template/riot/package.json](../../templates/confetti/template/riot/package.json)                             | nested     | T · Generate and verify this exact application variant. |
| [templates/confetti/template/solid/package.json](../../templates/confetti/template/solid/package.json)                           | nested     | T · Generate and verify this exact application variant. |
| [templates/confetti/template/stencil/package.json](../../templates/confetti/template/stencil/package.json)                       | nested     | T · Generate and verify this exact application variant. |
| [templates/confetti/template/svelte/package.json](../../templates/confetti/template/svelte/package.json)                         | nested     | T · Generate and verify this exact application variant. |
| [templates/confetti/template/vanilla/package.json](../../templates/confetti/template/vanilla/package.json)                       | nested     | T · Generate and verify this exact application variant. |
| [templates/confetti/template/vue3/package.json](../../templates/confetti/template/vue3/package.json)                             | nested     | T · Generate and verify this exact application variant. |
| [templates/confetti/template/webcomponents/package.json](../../templates/confetti/template/webcomponents/package.json)           | nested     | T · Generate and verify this exact application variant. |
| [templates/landing/package.json](../../templates/landing/package.json)                                                           | pnpm       | T · Generate all nested variants listed below.          |
| [templates/landing/template/angular-confetti/package.json](../../templates/landing/template/angular-confetti/package.json)       | nested     | T · Generate and verify this exact application variant. |
| [templates/landing/template/angular-fireworks/package.json](../../templates/landing/template/angular-fireworks/package.json)     | nested     | T · Generate and verify this exact application variant. |
| [templates/landing/template/angular/package.json](../../templates/landing/template/angular/package.json)                         | nested     | T · Generate and verify this exact application variant. |
| [templates/landing/template/astro/package.json](../../templates/landing/template/astro/package.json)                             | nested     | T · Generate and verify this exact application variant. |
| [templates/landing/template/ember/package.json](../../templates/landing/template/ember/package.json)                             | nested     | T · Generate and verify this exact application variant. |
| [templates/landing/template/inferno/package.json](../../templates/landing/template/inferno/package.json)                         | nested     | T · Generate and verify this exact application variant. |
| [templates/landing/template/jquery/package.json](../../templates/landing/template/jquery/package.json)                           | nested     | T · Generate and verify this exact application variant. |
| [templates/landing/template/lit/package.json](../../templates/landing/template/lit/package.json)                                 | nested     | T · Generate and verify this exact application variant. |
| [templates/landing/template/nextjs/package.json](../../templates/landing/template/nextjs/package.json)                           | nested     | T · Generate and verify this exact application variant. |
| [templates/landing/template/nuxt4/package.json](../../templates/landing/template/nuxt4/package.json)                             | nested     | T · Generate and verify this exact application variant. |
| [templates/landing/template/preact/package.json](../../templates/landing/template/preact/package.json)                           | nested     | T · Generate and verify this exact application variant. |
| [templates/landing/template/qwik/package.json](../../templates/landing/template/qwik/package.json)                               | nested     | T · Generate and verify this exact application variant. |
| [templates/landing/template/react/package.json](../../templates/landing/template/react/package.json)                             | nested     | T · Generate and verify this exact application variant. |
| [templates/landing/template/riot/package.json](../../templates/landing/template/riot/package.json)                               | nested     | T · Generate and verify this exact application variant. |
| [templates/landing/template/solid/package.json](../../templates/landing/template/solid/package.json)                             | nested     | T · Generate and verify this exact application variant. |
| [templates/landing/template/stencil/package.json](../../templates/landing/template/stencil/package.json)                         | nested     | T · Generate and verify this exact application variant. |
| [templates/landing/template/svelte/package.json](../../templates/landing/template/svelte/package.json)                           | nested     | T · Generate and verify this exact application variant. |
| [templates/landing/template/vanilla/package.json](../../templates/landing/template/vanilla/package.json)                         | nested     | T · Generate and verify this exact application variant. |
| [templates/landing/template/vue3/package.json](../../templates/landing/template/vue3/package.json)                               | nested     | T · Generate and verify this exact application variant. |
| [templates/landing/template/webcomponents/package.json](../../templates/landing/template/webcomponents/package.json)             | nested     | T · Generate and verify this exact application variant. |
| [templates/login/package.json](../../templates/login/package.json)                                                               | pnpm       | T · Generate all nested variants listed below.          |
| [templates/login/template/angular-confetti/package.json](../../templates/login/template/angular-confetti/package.json)           | nested     | T · Generate and verify this exact application variant. |
| [templates/login/template/angular-fireworks/package.json](../../templates/login/template/angular-fireworks/package.json)         | nested     | T · Generate and verify this exact application variant. |
| [templates/login/template/angular/package.json](../../templates/login/template/angular/package.json)                             | nested     | T · Generate and verify this exact application variant. |
| [templates/login/template/astro/package.json](../../templates/login/template/astro/package.json)                                 | nested     | T · Generate and verify this exact application variant. |
| [templates/login/template/ember/package.json](../../templates/login/template/ember/package.json)                                 | nested     | T · Generate and verify this exact application variant. |
| [templates/login/template/inferno/package.json](../../templates/login/template/inferno/package.json)                             | nested     | T · Generate and verify this exact application variant. |
| [templates/login/template/jquery/package.json](../../templates/login/template/jquery/package.json)                               | nested     | T · Generate and verify this exact application variant. |
| [templates/login/template/lit/package.json](../../templates/login/template/lit/package.json)                                     | nested     | T · Generate and verify this exact application variant. |
| [templates/login/template/nextjs/package.json](../../templates/login/template/nextjs/package.json)                               | nested     | T · Generate and verify this exact application variant. |
| [templates/login/template/nuxt4/package.json](../../templates/login/template/nuxt4/package.json)                                 | nested     | T · Generate and verify this exact application variant. |
| [templates/login/template/preact/package.json](../../templates/login/template/preact/package.json)                               | nested     | T · Generate and verify this exact application variant. |
| [templates/login/template/qwik/package.json](../../templates/login/template/qwik/package.json)                                   | nested     | T · Generate and verify this exact application variant. |
| [templates/login/template/react/package.json](../../templates/login/template/react/package.json)                                 | nested     | T · Generate and verify this exact application variant. |
| [templates/login/template/riot/package.json](../../templates/login/template/riot/package.json)                                   | nested     | T · Generate and verify this exact application variant. |
| [templates/login/template/solid/package.json](../../templates/login/template/solid/package.json)                                 | nested     | T · Generate and verify this exact application variant. |
| [templates/login/template/stencil/package.json](../../templates/login/template/stencil/package.json)                             | nested     | T · Generate and verify this exact application variant. |
| [templates/login/template/svelte/package.json](../../templates/login/template/svelte/package.json)                               | nested     | T · Generate and verify this exact application variant. |
| [templates/login/template/vanilla/package.json](../../templates/login/template/vanilla/package.json)                             | nested     | T · Generate and verify this exact application variant. |
| [templates/login/template/vue3/package.json](../../templates/login/template/vue3/package.json)                                   | nested     | T · Generate and verify this exact application variant. |
| [templates/login/template/webcomponents/package.json](../../templates/login/template/webcomponents/package.json)                 | nested     | T · Generate and verify this exact application variant. |
| [templates/particles/package.json](../../templates/particles/package.json)                                                       | pnpm       | T · Generate all nested variants listed below.          |
| [templates/particles/template/angular-confetti/package.json](../../templates/particles/template/angular-confetti/package.json)   | nested     | T · Generate and verify this exact application variant. |
| [templates/particles/template/angular-fireworks/package.json](../../templates/particles/template/angular-fireworks/package.json) | nested     | T · Generate and verify this exact application variant. |
| [templates/particles/template/angular/package.json](../../templates/particles/template/angular/package.json)                     | nested     | T · Generate and verify this exact application variant. |
| [templates/particles/template/astro/package.json](../../templates/particles/template/astro/package.json)                         | nested     | T · Generate and verify this exact application variant. |
| [templates/particles/template/ember/package.json](../../templates/particles/template/ember/package.json)                         | nested     | T · Generate and verify this exact application variant. |
| [templates/particles/template/inferno/package.json](../../templates/particles/template/inferno/package.json)                     | nested     | T · Generate and verify this exact application variant. |
| [templates/particles/template/jquery/package.json](../../templates/particles/template/jquery/package.json)                       | nested     | T · Generate and verify this exact application variant. |
| [templates/particles/template/lit/package.json](../../templates/particles/template/lit/package.json)                             | nested     | T · Generate and verify this exact application variant. |
| [templates/particles/template/nextjs/package.json](../../templates/particles/template/nextjs/package.json)                       | nested     | T · Generate and verify this exact application variant. |
| [templates/particles/template/nuxt4/package.json](../../templates/particles/template/nuxt4/package.json)                         | nested     | T · Generate and verify this exact application variant. |
| [templates/particles/template/preact/package.json](../../templates/particles/template/preact/package.json)                       | nested     | T · Generate and verify this exact application variant. |
| [templates/particles/template/qwik/package.json](../../templates/particles/template/qwik/package.json)                           | nested     | T · Generate and verify this exact application variant. |
| [templates/particles/template/react/package.json](../../templates/particles/template/react/package.json)                         | nested     | T · Generate and verify this exact application variant. |
| [templates/particles/template/riot/package.json](../../templates/particles/template/riot/package.json)                           | nested     | T · Generate and verify this exact application variant. |
| [templates/particles/template/solid/package.json](../../templates/particles/template/solid/package.json)                         | nested     | T · Generate and verify this exact application variant. |
| [templates/particles/template/stencil/package.json](../../templates/particles/template/stencil/package.json)                     | nested     | T · Generate and verify this exact application variant. |
| [templates/particles/template/svelte/package.json](../../templates/particles/template/svelte/package.json)                       | nested     | T · Generate and verify this exact application variant. |
| [templates/particles/template/vanilla/package.json](../../templates/particles/template/vanilla/package.json)                     | nested     | T · Generate and verify this exact application variant. |
| [templates/particles/template/vue3/package.json](../../templates/particles/template/vue3/package.json)                           | nested     | T · Generate and verify this exact application variant. |
| [templates/particles/template/webcomponents/package.json](../../templates/particles/template/webcomponents/package.json)         | nested     | T · Generate and verify this exact application variant. |
| [templates/portfolio/package.json](../../templates/portfolio/package.json)                                                       | pnpm       | T · Generate all nested variants listed below.          |
| [templates/portfolio/template/angular-confetti/package.json](../../templates/portfolio/template/angular-confetti/package.json)   | nested     | T · Generate and verify this exact application variant. |
| [templates/portfolio/template/angular-fireworks/package.json](../../templates/portfolio/template/angular-fireworks/package.json) | nested     | T · Generate and verify this exact application variant. |
| [templates/portfolio/template/angular/package.json](../../templates/portfolio/template/angular/package.json)                     | nested     | T · Generate and verify this exact application variant. |
| [templates/portfolio/template/astro/package.json](../../templates/portfolio/template/astro/package.json)                         | nested     | T · Generate and verify this exact application variant. |
| [templates/portfolio/template/ember/package.json](../../templates/portfolio/template/ember/package.json)                         | nested     | T · Generate and verify this exact application variant. |
| [templates/portfolio/template/inferno/package.json](../../templates/portfolio/template/inferno/package.json)                     | nested     | T · Generate and verify this exact application variant. |
| [templates/portfolio/template/jquery/package.json](../../templates/portfolio/template/jquery/package.json)                       | nested     | T · Generate and verify this exact application variant. |
| [templates/portfolio/template/lit/package.json](../../templates/portfolio/template/lit/package.json)                             | nested     | T · Generate and verify this exact application variant. |
| [templates/portfolio/template/nextjs/package.json](../../templates/portfolio/template/nextjs/package.json)                       | nested     | T · Generate and verify this exact application variant. |
| [templates/portfolio/template/nuxt4/package.json](../../templates/portfolio/template/nuxt4/package.json)                         | nested     | T · Generate and verify this exact application variant. |
| [templates/portfolio/template/preact/package.json](../../templates/portfolio/template/preact/package.json)                       | nested     | T · Generate and verify this exact application variant. |
| [templates/portfolio/template/qwik/package.json](../../templates/portfolio/template/qwik/package.json)                           | nested     | T · Generate and verify this exact application variant. |
| [templates/portfolio/template/react/package.json](../../templates/portfolio/template/react/package.json)                         | nested     | T · Generate and verify this exact application variant. |
| [templates/portfolio/template/riot/package.json](../../templates/portfolio/template/riot/package.json)                           | nested     | T · Generate and verify this exact application variant. |
| [templates/portfolio/template/solid/package.json](../../templates/portfolio/template/solid/package.json)                         | nested     | T · Generate and verify this exact application variant. |
| [templates/portfolio/template/stencil/package.json](../../templates/portfolio/template/stencil/package.json)                     | nested     | T · Generate and verify this exact application variant. |
| [templates/portfolio/template/svelte/package.json](../../templates/portfolio/template/svelte/package.json)                       | nested     | T · Generate and verify this exact application variant. |
| [templates/portfolio/template/vanilla/package.json](../../templates/portfolio/template/vanilla/package.json)                     | nested     | T · Generate and verify this exact application variant. |
| [templates/portfolio/template/vue3/package.json](../../templates/portfolio/template/vue3/package.json)                           | nested     | T · Generate and verify this exact application variant. |
| [templates/portfolio/template/webcomponents/package.json](../../templates/portfolio/template/webcomponents/package.json)         | nested     | T · Generate and verify this exact application variant. |
| [templates/react-ts/package.json](../../templates/react-ts/package.json)                                                         | pnpm       | T · Generate all nested variants listed below.          |
| [templates/react/package.json](../../templates/react/package.json)                                                               | pnpm       | T · Generate all nested variants listed below.          |
| [templates/ribbons/package.json](../../templates/ribbons/package.json)                                                           | pnpm       | T · Generate all nested variants listed below.          |
| [templates/ribbons/template/angular-confetti/package.json](../../templates/ribbons/template/angular-confetti/package.json)       | nested     | T · Generate and verify this exact application variant. |
| [templates/ribbons/template/angular-fireworks/package.json](../../templates/ribbons/template/angular-fireworks/package.json)     | nested     | T · Generate and verify this exact application variant. |
| [templates/ribbons/template/angular/package.json](../../templates/ribbons/template/angular/package.json)                         | nested     | T · Generate and verify this exact application variant. |
| [templates/ribbons/template/astro/package.json](../../templates/ribbons/template/astro/package.json)                             | nested     | T · Generate and verify this exact application variant. |
| [templates/ribbons/template/ember/package.json](../../templates/ribbons/template/ember/package.json)                             | nested     | T · Generate and verify this exact application variant. |
| [templates/ribbons/template/inferno/package.json](../../templates/ribbons/template/inferno/package.json)                         | nested     | T · Generate and verify this exact application variant. |
| [templates/ribbons/template/jquery/package.json](../../templates/ribbons/template/jquery/package.json)                           | nested     | T · Generate and verify this exact application variant. |
| [templates/ribbons/template/lit/package.json](../../templates/ribbons/template/lit/package.json)                                 | nested     | T · Generate and verify this exact application variant. |
| [templates/ribbons/template/nextjs/package.json](../../templates/ribbons/template/nextjs/package.json)                           | nested     | T · Generate and verify this exact application variant. |
| [templates/ribbons/template/nuxt4/package.json](../../templates/ribbons/template/nuxt4/package.json)                             | nested     | T · Generate and verify this exact application variant. |
| [templates/ribbons/template/preact/package.json](../../templates/ribbons/template/preact/package.json)                           | nested     | T · Generate and verify this exact application variant. |
| [templates/ribbons/template/qwik/package.json](../../templates/ribbons/template/qwik/package.json)                               | nested     | T · Generate and verify this exact application variant. |
| [templates/ribbons/template/react/package.json](../../templates/ribbons/template/react/package.json)                             | nested     | T · Generate and verify this exact application variant. |
| [templates/ribbons/template/riot/package.json](../../templates/ribbons/template/riot/package.json)                               | nested     | T · Generate and verify this exact application variant. |
| [templates/ribbons/template/solid/package.json](../../templates/ribbons/template/solid/package.json)                             | nested     | T · Generate and verify this exact application variant. |
| [templates/ribbons/template/stencil/package.json](../../templates/ribbons/template/stencil/package.json)                         | nested     | T · Generate and verify this exact application variant. |
| [templates/ribbons/template/svelte/package.json](../../templates/ribbons/template/svelte/package.json)                           | nested     | T · Generate and verify this exact application variant. |
| [templates/ribbons/template/vanilla/package.json](../../templates/ribbons/template/vanilla/package.json)                         | nested     | T · Generate and verify this exact application variant. |
| [templates/ribbons/template/vue3/package.json](../../templates/ribbons/template/vue3/package.json)                               | nested     | T · Generate and verify this exact application variant. |
| [templates/ribbons/template/webcomponents/package.json](../../templates/ribbons/template/webcomponents/package.json)             | nested     | T · Generate and verify this exact application variant. |
| [templates/scaffold/package.json](../../templates/scaffold/package.json)                                                         | pnpm       | T · Generate all nested variants listed below.          |
| [templates/scaffold/template/angular-confetti/package.json](../../templates/scaffold/template/angular-confetti/package.json)     | nested     | T · Generate and verify this exact application variant. |
| [templates/scaffold/template/angular-fireworks/package.json](../../templates/scaffold/template/angular-fireworks/package.json)   | nested     | T · Generate and verify this exact application variant. |
| [templates/scaffold/template/angular/package.json](../../templates/scaffold/template/angular/package.json)                       | nested     | T · Generate and verify this exact application variant. |
| [templates/scaffold/template/astro/package.json](../../templates/scaffold/template/astro/package.json)                           | nested     | T · Generate and verify this exact application variant. |
| [templates/scaffold/template/ember/package.json](../../templates/scaffold/template/ember/package.json)                           | nested     | T · Generate and verify this exact application variant. |
| [templates/scaffold/template/inferno/package.json](../../templates/scaffold/template/inferno/package.json)                       | nested     | T · Generate and verify this exact application variant. |
| [templates/scaffold/template/jquery/package.json](../../templates/scaffold/template/jquery/package.json)                         | nested     | T · Generate and verify this exact application variant. |
| [templates/scaffold/template/lit/package.json](../../templates/scaffold/template/lit/package.json)                               | nested     | T · Generate and verify this exact application variant. |
| [templates/scaffold/template/nextjs/package.json](../../templates/scaffold/template/nextjs/package.json)                         | nested     | T · Generate and verify this exact application variant. |
| [templates/scaffold/template/nuxt4/package.json](../../templates/scaffold/template/nuxt4/package.json)                           | nested     | T · Generate and verify this exact application variant. |
| [templates/scaffold/template/preact/package.json](../../templates/scaffold/template/preact/package.json)                         | nested     | T · Generate and verify this exact application variant. |
| [templates/scaffold/template/qwik/package.json](../../templates/scaffold/template/qwik/package.json)                             | nested     | T · Generate and verify this exact application variant. |
| [templates/scaffold/template/react/package.json](../../templates/scaffold/template/react/package.json)                           | nested     | T · Generate and verify this exact application variant. |
| [templates/scaffold/template/riot/package.json](../../templates/scaffold/template/riot/package.json)                             | nested     | T · Generate and verify this exact application variant. |
| [templates/scaffold/template/solid/package.json](../../templates/scaffold/template/solid/package.json)                           | nested     | T · Generate and verify this exact application variant. |
| [templates/scaffold/template/stencil/package.json](../../templates/scaffold/template/stencil/package.json)                       | nested     | T · Generate and verify this exact application variant. |
| [templates/scaffold/template/svelte/package.json](../../templates/scaffold/template/svelte/package.json)                         | nested     | T · Generate and verify this exact application variant. |
| [templates/scaffold/template/vanilla/package.json](../../templates/scaffold/template/vanilla/package.json)                       | nested     | T · Generate and verify this exact application variant. |
| [templates/scaffold/template/vue3/package.json](../../templates/scaffold/template/vue3/package.json)                             | nested     | T · Generate and verify this exact application variant. |
| [templates/scaffold/template/webcomponents/package.json](../../templates/scaffold/template/webcomponents/package.json)           | nested     | T · Generate and verify this exact application variant. |
| [templates/tictactoe/package.json](../../templates/tictactoe/package.json)                                                       | pnpm       | T · Generate all nested variants listed below.          |
| [templates/tictactoe/template/angular-confetti/package.json](../../templates/tictactoe/template/angular-confetti/package.json)   | nested     | T · Generate and verify this exact application variant. |
| [templates/tictactoe/template/angular-fireworks/package.json](../../templates/tictactoe/template/angular-fireworks/package.json) | nested     | T · Generate and verify this exact application variant. |
| [templates/tictactoe/template/angular/package.json](../../templates/tictactoe/template/angular/package.json)                     | nested     | T · Generate and verify this exact application variant. |
| [templates/tictactoe/template/astro/package.json](../../templates/tictactoe/template/astro/package.json)                         | nested     | T · Generate and verify this exact application variant. |
| [templates/tictactoe/template/ember/package.json](../../templates/tictactoe/template/ember/package.json)                         | nested     | T · Generate and verify this exact application variant. |
| [templates/tictactoe/template/inferno/package.json](../../templates/tictactoe/template/inferno/package.json)                     | nested     | T · Generate and verify this exact application variant. |
| [templates/tictactoe/template/jquery/package.json](../../templates/tictactoe/template/jquery/package.json)                       | nested     | T · Generate and verify this exact application variant. |
| [templates/tictactoe/template/lit/package.json](../../templates/tictactoe/template/lit/package.json)                             | nested     | T · Generate and verify this exact application variant. |
| [templates/tictactoe/template/nextjs/package.json](../../templates/tictactoe/template/nextjs/package.json)                       | nested     | T · Generate and verify this exact application variant. |
| [templates/tictactoe/template/nuxt4/package.json](../../templates/tictactoe/template/nuxt4/package.json)                         | nested     | T · Generate and verify this exact application variant. |
| [templates/tictactoe/template/preact/package.json](../../templates/tictactoe/template/preact/package.json)                       | nested     | T · Generate and verify this exact application variant. |
| [templates/tictactoe/template/qwik/package.json](../../templates/tictactoe/template/qwik/package.json)                           | nested     | T · Generate and verify this exact application variant. |
| [templates/tictactoe/template/react/package.json](../../templates/tictactoe/template/react/package.json)                         | nested     | T · Generate and verify this exact application variant. |
| [templates/tictactoe/template/riot/package.json](../../templates/tictactoe/template/riot/package.json)                           | nested     | T · Generate and verify this exact application variant. |
| [templates/tictactoe/template/solid/package.json](../../templates/tictactoe/template/solid/package.json)                         | nested     | T · Generate and verify this exact application variant. |
| [templates/tictactoe/template/stencil/package.json](../../templates/tictactoe/template/stencil/package.json)                     | nested     | T · Generate and verify this exact application variant. |
| [templates/tictactoe/template/svelte/package.json](../../templates/tictactoe/template/svelte/package.json)                       | nested     | T · Generate and verify this exact application variant. |
| [templates/tictactoe/template/vanilla/package.json](../../templates/tictactoe/template/vanilla/package.json)                     | nested     | T · Generate and verify this exact application variant. |
| [templates/tictactoe/template/vue3/package.json](../../templates/tictactoe/template/vue3/package.json)                           | nested     | T · Generate and verify this exact application variant. |
| [templates/tictactoe/template/webcomponents/package.json](../../templates/tictactoe/template/webcomponents/package.json)         | nested     | T · Generate and verify this exact application variant. |

## updaters (14)

| Manifest                                                                               | Membership | Evidence                                   |
| -------------------------------------------------------------------------------------- | ---------- | ------------------------------------------ |
| [updaters/colorTransitions/package.json](../../updaters/colorTransitions/package.json) | pnpm       | R · @tsparticles/updater-color-transitions |
| [updaters/destroy/package.json](../../updaters/destroy/package.json)                   | pnpm       | R · @tsparticles/updater-destroy           |
| [updaters/gradient/package.json](../../updaters/gradient/package.json)                 | pnpm       | R · @tsparticles/updater-gradient          |
| [updaters/life/package.json](../../updaters/life/package.json)                         | pnpm       | R · @tsparticles/updater-life              |
| [updaters/opacity/package.json](../../updaters/opacity/package.json)                   | pnpm       | R · @tsparticles/updater-opacity           |
| [updaters/orbit/package.json](../../updaters/orbit/package.json)                       | pnpm       | R · @tsparticles/updater-orbit             |
| [updaters/outModes/package.json](../../updaters/outModes/package.json)                 | pnpm       | R · @tsparticles/updater-out-modes         |
| [updaters/paint/package.json](../../updaters/paint/package.json)                       | pnpm       | R · @tsparticles/updater-paint             |
| [updaters/roll/package.json](../../updaters/roll/package.json)                         | pnpm       | R · @tsparticles/updater-roll              |
| [updaters/rotate/package.json](../../updaters/rotate/package.json)                     | pnpm       | R · @tsparticles/updater-rotate            |
| [updaters/size/package.json](../../updaters/size/package.json)                         | pnpm       | R · @tsparticles/updater-size              |
| [updaters/tilt/package.json](../../updaters/tilt/package.json)                         | pnpm       | R · @tsparticles/updater-tilt              |
| [updaters/twinkle/package.json](../../updaters/twinkle/package.json)                   | pnpm       | R · @tsparticles/updater-twinkle           |
| [updaters/wobble/package.json](../../updaters/wobble/package.json)                     | pnpm       | R · @tsparticles/updater-wobble            |

## utils (10)

| Manifest                                                                         | Membership | Evidence                                                                                               |
| -------------------------------------------------------------------------------- | ---------- | ------------------------------------------------------------------------------------------------------ |
| [utils/animationUtils/package.json](../../utils/animationUtils/package.json)     | pnpm       | U · Animation progression across min/max and reset using an actual updater.                            |
| [utils/canvasUtils/package.json](../../utils/canvasUtils/package.json)           | pnpm       | U · Offscreen readback, alpha/color space and font/image asset preparation.                            |
| [utils/configs/package.json](../../utils/configs/package.json)                   | pnpm       | U · Enumerate every exported config ID, trace active features and replay it; see config catalog below. |
| [utils/fractalNoise/package.json](../../utils/fractalNoise/package.json)         | pnpm       | U · Compare fixed-seed field samples used by the fractal noise path.                                   |
| [utils/noiseField/package.json](../../utils/noiseField/package.json)             | pnpm       | U · Compare vector generation over frames, reseeding and independent containers.                       |
| [utils/pathUtils/package.json](../../utils/pathUtils/package.json)               | pnpm       | U · Compare segment interpretation, geometry and draw output via the path shape.                       |
| [utils/perlinNoise/package.json](../../utils/perlinNoise/package.json)           | pnpm       | U · Compare numeric field samples and motion via the Perlin path.                                      |
| [utils/simplexNoise/package.json](../../utils/simplexNoise/package.json)         | pnpm       | U · Compare numeric field samples and motion via the simplex path.                                     |
| [utils/smoothValueNoise/package.json](../../utils/smoothValueNoise/package.json) | pnpm       | U · Run the published sampler with controlled inputs and compare field values at cell boundaries.      |
| [utils/tests/package.json](../../utils/tests/package.json)                       | pnpm       | U · Run worker contract, DOM regression and shared fixtures; verify suite selection includes both.     |

## websites (3)

| Manifest                                                               | Membership | Evidence                          |
| ---------------------------------------------------------------------- | ---------- | --------------------------------- |
| [websites/confetti/package.json](../../websites/confetti/package.json) | pnpm       | S · @tsparticles/confetti-website |
| [websites/ribbons/package.json](../../websites/ribbons/package.json)   | pnpm       | S · @tsparticles/ribbons-website  |
| [websites/website/package.json](../../websites/website/package.json)   | pnpm       | S · @tsparticles/website          |

## wrappers (23)

| Manifest                                                                                                                             | Membership | Evidence                                            |
| ------------------------------------------------------------------------------------------------------------------------------------ | ---------- | --------------------------------------------------- |
| [wrappers/angular-confetti/package.json](../../wrappers/angular-confetti/package.json)                                               | pnpm       | W · angular-confetti consumer lifecycle.            |
| [wrappers/angular-confetti/projects/ng-confetti/package.json](../../wrappers/angular-confetti/projects/ng-confetti/package.json)     | nested     | W · angular-confetti published Angular library.     |
| [wrappers/angular-fireworks/package.json](../../wrappers/angular-fireworks/package.json)                                             | pnpm       | W · angular-fireworks consumer lifecycle.           |
| [wrappers/angular-fireworks/projects/ng-fireworks/package.json](../../wrappers/angular-fireworks/projects/ng-fireworks/package.json) | nested     | W · angular-fireworks published Angular library.    |
| [wrappers/angular/package.json](../../wrappers/angular/package.json)                                                                 | pnpm       | W · @tsparticles/angular consumer lifecycle.        |
| [wrappers/angular/projects/ng-particles/package.json](../../wrappers/angular/projects/ng-particles/package.json)                     | nested     | W · @tsparticles/angular published Angular library. |
| [wrappers/astro/package.json](../../wrappers/astro/package.json)                                                                     | pnpm       | W · @tsparticles/astro consumer lifecycle.          |
| [wrappers/ember/package.json](../../wrappers/ember/package.json)                                                                     | pnpm       | W · @tsparticles/ember consumer lifecycle.          |
| [wrappers/inferno/package.json](../../wrappers/inferno/package.json)                                                                 | pnpm       | W · @tsparticles/inferno consumer lifecycle.        |
| [wrappers/jquery/package.json](../../wrappers/jquery/package.json)                                                                   | pnpm       | W · @tsparticles/jquery consumer lifecycle.         |
| [wrappers/lit/package.json](../../wrappers/lit/package.json)                                                                         | pnpm       | W · @tsparticles/lit consumer lifecycle.            |
| [wrappers/nextjs/package.json](../../wrappers/nextjs/package.json)                                                                   | pnpm       | W · @tsparticles/nextjs consumer lifecycle.         |
| [wrappers/nuxt4/package.json](../../wrappers/nuxt4/package.json)                                                                     | pnpm       | W · @tsparticles/nuxt4 consumer lifecycle.          |
| [wrappers/preact/package.json](../../wrappers/preact/package.json)                                                                   | pnpm       | W · @tsparticles/preact consumer lifecycle.         |
| [wrappers/qwik/package.json](../../wrappers/qwik/package.json)                                                                       | pnpm       | W · @tsparticles/qwik consumer lifecycle.           |
| [wrappers/react/package.json](../../wrappers/react/package.json)                                                                     | pnpm       | W · @tsparticles/react consumer lifecycle.          |
| [wrappers/riot/package.json](../../wrappers/riot/package.json)                                                                       | pnpm       | W · @tsparticles/riot consumer lifecycle.           |
| [wrappers/solid/package.json](../../wrappers/solid/package.json)                                                                     | pnpm       | W · @tsparticles/solid consumer lifecycle.          |
| [wrappers/stencil/package.json](../../wrappers/stencil/package.json)                                                                 | pnpm       | W · @tsparticles/stencil consumer lifecycle.        |
| [wrappers/svelte/package.json](../../wrappers/svelte/package.json)                                                                   | pnpm       | W · @tsparticles/svelte consumer lifecycle.         |
| [wrappers/vue3/package.json](../../wrappers/vue3/package.json)                                                                       | pnpm       | W · @tsparticles/vue3 consumer lifecycle.           |
| [wrappers/webcomponents/package.json](../../wrappers/webcomponents/package.json)                                                     | pnpm       | W · @tsparticles/webcomponents consumer lifecycle.  |
| [wrappers/wordpress/package.json](../../wrappers/wordpress/package.json)                                                             | pnpm       | W · @tsparticles/wordpress consumer lifecycle.      |

## Config catalog within the configs package

Track inputs below separately from the package count. This source list is a seed for the execution matrix. Reconcile it with actual keys exported by the package, including lazy entries and aliases. For each key resolve its presets and runtime requirements, execute its active behavior under worker:true, record visible output where applicable, exercise input/media/DOM fixtures it requires and close after teardown. For URL/DOM assets provide a deterministic local fixture with equivalent semantics. Record missing capabilities as open worker work.

| Source bucket                           | Config modules                                                                                                                                                                                                                                                                                                                                                                  |
| --------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [a](../../utils/configs/src/a/index.ts) | absorbers, absorbersSplit, absorbersSplitOrbit, amongUs                                                                                                                                                                                                                                                                                                                         |
| [b](../../utils/configs/src/b/index.ts) | backgroundCanvas, backgroundMask, backgroundMaskDraw, backgroundMaskImage, basic, big, bigBlend, bigBlendCombo, bigBlendParticle, blackHole, bubble                                                                                                                                                                                                                             |
| [c](../../utils/configs/src/c/index.ts) | cardSuits, cards, cardsRolling, chars, clickConfetti, clickPause, collisionsAbsorb, collisionsBounce, collisionsDestroy, collisionsFluid, colorAnimation, colorTransitions, colors, confettiExplosions, connect, curlNoise                                                                                                                                                      |
| [d](../../utils/configs/src/d/index.ts) | dataImages, delay, delayColor, delayOpacity, delaySize, delayStrokeColor, destroy, destroyExplode, disappearing, divEvents                                                                                                                                                                                                                                                      |
| [e](../../utils/configs/src/e/index.ts) | effectBubble, effectFilter, effectParticles, effectTrail, effectTrailTransform, emitter, emitterAbsorber, emitterAngled, emitterImageShape, emitterImages, emitterPaths, emitterShapes, emitterSpawnColor, emitterTextShape, emitterTextStrokeShape, emitters, emittersDrag, emittersDraw, emittersDrawDrag                                                                     |
| [f](../../utils/configs/src/f/index.ts) | fallingConfetti, fallingConfettiWithRibbons, fireworks, fireworks2, fireworks3, fireworksMask, fontawesome, forward                                                                                                                                                                                                                                                             |
| [g](../../utils/configs/src/g/index.ts) | gifs, grabRandomColor, gradients, gravity, groups, growing                                                                                                                                                                                                                                                                                                                      |
| [h](../../utils/configs/src/h/index.ts) | hexagonPath, hollowknight, hyperspace                                                                                                                                                                                                                                                                                                                                           |
| [i](../../utils/configs/src/i/index.ts) | imageMask, imageMaskRepulse, images, imagesDirections, infection                                                                                                                                                                                                                                                                                                                |
| [l](../../utils/configs/src/l/index.ts) | lch, life, lightHover, linkTriangles, localPolygonMask                                                                                                                                                                                                                                                                                                                          |
| [m](../../utils/configs/src/m/index.ts) | manual, matrix, meteors, motionDisable, motionReduce, mouseAttract, mouseBounce, mouseCannon, mouseDestroy, mouseDestroyExplode, mouseDrag, mouseDragMomentum, mouseFollow, mouseParticle, mouseParticle2, mouseTrail, mouseTrailNoise, moveAngle, moveDistance, moveInside, moveOutside, multipleClickEmitters, multiplePolygonMasks, musicEmitter                             |
| [n](../../utils/configs/src/n/index.ts) | namedColors, nasa, noClear, noConfig, noisePlanesFractal, noisePlanesPerlin, noisePlanesSimplex, nyancat, nyancat2                                                                                                                                                                                                                                                              |
| [o](../../utils/configs/src/o/index.ts) | oklch, orbit                                                                                                                                                                                                                                                                                                                                                                    |
| [p](../../utils/configs/src/p/index.ts) | palettes, parallax, pathBranches, pathBranchesInertia, pathBrownian, pathGrid, pathLevy, pathMaze, pathPolygonMask, pathSpiral, pathSvg, pathZigZag, planes, plasma, poisson, polygonMask, polygons, pop                                                                                                                                                                        |
| [r](../../utils/configs/src/r/index.ts) | random, randomShapes, reduceDuplicates, repulse, repulseBack, repulseBounce, repulseCirc, repulseCubic, repulseElastic, repulseExpo, repulseGaussian, repulseQuart, repulseQuint, repulseSigmoid, repulseSine, repulseSmoothstep, responsive, ring                                                                                                                              |
| [s](../../utils/configs/src/s/index.ts) | seaAnemone, shadow, shapeArrow, shapeCog, shapeEmoji, shapeEmojiPadding, shapeHeart, shapeInfinity, shapeMultilineText, shapeOptions, shapePath, shapeRibbon, shapeRoundedPolygon, shapeRoundedRect, shapeSpiral, shapeSquircle, slow, snow, soundsAudio, soundsLoop, soundsMelodies, soundsMelodyLoop, soundsNotes, speedDecay, spin, star, strokeAnimation, style, svgReplace |
| [t](../../utils/configs/src/t/index.ts) | test, textMask, textMaskMultiline, themes, tilt, trail, trailImage, triangles, tunnel, twinkle                                                                                                                                                                                                                                                                                  |
| [v](../../utils/configs/src/v/index.ts) | vibrate, virus                                                                                                                                                                                                                                                                                                                                                                  |
| [w](../../utils/configs/src/w/index.ts) | warp, wobble, wobbleBig                                                                                                                                                                                                                                                                                                                                                         |
| [z](../../utils/configs/src/z/index.ts) | zIndex                                                                                                                                                                                                                                                                                                                                                                          |
