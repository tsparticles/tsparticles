# Worker migration source inventory

**Browser fixtures: awaiting owner run.** [Expected result filenames](evidence/worker-audit/owner-slots.json); [closing states](WORKER-SUPPORT-PLAN.md#8-feature-inventory-and-completion-accounting). Run `node scripts/audit-worker.mjs 79acabd0a3 --check --gate --details=.planning/handovers/evidence/worker-audit/diagnostics.json`. Omit --check to regenerate.

Worker-only ES2022 + WebWorker rejects DOM lib leakage. U/G/T denote unguarded/typeof-guarded/type-position diagnostics. H excludes shared ES/worker spellings; P follows statically resolved helper bodies. R conservatively inherits services from published manifest dependencies matched to H/P [service mappings](../../scripts/worker-service-map.json); activation requires a fixture. A dash records an empty pass. Inspect [raw diagnostics and loader edges](evidence/worker-audit/diagnostics.json), [controls](../../scripts/worker-audit-golden.mjs), [waivers](../../scripts/worker-audit-waivers.json) and [blind spots](WORKER-BLIND-SPOTS.md). Test packed declarations, subpaths and browser activation separately.

## Acceptance recipes

Use one parameterized registry/render fixture for palettes, colors, easings, simple shapes and DOM-independent updaters. Key results by actual package, export, alias and option branch. In fresh DOM and worker engines register eager/lazy/subpath, assert resolved options, seed and tick identically, observe enabled output, run a disabled control, resize/reset/destroy and check adjacent frame/particle for leaked state. Preserve these family-specific oracles:

- Palettes: every ID, complete source options including stops, channels and weights, fill/stroke, background/blend, seeded choice, consuming preset and replacement on reset. Colors: representative string/object, normalized channels, alpha and output space. Easings: start/midpoint/end and an actual animation.
- Simple shapes: render every alias at two radii. For arrow vary head width/body height and compare silhouette/orientation. Check circle full/partial arc pixels; cog tooth extrema and afterDraw as notch count/taper vary; heart gap, width and tip; infinity crossing, extents and line/fill state; line cap, endpoints, width and following draw at two orientations; polygon/triangle vertices, orientation and closure; rounded polygon side count, rounding, corner/edge pixels; rounded rectangle transparent corners, edges and center after resize; spiral center, outer radius and spacing at varied spacing/width; square four corners and filled area before/after rotate; squircle curvature and per-particle settings at varied exponents/steps; star tips, notches and orientation at varied point counts.
- Updaters: capture init, hook order, fixed-tick fields, pixels and terminal state. Compare fill/stroke channels and progress around a color-stop crossing; split count, inheritance, generations and particleDestroyed; gradient endpoints/midpoint with varying angle and opacity; life delay, spawning, respawn count and removal order; opacity/size min, max, reversal and boundary destruction; orbit radius, phase, position and front/back order; each edge’s position/velocity/count under bounce/out/destroy/none and plugin bounce; paint fill/outline pixels, alpha and styles; roll transform/back color/lightness beside a nonrolling particle; angular/path rotation at direction change; tilt matrix isolation; seeded twinkling/ordinary frames and temporary styles; wobble angle/displacement at two DPRs, reset and reuse. Combine paint, gradient and opacity in one scene.

Complex cases below are hand-authored test inputs. Registry metadata and diagnostics are generated afterwards. Use PLAN J for all bundle overloads/caches and K for every preset alias, resolver dependency order, overrides and visual signature.

| Execution route / case key        | Acceptance case                                                                                                                                                                                                                                |
| --------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| plugins/absorbers                 | Worker owns mass, position and attraction. Click creation needs normalized input. Exercise plugin-only and interaction entries independently.                                                                                                  |
| plugins/backgroundMask            | Worker draws the mask. Qualify solid cover first, decode images locally or pass a prepared bitmap, resolve selectors and live elements on the page.                                                                                            |
| plugins/blend                     | Worker context compositing. Combine translucent particles and trail, assert composition restores at the next layer.                                                                                                                            |
| plugins/canvasMask                | For selector/HTML sources prepare a page snapshot with explicit ownership. Verify sample colors, alpha, density and refresh after resizing the source.                                                                                         |
| plugins/emitters                  | Worker owns emitter lifecycle and RNG. Page supplies domId geometry and changes; interaction entry additionally requires clicks. Test independently from shape loaders.                                                                        |
| plugins/emittersShapes/canvas     | Page selector or external canvas needs snapshot preparation. Check sampled position/color and ownership when the source changes.                                                                                                               |
| plugins/emittersShapes/circle     | Worker geometry. Sample circle filled and perimeter emitter positions at fixed RNG before/after resize.                                                                                                                                        |
| plugins/emittersShapes/path       | Use a worker scratch 2D context for Path2D hit tests. Compare seeded fill and perimeter samples and the empty-path error.                                                                                                                      |
| plugins/emittersShapes/polygon    | Worker geometry. Sample polygon filled and perimeter emitter positions at fixed RNG before/after resize.                                                                                                                                       |
| plugins/emittersShapes/square     | Worker geometry. Sample square filled and perimeter emitter positions at fixed RNG before/after resize.                                                                                                                                        |
| plugins/exports/image             | Use worker surface blob encoding for managed scenes. Check alpha, MIME type, quality, rejection and teardown during export.                                                                                                                    |
| plugins/exports/json              | Run serialization on resolved options inside the worker. Compare Blob MIME and parsed output for preset and plugin options.                                                                                                                    |
| plugins/exports/video             | Capture the presented placeholder on the page. Verify actual recorded frames, MIME capability, cancellation, track stop and disposal.                                                                                                          |
| plugins/infection                 | Worker particle interactor needs Interactivity registered first. Test seeded spread and stage transitions with two nearby particles.                                                                                                           |
| plugins/interactivity             | Split page capture from worker gesture state, hit testing and interaction hooks. Run all section 7 replay cases including the separate application click API.                                                                                  |
| plugins/manualParticles           | Keep initial particle creation in the worker. Compare configured positions, options, density contribution and reset.                                                                                                                           |
| plugins/motion                    | Page publishes reduced-motion preference. Compare initial reduceFactor, live changes and media listener cleanup.                                                                                                                               |
| plugins/move                      | Keep movement and path-generator registrar in worker. Register a custom generator before initialization, compare path updates and retry/reset.                                                                                                 |
| plugins/poisson                   | Worker consumes canvas dimensions. Compare spacing and reseeding/resize behavior at fixed RNG and changing dimensions.                                                                                                                         |
| plugins/polygonMask               | Prepare SVG geometry using a supported backend. Keep worker-side position and click tests synchronous. Exercise inside/outside/inline and resize.                                                                                              |
| plugins/responsive                | Page provides screen and window width. Test all three breakpoint modes and transitions at constant canvas size.                                                                                                                                |
| plugins/sounds                    | Page owns audio activation, UI and playback. Worker evaluates particle predicates. Verify filtered events, mute, denial and listener teardown.                                                                                                 |
| plugins/themes                    | Page supplies color-scheme preference. Verify default and forced theme selection, live media changes and listener removal.                                                                                                                     |
| plugins/trail                     | Worker owns fade/draw history. Test color fill and image fill separately; replace HTML image creation for image-backed trails.                                                                                                                 |
| plugins/zoom                      | Page owns containment and synchronous default prevention. Worker applies zoom/center. Cover wheel, pinch and Safari gestures.                                                                                                                  |
| interactions/external/attract     | Hold hover and trigger click on a seeded pair; compare velocity/position during attraction and after its duration.                                                                                                                             |
| interactions/external/bounce      | Move the pointer and a div boundary into a moving particle; compare the collision normal, rebound and unaffected neighbor.                                                                                                                     |
| interactions/external/bubble      | Record radius, opacity and fill before, during and after hover/click and a matched div rule. Reset must restore original state.                                                                                                                |
| interactions/external/cannon      | Press, hold across ticks, move and release. Compare aim, number fired and release direction; cancel a second gesture.                                                                                                                          |
| interactions/external/connect     | Put two particles near the pointer, move one outside the range and compare the drawn connection and its disappearance.                                                                                                                         |
| interactions/external/destroy     | Move a pointer and a selected div over known particles. Compare destroyed IDs and verify particles outside the shape survive.                                                                                                                  |
| interactions/external/drag        | Press on a particle, move, release and advance again. Compare grabbed particle identity, position and post-release velocity.                                                                                                                   |
| interactions/external/grab        | Hover inside/outside reach. Compare visible grab line endpoints and alpha as distance changes.                                                                                                                                                 |
| interactions/external/parallax    | Move pointer from center to edge, advance smoothing ticks, and leave. Compare offset separately from particle position.                                                                                                                        |
| interactions/external/particle    | Enter and leave with a configured pointer particle. Check its position/lifetime and page-owned cursor restoration on leave and destroy.                                                                                                        |
| interactions/external/pause       | Click a running and then a paused scene; assert two ordered state transitions even when no animation tick is pending.                                                                                                                          |
| interactions/external/pop         | Place two particles inside and one outside the DPR-scaled click radius. Verify destroyed IDs, then click empty space.                                                                                                                          |
| interactions/external/push        | Trigger push on a recovered boundary tap. Compare count, spawn position, group selection and limits for one dispatch.                                                                                                                          |
| interactions/external/remove      | Configure removal quantity and compare count and surviving IDs after repeated clicks, including fewer particles than the quantity.                                                                                                             |
| interactions/external/repulse     | Replay hover, click-duration expiry and div repulse. Compare velocity restoration and particle membership on consecutive clicks.                                                                                                               |
| interactions/external/slow        | Move pointer across the activation radius; compare the speed factor and recovery for inside/outside particles.                                                                                                                                 |
| interactions/external/trail       | Move, dwell and leave; count particles emitted at fixed delays and compare positions with identical event samples.                                                                                                                             |
| interactions/light                | Enable both external and particle lighters, move light across a seeded particle and compare light gradient, shadow and leave/reset output.                                                                                                     |
| interactions/particles/attract    | Place a pair across a grid-cell boundary; compare both velocity deltas, then move them beyond range.                                                                                                                                           |
| interactions/particles/collisions | Drive a pair into contact; exercise bounce, absorb, destroy and fluid branches plus overlap handling. Compare velocity, radii, identities and counts.                                                                                          |
| interactions/particles/links      | Place points just inside/outside the link radius; compare edge identity, alpha and triangle output when enabled. Repeat after resize.                                                                                                          |
| interactions/particles/repulse    | Bring two particles into range then separate; compare pair selection and signed velocity/position changes.                                                                                                                                     |
| shapes/cards                      | Run individual card and suit entry points. Cover cached and uncached draws, DOM constructor guards, bitmap reuse and disposal.                                                                                                                 |
| shapes/emoji                      | Use a loaded font and a missing-font case; compare glyph/cache behavior across DPR changes and disposal of owned bitmaps.                                                                                                                      |
| shapes/gif                        | Use a local multiframe GIF with transparency and disposal. Compare selected frames at fixed times, loop and cleanup after reset. Run SVG-1 (PLAN G) in Chromium, Firefox and WebKit; retain the ImageData control and verify bitmap ownership. |
| shapes/image                      | Load a raster and recolorable SVG; verify dimensions, alpha, decode failure and stale completion after teardown. Run SVG-1 (PLAN G) in Chromium, Firefox and WebKit; retain the ImageData control and verify bitmap ownership.                 |
| shapes/matrix                     | Set a deterministic glyph/options sequence and compare character drawing and color across fixed frames.                                                                                                                                        |
| shapes/path                       | Feed segment data, verify scaled path, destroy and reuse particle; ensure the second path never inherits the first pathData.                                                                                                                   |
| shapes/ribbon                     | Trace ribbon bounds over several updates, exit a canvas edge and resize. Compare trail/shape output and termination.                                                                                                                           |
| shapes/text                       | Use a known local font/weight and distinct text values. Compare measured/rendered glyphs after font readiness and after refresh.                                                                                                               |
| effects/bubble                    | Read the highlight at radius/3 after the base draw and compare its alpha/color at two radii including effective HDR settings.                                                                                                                  |
| effects/filter                    | Draw filtered and ordinary particles consecutively. Trace filter before/after each draw and after a pooled particle is reused.                                                                                                                 |
| effects/particles                 | Run drawAfter with a fixed spawn delay and quantity. Compare child count, spawn position and child options over three intervals.                                                                                                               |
| effects/shadow                    | Render an offset blurred shadow followed by an unshadowed particle. Compare offset/blur/color pixels and context restoration.                                                                                                                  |
| effects/trail                     | Move a particle over several ticks and across a boundary. Compare trail history, alpha, discontinuity handling and cleanup on particle reuse.                                                                                                  |
| paths/branches                    | Force branchChance to extremes, cross segmentLength, compare successive directions and RNG consumption.                                                                                                                                        |
| paths/brownian                    | Vary angleDelta/damping; compare successive velocity vectors for identical seeded randomness.                                                                                                                                                  |
| paths/curlNoise                   | Use explicit seed, speed and step; compare direction samples at known positions and on the next tick.                                                                                                                                          |
| paths/curves                      | Set harmonic count and period. Compare sampled directions; supply rndFunc only via a worker-authored factory.                                                                                                                                  |
| paths/fractalNoise                | Run on a fixed grid of positions and times. Compare finite vector samples and the resulting trajectory.                                                                                                                                        |
| paths/grid                        | Exercise an explicit graph and autoMaze; follow multiple turns and compare grid cells reached and direction changes.                                                                                                                           |
| paths/levy                        | Exercise bounded long steps with alpha, scale and maxStep; compare trajectory and maximum jump.                                                                                                                                                |
| paths/perlinNoise                 | Reinitialize with identical seed/input and compare vector samples over adjacent coordinates and times.                                                                                                                                         |
| paths/polygon                     | Change sides, angle and turnSteps; compare the tick of each turn and successive segment directions.                                                                                                                                            |
| paths/random                      | Capture RNG sequence and produced direction over successive samples; verify two engines keep independent random streams.                                                                                                                       |
| paths/simplexNoise                | Compare sampled directions across positions and consecutive ticks with controlled initialization.                                                                                                                                              |
| paths/spiral                      | Set angularSpeed, radialSpeed and maxRadius; compare phase, radius and behavior at the radius limit.                                                                                                                                           |
| paths/svg                         | Use a known SVG with multiple paths. Compare length-based samples, scaling, resize and invalid input after host geometry preparation.                                                                                                          |
| paths/zigzag                      | Compare successive changes of direction over enough ticks to traverse multiple segments, including after resetting the scene.                                                                                                                  |

<!-- worker-audit:start -->

## Bundles (9)

<!-- prettier-ignore -->
| Directory (published name; @tsparticles/ omitted) under `bundles/` | Compiler triage | H (DOM-only) | P (propagated) | R (requires) | Registered IDs / extra exports / direct preset imports |
| --- | --- | --- | --- | --- | --- |
| all (all) | — | — | — | R=assets,audio,fonts,geometry,input,media | — |
| basic (basic) | — | — | — | — | — |
| confetti (confetti) | T=HTMLCanvasElement | H=HTMLCanvasElement,getAttribute,setAttribute | P=create,load,setConfetti | R=assets,fonts,geometry,input,media | — |
| fireworks (fireworks) | T=HTMLCanvasElement | H=HTMLCanvasElement | P=create,getFireworksInstance,load | R=audio,geometry,input | — |
| full (tsparticles) | — | — | — | R=assets,fonts,geometry,input | — |
| particles (particles) | T=HTMLCanvasElement | H=HTMLCanvasElement | P=create,getParticlesInstance,load | R=geometry,input | — |
| pjs (pjs) | T=HTMLElement | H=HTMLElement,querySelector | P=anonymous@Particles.ts:68:10,init,load,safeDocument | R=assets,fonts,geometry,input,media | — |
| ribbons (ribbons) | T=HTMLCanvasElement | H=HTMLCanvasElement,getAttribute,getElementById,ownerDocument,setAttribute | P=create,getRibbonsId,load,setRibbons | R=geometry,input,media | — |
| slim (slim) | — | — | — | R=assets,fonts,geometry,input | — |

## Effects (5)

<!-- prettier-ignore -->
| Directory (published name; @tsparticles/ omitted) under `effects/` | Compiler triage | H (DOM-only) | P (propagated) | R (requires) | Registered IDs / extra exports / direct preset imports |
| --- | --- | --- | --- | --- | --- |
| bubble (effect-bubble) | — | — | — | — | — |
| filter (effect-filter) | — | — | — | — | — |
| particles (effect-particles) | — | — | — | — | — |
| shadow (effect-shadow) | — | — | — | — | — |
| trail (effect-trail) | — | — | — | — | — |

## Foundation (2)

<!-- prettier-ignore -->
| Directory (published name; @tsparticles/ omitted) under `foundation/` | Compiler triage | H (DOM-only) | P (propagated) | R (requires) | Registered IDs / extra exports / direct preset imports |
| --- | --- | --- | --- | --- | --- |
| core (core) | U=document; G=matchMedia; T=CSSStyleDeclaration,CanvasRenderingContext2D,Document,HTMLCanvasElement,HTMLImageElement,HTMLVideoElement,MediaQueryList | H=CSSStyleDeclaration,CanvasRenderingContext2D,Document,HTMLCanvasElement,HTMLImageElement,HTMLVideoElement,MediaQueryList,document,matchMedia | — | — | — |
| engine (engine) | U=HTMLCanvasElement,Node,devicePixelRatio; G=HTMLCanvasElement,HTMLElement,HTMLImageElement,HTMLVideoElement,MutationObserver,ResizeObserver,document,matchMedia; T=CSSStyleDeclaration,CanvasRenderingContext2D,CanvasRenderingContext2DSettings,Element,HTMLCanvasElement,HTMLElement,HTMLImageElement,HTMLVideoElement,MediaQueryList,MutationObserver,MutationRecord,Node,ResizeObserver,ResizeObserverEntry,Window | H=CSSStyleDeclaration,CanvasRenderingContext2D,CanvasRenderingContext2DSettings,Element,HTMLCanvasElement,HTMLElement,HTMLImageElement,HTMLVideoElement,MediaQueryList,MutationObserver,MutationRecord,Node,ResizeObserver,ResizeObserverEntry,Window,appendChild,ariaHidden,attributeName,backgroundColor,backgroundImage,backgroundPosition,backgroundRepeat,backgroundSize,createElement,dataset,devicePixelRatio,document,getElementById,getElementsByTagName,getPropertyPriority,getPropertyValue,hidden,matchMedia,matches,offsetHeight,offsetWidth,pointerEvents,querySelector,remove,removeProperty,setProperty,tagName,transferControlToOffscreen,unobserve | P=#handleVisibilityChange,#initContext,#initHdrListeners,#initStyle,#isSupportedElement,#manageListeners,#manageResize,#repairStyle,#resetOriginalStyle,#resolveBackgroundElement,#setFullScreenStyle,addListeners,anonymous@Container.ts:676:26,cloneStyle,destroy,getCanvasFromContainer,getDomContainer,getFullScreenStyle,getTransferredCanvas,handleResize,hasMatchMedia,init,initBackground,isHtmlCanvasElement,loadCanvas,refresh,removeListeners,resize,safeDocument,safeMatchMedia,safeMutationObserver,setStyle,start,updateActualOptions,updateBackgroundElement,windowResize | — | — |

## Interactions (22)

<!-- prettier-ignore -->
| Directory (published name; @tsparticles/ omitted) under `interactions/` | Compiler triage | H (DOM-only) | P (propagated) | R (requires) | Registered IDs / extra exports / direct preset imports |
| --- | --- | --- | --- | --- | --- |
| external/attract (interaction-external-attract) | — | — | — | R=geometry,input | — |
| external/bounce (interaction-external-bounce) | T=HTMLElement; other=1 | H=HTMLElement,offsetHeight,offsetLeft,offsetTop,offsetWidth,querySelectorAll | P=safeDocument,singleSelectorBounce | R=geometry,input | — |
| external/bubble (interaction-external-bubble) | T=HTMLElement; other=1 | H=HTMLElement,offsetHeight,offsetLeft,offsetTop,offsetWidth,querySelectorAll | P=#singleSelectorHover,safeDocument | R=geometry,input | — |
| external/cannon (interaction-external-cannon) | — | — | — | R=geometry,input | — |
| external/connect (interaction-external-connect) | — | — | — | R=geometry,input | — |
| external/destroy (interaction-external-destroy) | T=HTMLElement; other=1 | H=HTMLElement,offsetHeight,offsetLeft,offsetTop,offsetWidth,querySelectorAll | P=safeDocument,singleSelectorDestroy | R=geometry,input | — |
| external/drag (interaction-external-drag) | — | — | — | R=geometry,input | — |
| external/grab (interaction-external-grab) | — | — | — | R=geometry,input | — |
| external/parallax (interaction-external-parallax) | — | — | — | R=geometry,input | — |
| external/particle (interaction-external-particle) | U=Document,Window; T=Document,HTMLElement,Window | H=Document,HTMLElement,Window,cursor | P=safeDocument | R=geometry,input | — |
| external/pause (interaction-external-pause) | — | — | — | R=geometry,input | — |
| external/pop (interaction-external-pop) | — | — | — | R=geometry,input | — |
| external/push (interaction-external-push) | — | — | — | R=geometry,input | — |
| external/remove (interaction-external-remove) | — | — | — | R=geometry,input | — |
| external/repulse (interaction-external-repulse) | T=HTMLElement; other=1 | H=HTMLElement,offsetHeight,offsetLeft,offsetTop,offsetWidth,querySelectorAll | P=#singleSelectorRepulse,safeDocument | R=geometry,input | — |
| external/slow (interaction-external-slow) | — | — | — | R=geometry,input | — |
| external/trail (interaction-external-trail) | — | — | — | R=geometry,input | — |
| light (interaction-light) | — | — | — | R=geometry,input | — |
| particles/attract (interaction-particles-attract) | — | — | — | R=geometry,input | — |
| particles/collisions (interaction-particles-collisions) | — | — | — | R=geometry,input | — |
| particles/links (interaction-particles-links) | — | — | — | R=geometry,input | — |
| particles/repulse (interaction-particles-repulse) | — | — | — | R=geometry,input | — |

## Palettes (193)

<!-- prettier-ignore -->
| Directory (published name; @tsparticles/ omitted) under `palettes/` | Compiler triage | H (DOM-only) | P (propagated) | R (requires) | Registered IDs / extra exports / direct preset imports |
| --- | --- | --- | --- | --- | --- |
| atmosphere/coloredSmokeAmber (palette-colored-smoke-amber), atmosphere/coloredSmokeBlue (palette-colored-smoke-blue), atmosphere/coloredSmokeGreen (palette-colored-smoke-green), atmosphere/coloredSmokeMagenta (palette-colored-smoke-magenta), atmosphere/coloredSmokeOrange (palette-colored-smoke-orange), atmosphere/coloredSmokePurple (palette-colored-smoke-purple), atmosphere/coloredSmokeRainbow (palette-colored-smoke-rainbow), atmosphere/coloredSmokeRed (palette-colored-smoke-red), atmosphere/coloredSmokeTeal (palette-colored-smoke-teal), atmosphere/dustHaze (palette-dust-haze), atmosphere/fogMorning (palette-fog-morning), atmosphere/volcanicAsh (palette-volcanic-ash) | — | — | — | — | colored-smoke-amber, colored-smoke-blue, colored-smoke-green, colored-smoke-magenta, colored-smoke-orange, colored-smoke-purple, colored-smoke-rainbow, colored-smoke-red, colored-smoke-teal, dust-haze, fog-morning, volcanic-ash |
| atmospheric/heatDuality (palette-heat-duality), atmospheric/heatHaze (palette-heat-haze), atmospheric/lightning (palette-lightning), atmospheric/shockwave (palette-shockwave), atmospheric/smokeCold (palette-smoke-cold), atmospheric/smokeWarm (palette-smoke-warm), atmospheric/sunriseGold (palette-sunrise-gold), atmospheric/sunsetBinary (palette-sunset-binary), atmospheric/thermalMap (palette-thermal-map), atmospheric/thunderstorm (palette-thunderstorm) | — | — | — | — | heat-duality, heat-haze, lightning, shockwave, smoke-cold, smoke-warm, sunrise-gold, sunset-binary, thermal-map, thunderstorm |
| confetti/default (palette-confetti), confetti/gold (palette-confetti-gold), confetti/monochromeBlue (palette-confetti-monochrome-blue), confetti/monochromeGreen (palette-confetti-monochrome-green), confetti/monochromePink (palette-confetti-monochrome-pink), confetti/monochromePurple (palette-confetti-monochrome-purple), confetti/monochromeRed (palette-confetti-monochrome-red), confetti/neon (palette-confetti-neon), confetti/pastel (palette-confetti-pastel), confetti/patriotic (palette-confetti-patriotic), confetti/rainbow (palette-confetti-rainbow), confetti/winter (palette-confetti-winter) | — | — | — | — | confetti, confetti-gold, confetti-monochrome-blue, confetti-monochrome-green, confetti-monochrome-pink, confetti-monochrome-purple, confetti-monochrome-red, confetti-neon, confetti-pastel, confetti-patriotic, confetti-rainbow, confetti-winter |
| earth/caustics (palette-caustics), earth/desertSand (palette-desert-sand), earth/mudAndDirt (palette-mud-and-dirt), earth/oilSlick (palette-oil-slick), earth/rockAndGravel (palette-rock-and-gravel), earth/rustAndCorrosion (palette-rust-and-corrosion), earth/skinAndOrganic (palette-skin-and-organic) | — | — | — | — | caustics, desert-sand, mud-and-dirt, oil-slick, rock-and-gravel, rust-and-corrosion, skin-and-organic |
| fantasy/bioluminescence (palette-bioluminescence), fantasy/bloodAndGore (palette-blood-and-gore), fantasy/fairyDust (palette-fairy-dust), fantasy/holyLight (palette-holy-light), fantasy/iceMagic (palette-ice-magic), fantasy/iceTriad (palette-ice-triad), fantasy/iris (palette-iris), fantasy/jellyfishGlow (palette-jellyfish-glow), fantasy/mermaid (palette-mermaid), fantasy/poisonAndVenom (palette-poison-and-venom), fantasy/unicorn (palette-unicorn) | — | — | — | — | bioluminescence, blood-and-gore, fairy-dust, holy-light, ice-magic, ice-triad, iris, jellyfish-glow, mermaid, poison-and-venom, unicorn |
| fire/candlelight (palette-candlelight), fire/default (palette-fire), fire/embersAndAsh (palette-embers-and-ash), fire/fullFireGradient (palette-full-fire-gradient), fire/lavaLamp (palette-lava-lamp), fire/metalSparks (palette-metal-sparks), fire/moltenMetal (palette-molten-metal), fire/seed (palette-fire-seed) | — | — | — | — | candlelight, fire, embers-and-ash, full-fire-gradient, lava-lamp, metal-sparks, molten-metal, fire-seed |
| fireworks/blue (palette-fireworks-blue), fireworks/blueStroke (palette-fireworks-blue-stroke), fireworks/copper (palette-fireworks-copper), fireworks/copperStroke (palette-fireworks-copper-stroke), fireworks/gold (palette-fireworks-gold), fireworks/goldStroke (palette-fireworks-gold-stroke), fireworks/green (palette-fireworks-green), fireworks/greenStroke (palette-fireworks-green-stroke), fireworks/ice (palette-fireworks-ice), fireworks/iceStroke (palette-fireworks-ice-stroke), fireworks/multicolor (palette-fireworks-multicolor), fireworks/multicolorStroke (palette-fireworks-multicolor-stroke), fireworks/neon (palette-fireworks-neon), fireworks/neonStroke (palette-fireworks-neon-stroke), fireworks/pastel (palette-fireworks-pastel), fireworks/pastelStroke (palette-fireworks-pastel-stroke), fireworks/purple (palette-fireworks-purple), fireworks/purpleStroke (palette-fireworks-purple-stroke), fireworks/rainbow (palette-fireworks-rainbow), fireworks/rainbowStroke (palette-fireworks-rainbow-stroke), fireworks/red (palette-fireworks-red), fireworks/redStroke (palette-fireworks-red-stroke), fireworks/silver (palette-fireworks-silver), fireworks/silverStroke (palette-fireworks-silver-stroke) | — | — | — | — | fireworks-blue, fireworks-blue-stroke, fireworks-copper, fireworks-copper-stroke, fireworks-gold, fireworks-gold-stroke, fireworks-green, fireworks-green-stroke, fireworks-ice, fireworks-ice-stroke, fireworks-multicolor, fireworks-multicolor-stroke, fireworks-neon, fireworks-neon-stroke, fireworks-pastel, fireworks-pastel-stroke, fireworks-purple, fireworks-purple-stroke, fireworks-rainbow, fireworks-rainbow-stroke, fireworks-red, fireworks-red-stroke, fireworks-silver, fireworks-silver-stroke |
| food/apple-green (palette-apple-green), food/apple-red (palette-apple-red), food/apple (palette-apple), food/avocado (palette-avocado), food/bell-peppers (palette-bell-peppers), food/berries (palette-berries), food/cherry (palette-cherry), food/citrus-twist (palette-citrus-twist), food/gingerbread-house (palette-gingerbread-house), food/grapes (palette-grapes), food/macaron (palette-macaron), food/melon (palette-melon), food/pineapple (palette-pineapple), food/pizza (palette-pizza), food/sakura (palette-sakura), food/salad (palette-salad), food/spice-rack (palette-spice-rack), food/steak (palette-steak), food/sushi (palette-sushi), food/tropical-fruits (palette-tropical-fruits), food/watermelon (palette-watermelon) | — | — | — | — | apple-green, apple-red, apple, avocado, bell-peppers, berries, cherry, citrus-twist, gingerbread-house, grapes, macaron, melon, pineapple, pizza, sakura, salad, spice-rack, steak, sushi, tropical-fruits, watermelon |
| gaming/minecraft (palette-minecraft), gaming/pacman (palette-pacman), gaming/superMarioBros (palette-super-mario-bros), gaming/tetris (palette-tetris) | — | — | — | — | minecraft, pacman, super-mario-bros, tetris |
| impact/bulletHit (palette-bullet-hit), impact/explosionDebris (palette-explosion-debris), impact/glassBurst (palette-glass-burst), impact/meteorImpact (palette-meteor-impact), impact/nuclearGlow (palette-nuclear-glow), impact/shockwaveBlast (palette-shockwave-blast), impact/splatterDark (palette-splatter-dark) | — | — | — | — | bullet-hit, explosion-debris, glass-burst, meteor-impact, nuclear-glow, shockwave-blast, splatter-dark |
| monochromatic/blues (palette-monochrome-blues), monochromatic/brown (palette-monochrome-brown), monochromatic/cyan (palette-monochrome-cyan), monochromatic/gold (palette-monochrome-gold), monochromatic/greens (palette-monochrome-greens), monochromatic/noir (palette-monochrome-noir), monochromatic/oranges (palette-monochrome-oranges), monochromatic/pinks (palette-monochrome-pinks), monochromatic/purples (palette-monochrome-purples), monochromatic/reds (palette-monochrome-reds), monochromatic/silver (palette-monochrome-silver), monochromatic/teal (palette-monochrome-teal), monochromatic/white (palette-monochrome-white), monochromatic/yellows (palette-monochrome-yellows) | — | — | — | — | monochrome-blues, monochrome-brown, monochrome-cyan, monochrome-gold, monochrome-greens, monochrome-noir, monochrome-oranges, monochrome-pinks, monochrome-purples, monochrome-reds, monochrome-silver, monochrome-teal, monochrome-white, monochrome-yellows |
| nature/autumnLeaves (palette-autumn-leaves), nature/cherryBlossom (palette-cherry-blossom), nature/dandelionSeeds (palette-dandelion-seeds), nature/earthyNature (palette-earthy-nature), nature/fireflies (palette-fireflies), nature/forestCanopy (palette-forest-canopy), nature/pollenAndSpores (palette-pollen-and-spores), nature/snowfall (palette-snowfall), nature/springBloom (palette-spring-bloom) | — | — | — | — | autumn-leaves, cherry-blossom, dandelion-seeds, earthy-nature, fireflies, forest-canopy, pollen-and-spores, snowfall, spring-bloom |
| optics/bokehCold (palette-bokeh-cold), optics/bokehGold (palette-bokeh-gold), optics/bokehPastel (palette-bokeh-pastel), optics/holographicShimmer (palette-holographic-shimmer), optics/laserScatter (palette-laser-scatter), optics/lensFlareDust (palette-lens-flare-dust), optics/prismSpectrum (palette-prism-spectrum) | — | — | — | — | bokeh-cold, bokeh-gold, bokeh-pastel, holographic-shimmer, laser-scatter, lens-flare-dust, prism-spectrum |
| pastel/cool (palette-pastel-cool), pastel/dream (palette-pastel-dream), pastel/mint (palette-pastel-mint), pastel/sunset (palette-pastel-sunset), pastel/warm (palette-pastel-warm) | — | — | — | — | pastel-cool, pastel-dream, pastel-mint, pastel-sunset, pastel-warm |
| space/auroraBorealis (palette-aurora-borealis), space/cosmicRadiation (palette-cosmic-radiation), space/darkMatter (palette-dark-matter), space/galaxyDust (palette-galaxy-dust), space/nebula (palette-nebula), space/portal (palette-portal), space/pulsar (palette-pulsar), space/solarWind (palette-solar-wind), space/supernova (palette-supernova) | — | — | — | — | aurora-borealis, cosmic-radiation, dark-matter, galaxy-dust, nebula, portal, pulsar, solar-wind, supernova |
| spectrum/acidPair (palette-acid-pair), spectrum/cmySecondaries (palette-cmy-secondaries), spectrum/dualityBlueYellow (palette-duality-blue-yellow), spectrum/dualityGreenMagenta (palette-duality-green-magenta), spectrum/dualityRedCyan (palette-duality-red-cyan), spectrum/fullSpectrum (palette-full-spectrum), spectrum/okabeItoAccessible (palette-okabe-ito-accessible), spectrum/prismScatter (palette-prism-scatter), spectrum/rainbow (palette-rainbow), spectrum/rgbPrimaries (palette-rgb-primaries) | — | — | — | — | acid-pair, cmy-secondaries, duality-blue-yellow, duality-green-magenta, duality-red-cyan, full-spectrum, okabe-ito-accessible, prism-scatter, rainbow, rgb-primaries |
| tech/crtPhosphor (palette-crt-phosphor), tech/glitch (palette-glitch), tech/hologram (palette-hologram), tech/lofiWarm (palette-lofi-warm), tech/matrixRain (palette-matrix-rain), tech/neonCity (palette-neon-city), tech/networkNodes (palette-network-nodes), tech/plasmaArc (palette-plasma-arc), tech/vaporwave (palette-vaporwave) | — | — | — | — | crt-phosphor, glitch, hologram, lofi-warm, matrix-rain, neon-city, network-nodes, plasma-arc, vaporwave |
| vibrant/default (palette-vibrant), vibrant/electric (palette-vibrant-electric), vibrant/neon (palette-vibrant-neon), vibrant/retro (palette-vibrant-retro), vibrant/tropical (palette-vibrant-tropical) | — | — | — | — | vibrant, vibrant-electric, vibrant-neon, vibrant-retro, vibrant-tropical |
| water/deepOcean (palette-deep-ocean), water/default (palette-water), water/foamAndBubbles (palette-foam-and-bubbles), water/fogCoastal (palette-fog-coastal), water/inkInWater (palette-ink-in-water), water/lagoon (palette-lagoon), water/rain (palette-rain), water/risingBubbles (palette-rising-bubbles), water/splash (palette-water-splash) | — | — | — | — | deep-ocean, water, foam-and-bubbles, fog-coastal, ink-in-water, lagoon, rain, rising-bubbles, water-splash |

## Paths (14)

<!-- prettier-ignore -->
| Directory (published name; @tsparticles/ omitted) under `paths/` | Compiler triage | H (DOM-only) | P (propagated) | R (requires) | Registered IDs / extra exports / direct preset imports |
| --- | --- | --- | --- | --- | --- |
| branches (path-branches) | — | — | — | — | — |
| brownian (path-brownian) | — | — | — | — | — |
| curlNoise (path-curl-noise) | — | — | — | — | — |
| curves (path-curves) | — | — | — | — | — |
| fractalNoise (path-fractal-noise) | — | — | — | — | — |
| grid (path-grid) | — | — | — | — | — |
| levy (path-levy) | — | — | — | — | — |
| perlinNoise (path-perlin-noise) | — | — | — | — | — |
| polygon (path-polygon) | — | — | — | — | — |
| random (path-random) | — | — | — | — | — |
| simplexNoise (path-simplex-noise) | — | — | — | — | — |
| spiral (path-spiral) | — | — | — | — | — |
| svg (path-svg) | U=DOMParser,SVGPathElement; T=SVGPathElement | H=DOMParser,SVGPathElement,createElementNS,getAttribute,getPointAtLength,getTotalLength,parseFromString,querySelector,querySelectorAll,setAttribute | P=anonymous@SVGPathGenerator.ts:222:12,createSVGPaths,loadSVGFromString,safeDocument | — | — |
| zigzag (path-zig-zag) | — | — | — | — | — |

## Plugins (49)

<!-- prettier-ignore -->
| Directory (published name; @tsparticles/ omitted) under `plugins/` | Compiler triage | H (DOM-only) | P (propagated) | R (requires) | Registered IDs / extra exports / direct preset imports |
| --- | --- | --- | --- | --- | --- |
| absorbers (plugin-absorbers) | — | — | — | R=geometry,input | ./interaction,./interaction/lazy,./plugin,./plugin/lazy |
| backgroundMask (plugin-background-mask) | G=HTMLCanvasElement,HTMLImageElement,HTMLVideoElement,document; T=CanvasRenderingContext2D,Element,HTMLCanvasElement,HTMLImageElement,HTMLVideoElement | H=CanvasRenderingContext2D,Element,HTMLCanvasElement,HTMLImageElement,HTMLVideoElement,createElement,document,querySelector,src | P=#isSupportedMaskElement,#resolveMaskElement,safeDocument | — | — |
| blend (plugin-blend) | — | — | — | — | — |
| canvasMask (plugin-canvas-mask) | U=HTMLCanvasElement; T=CanvasRenderingContext2DSettings,HTMLCanvasElement | H=CanvasRenderingContext2DSettings,HTMLCanvasElement,querySelector | P=getImageData,getTextData,load,safeDocument | — | — |
| colors/hex (plugin-hex-color) | — | — | — | — | — |
| colors/hsl (plugin-hsl-color) | — | — | — | — | — |
| colors/hsv (plugin-hsv-color) | — | — | — | — | — |
| colors/hwb (plugin-hwb-color) | — | — | — | — | — |
| colors/lab (plugin-lab-color) | — | — | — | — | — |
| colors/lch (plugin-lch-color) | — | — | — | — | — |
| colors/named (plugin-named-color) | — | — | — | — | — |
| colors/oklab (plugin-oklab-color) | — | — | — | — | — |
| colors/oklch (plugin-oklch-color) | — | — | — | — | — |
| colors/rgb (plugin-rgb-color) | — | — | — | — | — |
| easings/back (plugin-easing-back) | — | — | — | — | — |
| easings/bounce (plugin-easing-bounce) | — | — | — | — | — |
| easings/circ (plugin-easing-circ) | — | — | — | — | — |
| easings/cubic (plugin-easing-cubic) | — | — | — | — | — |
| easings/elastic (plugin-easing-elastic) | — | — | — | — | — |
| easings/expo (plugin-easing-expo) | — | — | — | — | — |
| easings/gaussian (plugin-easing-gaussian) | — | — | — | — | — |
| easings/linear (plugin-easing-linear) | — | — | — | — | — |
| easings/quad (plugin-easing-quad) | — | — | — | — | — |
| easings/quart (plugin-easing-quart) | — | — | — | — | — |
| easings/quint (plugin-easing-quint) | — | — | — | — | — |
| easings/sigmoid (plugin-easing-sigmoid) | — | — | — | — | — |
| easings/sine (plugin-easing-sine) | — | — | — | — | — |
| easings/smoothstep (plugin-easing-smoothstep) | — | — | — | — | — |
| emitters (plugin-emitters) | U=MutationObserver,ResizeObserver; T=CanvasRenderingContext2DSettings,MutationObserver,ResizeObserver | H=CanvasRenderingContext2DSettings,MutationObserver,ResizeObserver,getBoundingClientRect,getElementById | P=#calcPosition,#calcSize,EmitterInstance,addEmitter,addEmitters,resize,safeDocument,update | R=geometry,input | ./interaction,./interaction/lazy,./plugin,./plugin/lazy |
| emittersShapes/canvas (plugin-emitters-shape-canvas) | T=HTMLCanvasElement,HTMLImageElement | H=HTMLCanvasElement,HTMLImageElement,querySelector,src | P=getImageData,getTextData,load,safeDocument | R=geometry,input | — |
| emittersShapes/circle (plugin-emitters-shape-circle) | — | — | — | R=geometry,input | — |
| emittersShapes/path (plugin-emitters-shape-path) | T=CanvasRenderingContext2D,CanvasRenderingContext2DSettings | H=CanvasRenderingContext2D,CanvasRenderingContext2DSettings,createElement | P=EmittersPathShape,safeDocument | R=geometry,input | — |
| emittersShapes/polygon (plugin-emitters-shape-polygon) | — | — | — | R=geometry,input | — |
| emittersShapes/square (plugin-emitters-shape-square) | — | — | — | R=geometry,input | — |
| exports/image (plugin-export-image) | T=HTMLCanvasElement; other=1 | H=HTMLCanvasElement,toBlob | — | — | — |
| exports/json (plugin-export-json) | — | — | — | — | — |
| exports/video (plugin-export-video) | U=MediaRecorder; G=MediaRecorder; T=BlobEvent,HTMLCanvasElement,MediaRecorder,MediaStream | H=BlobEvent,HTMLCanvasElement,MediaRecorder,MediaStream,captureStream,getTracks,stop | P=#exportVideo,ExportVideoPluginInstance,cleanup,finish,getVideoSupportedMimeTypes,isSupported | — | — |
| infection (plugin-infection) | — | — | — | R=geometry,input | — |
| interactivity (plugin-interactivity) | G=HTMLElement,IntersectionObserver,document; T=Document,HTMLCanvasElement,HTMLElement,IntersectionObserver,IntersectionObserverEntry,MouseEvent,Node,PointerEvent,TouchEvent,Window; other=6 | H=Document,HTMLCanvasElement,HTMLElement,IntersectionObserver,IntersectionObserverEntry,MouseEvent,Node,PointerEvent,TouchEvent,Window,changedTouches,clientX,clientY,document,getBoundingClientRect,identifier,isIntersecting,matches,offsetX,offsetY,parentElement,parentNode,pointerType,radiusX,radiusY,touches,unobserve | P=#intersectionManager,#manageInteractivityListeners,#manageListeners,#mouseTouchMove,#touchEnd,#touchEndClick,#touchStart,InteractionManager,InteractivityPluginInstance,addListeners,removeListeners,safeDocument,safeIntersectionObserver,startObserving,stopObserving | — | — |
| manualParticles (plugin-manual-particles) | — | — | — | — | — |
| motion (plugin-motion) | T=MediaQueryList | H=MediaQueryList,matches | P=#handleMotionChange,anonymous@MotionPluginInstance.ts:58:12,safeMatchMedia | — | — |
| move (plugin-move) | — | — | — | — | — |
| poisson (plugin-poisson-disc) | — | — | — | — | — |
| polygonMask (plugin-polygon-mask) | U=DOMParser; T=SVGElement,SVGGraphicsElement,SVGPoint,SVGRect,SVGUseElement,UIEvent; other=1 | H=DOMParser,SVGElement,SVGGraphicsElement,SVGPoint,SVGRect,SVGUseElement,UIEvent,createElementNS,createSVGMatrix,getAttribute,getElementsByTagName,getTotalLength,parseFromString | P=#createPath2D,#downloadSvgPath,#initRawData,#parseSvgPath,anonymous@PolygonMaskInstance.ts:214:12,safeDocument | — | — |
| responsive (plugin-responsive) | U=innerWidth,screen | H=availWidth,innerWidth,screen | — | — | — |
| sounds (plugin-sounds) | U=AudioContext; T=AudioBuffer,AudioBufferSourceNode,AudioContext,AudioScheduledSourceNode,GainNode,HTMLElement,HTMLImageElement,OscillatorNode | H=AudioBuffer,AudioBufferSourceNode,AudioContext,AudioScheduledSourceNode,GainNode,HTMLElement,HTMLImageElement,OscillatorNode,context,createBufferSource,createElement,createGain,createOscillator,cssText,currentTime,decodeAudioData,gain,linearRampToValueAtTime,loop,offsetLeft,offsetTop,offsetWidth,parentNode,remove,resume,setTargetAtTime,setValueAtTime,src,stop,userSelect,zIndex | P=#addBuffer,#addOscillator,#ensureVoiceCapacity,#getAudioContext,#mute,#playBuffer,#playFrequency,#playMuteSound,#playNoteValue,#removeAudioSource,#unmute,#updateMuteStatus,#updateVolume,SoundsPluginInstance,anonymous@SoundsPluginInstance.ts:305:10,anonymous@SoundsPluginInstance.ts:422:14,initImage,removeImage,safeDocument,setIconStyle,toggleMute,unmute,volumeDown,volumeUp | — | — |
| themes (plugin-themes) | T=MediaQueryList,MediaQueryListEvent | H=MediaQueryList,MediaQueryListEvent,matches | P=#handleThemeChange,safeMatchMedia | — | — |
| trail (plugin-trail) | T=HTMLImageElement; other=1 | H=HTMLImageElement,createElement,src | P=safeDocument | — | — |
| zoom (plugin-zoom) | T=Document,HTMLCanvasElement,HTMLElement,TouchEvent,WheelEvent | H=Document,HTMLCanvasElement,HTMLElement,TouchEvent,WheelEvent,clientX,clientY,ctrlKey,deltaY,getBoundingClientRect,metaKey,touches | P=#handleGestureChange,#handleGestureEnd,#handleGestureStart,#handleMouseWheel,#handleTouchZoom,#isEventInsideCanvas,#manageListeners,addListeners,removeListeners,safeDocument | — | — |

## Presets (22)

<!-- prettier-ignore -->
| Directory (published name; @tsparticles/ omitted) under `presets/` | Compiler triage | H (DOM-only) | P (propagated) | R (requires) | Registered IDs / extra exports / direct preset imports |
| --- | --- | --- | --- | --- | --- |
| ambient (preset-ambient) | — | — | — | — | ambient,@tsparticles/basic |
| bigCircles (preset-big-circles) | — | — | — | — | bigCircles,big-circles,@tsparticles/basic |
| bubbles (preset-bubbles) | — | — | — | R=geometry,input | bubbles,@tsparticles/basic,@tsparticles/plugin-emitters/plugin |
| confetti (preset-confetti) | — | — | — | R=geometry,input,media | confetti,@tsparticles/basic,@tsparticles/palette-confetti,@tsparticles/plugin-emitters/plugin,@tsparticles/plugin-motion,@tsparticles/shape-square,@tsparticles/updater-life,@tsparticles/updater-roll,@tsparticles/updater-rotate,@tsparticles/updater-tilt,@tsparticles/updater-wobble |
| confettiCannon (preset-confetti-cannon) | — | — | — | R=geometry,input,media | confettiCannon,confetti-cannon,@tsparticles/basic,@tsparticles/interaction-external-cannon,@tsparticles/palette-confetti,@tsparticles/plugin-interactivity,@tsparticles/plugin-motion,@tsparticles/shape-square,@tsparticles/updater-life,@tsparticles/updater-roll,@tsparticles/updater-rotate,@tsparticles/updater-tilt,@tsparticles/updater-wobble |
| confettiExplosions (preset-confetti-explosions) | — | — | — | R=geometry,input,media | confettiExplosions,confetti-explosions,@tsparticles/basic,@tsparticles/palette-confetti,@tsparticles/plugin-emitters/plugin,@tsparticles/plugin-motion,@tsparticles/shape-square,@tsparticles/updater-roll,@tsparticles/updater-rotate,@tsparticles/updater-tilt,@tsparticles/updater-wobble |
| confettiFalling (preset-confetti-falling) | — | — | — | R=media | confettiFalling,confetti-falling,@tsparticles/basic,@tsparticles/palette-confetti,@tsparticles/plugin-motion,@tsparticles/shape-square,@tsparticles/updater-roll,@tsparticles/updater-rotate,@tsparticles/updater-tilt,@tsparticles/updater-wobble |
| confettiParade (preset-confetti-parade) | — | — | — | R=geometry,input,media | confettiParade,confetti-parade,@tsparticles/basic,@tsparticles/palette-confetti,@tsparticles/plugin-emitters/plugin,@tsparticles/plugin-motion,@tsparticles/shape-square,@tsparticles/updater-life,@tsparticles/updater-roll,@tsparticles/updater-rotate,@tsparticles/updater-tilt,@tsparticles/updater-wobble |
| fire (preset-fire) | — | — | — | R=geometry,input | fire,@tsparticles/basic,@tsparticles/interaction-external-push,@tsparticles/plugin-interactivity |
| firefly (preset-firefly) | — | — | — | R=geometry,input | firefly,@tsparticles/basic,@tsparticles/interaction-external-trail,@tsparticles/plugin-interactivity,@tsparticles/updater-life |
| fireworks (preset-fireworks) | — | — | — | R=audio,geometry,input | fireworks,@tsparticles/basic,@tsparticles/effect-trail,@tsparticles/plugin-emitters-shape-square,@tsparticles/plugin-emitters/plugin,@tsparticles/plugin-sounds,@tsparticles/shape-line,@tsparticles/updater-destroy,@tsparticles/updater-life,@tsparticles/updater-rotate |
| fountain (preset-fountain) | — | — | — | R=geometry,input | fountain,@tsparticles/basic,@tsparticles/plugin-emitters/plugin,@tsparticles/plugin-trail,@tsparticles/updater-destroy |
| hyperspace (preset-hyperspace) | — | — | — | R=geometry,input | hyperspace,@tsparticles/basic,@tsparticles/plugin-emitters-shape-square,@tsparticles/plugin-emitters/plugin,@tsparticles/plugin-trail,@tsparticles/updater-life |
| links (preset-links) | — | — | — | R=geometry,input | links,@tsparticles/basic,@tsparticles/interaction-particles-links,@tsparticles/plugin-interactivity |
| matrix (preset-matrix) | — | — | — | — | matrix,@tsparticles/basic,@tsparticles/effect-shadow,@tsparticles/plugin-poisson-disc,@tsparticles/plugin-trail,@tsparticles/shape-matrix |
| meteors (preset-meteors) | — | — | — | R=geometry,input | meteors,@tsparticles/basic,@tsparticles/effect-trail,@tsparticles/plugin-emitters-shape-square,@tsparticles/plugin-emitters/plugin |
| party (preset-party) | — | — | — | R=geometry,input | party,@tsparticles/basic,@tsparticles/palette-confetti,@tsparticles/plugin-emitters-shape-square,@tsparticles/plugin-emitters/plugin,@tsparticles/shape-polygon,@tsparticles/shape-ribbon,@tsparticles/shape-square,@tsparticles/updater-roll,@tsparticles/updater-rotate,@tsparticles/updater-tilt,@tsparticles/updater-wobble |
| seaAnemone (preset-sea-anemone) | — | — | — | R=geometry,input | seaAnemone,@tsparticles/basic,@tsparticles/path-curves,@tsparticles/plugin-emitters/plugin,@tsparticles/plugin-trail |
| snow (preset-snow) | — | — | — | — | snow,@tsparticles/basic,@tsparticles/palette-snowfall,@tsparticles/updater-wobble |
| squares (preset-squares) | — | — | — | R=geometry,input | squares,@tsparticles/plugin-emitters/plugin,@tsparticles/plugin-hex-color,@tsparticles/shape-square,@tsparticles/updater-paint,@tsparticles/updater-rotate,@tsparticles/updater-size |
| stars (preset-stars) | — | — | — | — | stars,@tsparticles/basic |
| triangles (preset-triangles) | — | — | — | R=geometry,input | triangles,@tsparticles/basic,@tsparticles/interaction-particles-links,@tsparticles/plugin-interactivity |

## Shapes (21)

<!-- prettier-ignore -->
| Directory (published name; @tsparticles/ omitted) under `shapes/` | Compiler triage | H (DOM-only) | P (propagated) | R (requires) | Registered IDs / extra exports / direct preset imports |
| --- | --- | --- | --- | --- | --- |
| arrow (shape-arrow) | — | — | — | — | — |
| cards (shape-cards) | U=HTMLCanvasElement; T=CanvasRenderingContext2DSettings,HTMLCanvasElement | H=CanvasRenderingContext2DSettings,HTMLCanvasElement | P=drawRoundedCard | — | ./cards,./cards/lazy,./clubs,./clubs/lazy,./diamonds,./diamonds/lazy,./hearts,./hearts/lazy,./spades,./spades/lazy,./suits,./suits/lazy |
| circle (shape-circle) | — | — | — | — | — |
| cog (shape-cog) | — | — | — | — | — |
| emoji (shape-emoji) | U=HTMLCanvasElement; T=CanvasRenderingContext2DSettings,HTMLCanvasElement | H=CanvasRenderingContext2DSettings,HTMLCanvasElement | P=loadFont | — | — |
| gif (shape-gif) | T=CanvasRenderingContext2DSettings | H=CanvasRenderingContext2DSettings | — | — | — |
| heart (shape-heart) | — | — | — | — | — |
| image (shape-image) | U=Image; T=HTMLImageElement | H=HTMLImageElement,Image,src | — | — | — |
| infinity (shape-infinity) | — | — | — | — | — |
| line (shape-line) | — | — | — | — | — |
| matrix (shape-matrix) | — | — | — | — | — |
| path (shape-path) | — | — | — | — | — |
| polygon (shape-polygon) | — | — | — | — | — |
| ribbon (shape-ribbon) | — | — | — | — | — |
| rounded-polygon (shape-rounded-polygon) | — | — | — | — | — |
| rounded-rect (shape-rounded-rect) | — | — | — | — | — |
| spiral (shape-spiral) | — | — | — | — | — |
| square (shape-square) | — | — | — | — | — |
| squircle (shape-squircle) | — | — | — | — | — |
| star (shape-star) | — | — | — | — | — |
| text (shape-text) | — | — | P=loadFont | — | — |

## Updaters (14)

<!-- prettier-ignore -->
| Directory (published name; @tsparticles/ omitted) under `updaters/` | Compiler triage | H (DOM-only) | P (propagated) | R (requires) | Registered IDs / extra exports / direct preset imports |
| --- | --- | --- | --- | --- | --- |
| colorTransitions (updater-color-transitions) | — | — | — | — | — |
| destroy (updater-destroy) | — | — | — | — | — |
| gradient (updater-gradient) | — | — | — | — | — |
| life (updater-life) | — | — | — | — | — |
| opacity (updater-opacity) | — | — | — | — | — |
| orbit (updater-orbit) | — | — | — | — | — |
| outModes (updater-out-modes) | — | — | — | — | — |
| paint (updater-paint) | — | — | — | — | — |
| roll (updater-roll) | — | — | — | — | — |
| rotate (updater-rotate) | — | — | — | — | — |
| size (updater-size) | — | — | — | — | — |
| tilt (updater-tilt) | — | — | — | — | — |
| twinkle (updater-twinkle) | — | — | — | — | — |
| wobble (updater-wobble) | — | — | — | — | — |

## Utils (9)

<!-- prettier-ignore -->
| Directory (published name; @tsparticles/ omitted) under `utils/` | Compiler triage | H (DOM-only) | P (propagated) | R (requires) | Registered IDs / extra exports / direct preset imports |
| --- | --- | --- | --- | --- | --- |
| animationUtils (animation-utils) | — | — | — | — | — |
| canvasUtils (canvas-utils) | U=Image; T=CanvasRenderingContext2D,CanvasRenderingContext2DSettings | H=CanvasRenderingContext2D,CanvasRenderingContext2DSettings,Image,createElement,crossOrigin,src | P=safeDocument | — | — |
| configs (configs) | T=CanvasRenderingContext2D | H=CanvasRenderingContext2D | — | — | — |
| fractalNoise (fractal-noise) | — | — | — | — | — |
| noiseField (noise-field) | — | — | — | — | — |
| pathUtils (path-utils) | — | — | — | — | — |
| perlinNoise (perlin-noise) | — | — | — | — | — |
| simplexNoise (simplex-noise) | — | — | — | — | — |
| smoothValueNoise (smooth-value-noise) | — | — | — | — | — |

<!-- worker-audit:end -->

## Reconciliation outside the runtime table

Reconcile manifests and exports at the implementation revision. Exercise unused and activated options, nested presets/loaders and late resources. Utilities require tests through their consumers: animation min/max/reset, canvas pixel/alpha/color space and font/image readiness, fixed-seed fractal/Perlin/simplex samples and path motion, noise-field vectors across frames/reseed/independent containers, smooth value noise at cell boundaries, path-segment drawing, and all exported config IDs. Foundation requires factory, independent engine/scheduler, rollback, event and public type tests. See [ledger](WORKER-WORKSPACE-LEDGER.md) for generated applications, wrappers and tooling.
