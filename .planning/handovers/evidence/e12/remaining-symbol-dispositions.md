# Per-symbol E12 disposition for the baseline unresolved set

Captured 2026-11-29. This table expands all 91 rows labelled `unresolved` in
[`symbol-classification.md`](symbol-classification.md). “Baseline” columns retain
the original source inventory counts (total imports, type-only, value); they do
not represent current dependency counts. Current locations are a fresh scan of
repository TS/JS source, excluding generated output, dependencies, and archived
`.planning/` snapshots. Locations point to the import declaration (`path:line`).
Current core references identify consumers that have migrated to core; current
engine references are separately attributed to tests, composers/wrappers, or
generator scaffolds. This is source evidence, not a build result.

## Summary

- Current scan covers 9801 TS/JS source files. It found 56 of these names imported from engine and 5 imported from core; totals can overlap.
- Current direct engine locations for this set are in `utils/tests` and approved bundle/wrapper consumers. The generic/export plugin and color-manager/path generator templates now use core or local structural contracts; see the generator coverage below.
- Three historical references are in archived E7 source snapshots. They are listed by path and excluded from the current source scan.
- A name absent from both current import columns is not a reason to add it to core. Its old consumer may have moved to a differently named core/local contract or disappeared; this table only claims no current same-name package import.

## Generator migration status

**Resolved in source.** `cli/commands/create-utils/src/create-project.ts` now emits core or local contracts for generic/export/color-manager/path templates. The static create-plugin scaffold at `cli/commands/create/files/create-plugin/src/plugin.ts` uses `ISourceOptions` from core and a local structural plugin interface. The static boundary checker scans the create-plugin scaffold, and `cli/commands/create-utils/tests/template-utils.test.ts` asserts generated generic/export plugin source and manifests use core with no direct engine dependency. Static assertions/checker are present; no test/build result is claimed here.

## Symbol table

| Symbol | Baseline uses | Type-only | Value | Current engine imports | Current core imports | Disposition |
| --- | ---: | ---: | ---: | --- | --- | --- |
| `addErrorMessages` | 17 | 0 | 17 | utils/tests/src/tests/ErrorMessages.ts:1 | — | engine test; accepted consumer location(s), see paths. |
| `alterHsl` | 1 | 0 | 1 | utils/tests/src/tests/EngineUtils.ts:2 | — | engine test; accepted consumer location(s), see paths. |
| `alterOklch` | 1 | 0 | 1 | — | — | No current named engine/core import; baseline-only name, no API move implied. |
| `AlterType` | 3 | 0 | 3 | utils/tests/src/tests/EngineUtils.ts:2 | — | engine test; accepted consumer location(s), see paths. |
| `areBoundsInside` | 1 | 0 | 1 | utils/tests/src/tests/Utils.ts:2 | — | engine test; accepted consumer location(s), see paths. |
| `Background` | 2 | 0 | 2 | utils/tests/src/tests/Background.ts:2; utils/tests/src/tests/OptionsLoad.ts:2 | — | engine test; accepted consumer location(s), see paths. |
| `calcExactPositionOrRandomFromSize` | 2 | 0 | 2 | utils/tests/src/tests/EngineUtils.ts:2; utils/tests/src/tests/Particle.ts:2 | — | engine test; accepted consumer location(s), see paths. |
| `calcPositionFromSize` | 1 | 0 | 1 | utils/tests/src/tests/EngineUtils.ts:2 | — | engine test; accepted consumer location(s), see paths. |
| `calcPositionOrRandomFromSize` | 2 | 0 | 2 | utils/tests/src/tests/EngineUtils.ts:2 | — | engine test; accepted consumer location(s), see paths. |
| `calcPositionOrRandomFromSizeRanged` | 3 | 0 | 3 | utils/tests/src/tests/EngineUtils.ts:2 | — | engine test; accepted consumer location(s), see paths. |
| `calculateBounds` | 4 | 0 | 4 | utils/tests/src/tests/Utils.ts:2 | — | engine test; accepted consumer location(s), see paths. |
| `circleBounceDataFromParticle` | 2 | 0 | 2 | — | — | No current named engine/core import; baseline-only name, no API move implied. |
| `colorMixOklch` | 1 | 0 | 1 | utils/tests/src/tests/EngineUtils.ts:2 | — | engine test; accepted consumer location(s), see paths. |
| `colorToRgb` | 1 | 0 | 1 | utils/tests/src/tests/ColorUtils.ts:2 | — | engine test; accepted consumer location(s), see paths. |
| `CustomEventListener` | 1 | 1 | 0 | utils/tests/src/tests/PublicEngineContracts.ts:2 | — | engine test; accepted consumer location(s), see paths. |
| `decayOffset` | 1 | 0 | 1 | — | — | No current named engine/core import; baseline-only name, no API move implied. |
| `defaultAngle` | 2 | 0 | 2 | — | — | No current named engine/core import; baseline-only name, no API move implied. |
| `defaultCompositeValue` | 1 | 0 | 1 | — | — | No current named engine/core import; baseline-only name, no API move implied. |
| `defaultFps` | 3 | 0 | 3 | bundles/confetti/src/utils.ts:1; utils/tests/src/tests/MoveTiming.ts:2 | — | engine composer/application / engine test; accepted consumer location(s), see paths. |
| `defaultOpacity` | 2 | 0 | 2 | — | plugins/emitters/src/EmitterInstance.ts:1 | Core import in current extension source; not an outstanding engine edge. |
| `defaultRatio` | 2 | 0 | 2 | — | — | No current named engine/core import; baseline-only name, no API move implied. |
| `defaultTransform` | 3 | 0 | 3 | utils/tests/src/tests/Effects.ts:2 | — | engine test; accepted consumer location(s), see paths. |
| `defaultZoom` | 2 | 0 | 2 | — | — | No current named engine/core import; baseline-only name, no API move implied. |
| `DrawLayer` | 4 | 0 | 4 | — | — | No current named engine/core import; baseline-only name, no API move implied. |
| `empty` | 1 | 0 | 1 | — | — | No current named engine/core import; baseline-only name, no API move implied. |
| `ErrorCodes` | 1 | 0 | 1 | utils/tests/src/tests/ErrorMessages.ts:1 | — | engine test; accepted consumer location(s), see paths. |
| `ExportResult` | 3 | 3 | 0 | — | — | No current named engine/core import; baseline-only name, no API move implied. |
| `Fill` | 2 | 0 | 2 | utils/tests/src/tests/OptionsLoad.ts:2 | — | engine test; accepted consumer location(s), see paths. |
| `FullScreen` | 1 | 0 | 1 | utils/tests/src/tests/OptionsLoad.ts:2 | — | engine test; accepted consumer location(s), see paths. |
| `GenericInitializer` | 2 | 2 | 0 | — | — | No current named engine/core import; baseline-only name, no API move implied. |
| `getErrorMessage` | 13 | 0 | 13 | utils/tests/src/tests/ErrorMessages.ts:1 | — | engine test; accepted consumer location(s), see paths. |
| `getItemMapFromInitializer` | 1 | 0 | 1 | — | — | No current named engine/core import; baseline-only name, no API move implied. |
| `getItemsFromInitializer` | 1 | 0 | 1 | — (archived: .planning/handovers/evidence/e7/baseline/InteractionManager.e6.ts:6) | — | Archived E7 source snapshot only; not current package source. |
| `getOklchFromAnimation` | 1 | 0 | 1 | — | — | No current named engine/core import; baseline-only name, no API move implied. |
| `getParticleBaseVelocity` | 2 | 0 | 2 | utils/tests/src/tests/EngineUtils.ts:2; utils/tests/src/tests/Utils.ts:2 | — | engine test; accepted consumer location(s), see paths. |
| `getParticleDirectionAngle` | 1 | 0 | 1 | utils/tests/src/tests/EngineUtils.ts:2 | — | engine test; accepted consumer location(s), see paths. |
| `getRandom` | 1 | 0 | 1 | utils/tests/src/tests/Particles.ts:2 | — | engine test; accepted consumer location(s), see paths. |
| `getRandomInRange` | 3 | 0 | 3 | utils/tests/src/tests/EngineUtils.ts:2 | — | engine test; accepted consumer location(s), see paths. |
| `HDROptions` | 2 | 0 | 2 | utils/tests/src/tests/HDROptions.ts:2; utils/tests/src/tests/OptionsLoad.ts:2 | — | engine test; accepted consumer location(s), see paths. |
| `hypot` | 4 | 0 | 4 | utils/tests/src/tests/EngineUtils.ts:2 | — | engine test; accepted consumer location(s), see paths. |
| `IBounds` | 4 | 4 | 0 | — | — | No current named engine/core import; baseline-only name, no API move implied. |
| `IContainerPlugin` | 49 | 49 | 0 | utils/tests/src/tests/ParticlesPhases.ts:2 | — | engine test; accepted consumer location(s), see paths. |
| `IDimensionWithMode` | 1 | 1 | 0 | — | — | No current named engine/core import; baseline-only name, no API move implied. |
| `ILogger` | 3 | 3 | 0 | — | — | No current named engine/core import; baseline-only name, no API move implied. |
| `IMouseData` | 3 | 3 | 0 | utils/tests/src/tests/Absorbers.ts:3; utils/tests/src/tests/AbsorbersSplit.ts:11; utils/tests/src/tests/Emitters.ts:2 | — | engine test; accepted consumer location(s), see paths. |
| `IParticleCanvasBoundsData` | 2 | 2 | 0 | — | — | No current named engine/core import; baseline-only name, no API move implied. |
| `IParticleModifier` | 2 | 2 | 0 | — | — | No current named engine/core import; baseline-only name, no API move implied. |
| `IParticleRetinaProps` | 1 | 1 | 0 | — | — | No current named engine/core import; baseline-only name, no API move implied. |
| `IParticleTransformValues` | 2 | 2 | 0 | — | — | No current named engine/core import; baseline-only name, no API move implied. |
| `IParticleUpdater` | 16 | 16 | 0 | utils/tests/src/tests/Particles.ts:2; utils/tests/src/tests/ParticlesEvents.ts:2; utils/tests/src/tests/ParticlesPhases.ts:2 | — | engine test; accepted consumer location(s), see paths. |
| `IPlugin` | 28 | 28 | 0 | utils/tests/src/tests/ContainerLifecycle.ts:2; utils/tests/src/tests/LoadOrdering.ts:1; utils/tests/src/tests/ParticlesEvents.ts:2; utils/tests/src/tests/PublicEngineContracts.ts:2 | — | engine test; accepted consumer location(s), see paths. |
| `IRandomPositionData` | 1 | 1 | 0 | utils/tests/src/tests/Emitters.ts:2 | — | engine test; accepted consumer location(s), see paths. |
| `IRangedCoordinates` | 4 | 4 | 0 | — | plugins/absorbers/src/Options/Classes/Absorber.ts:1 | Core import in current extension source; not an outstanding engine edge. |
| `isArray` | 14 | 0 | 14 | bundles/confetti/src/ConfettiOptions.ts:1; bundles/fireworks/src/FireworkOptions.ts:1; bundles/ribbons/src/RibbonsOptions.ts:1 | interactions/external/bubble/src/Options/Classes/BubbleBase.ts:1 | Core consumer exists; remaining engine import is listed (test/composer compatibility). |
| `isEnumValue` | 1 | 0 | 1 | — | — | No current named engine/core import; baseline-only name, no API move implied. |
| `isObject` | 3 | 0 | 3 | — | — | No current named engine/core import; baseline-only name, no API move implied. |
| `isPointInside` | 4 | 0 | 4 | utils/tests/src/tests/Utils.ts:2 | — | engine test; accepted consumer location(s), see paths. |
| `loadParticlesOptions` | 1 | 0 | 1 | — | — | No current named engine/core import; baseline-only name, no API move implied. |
| `manageListener` | 3 | 0 | 3 | — (archived: .planning/handovers/evidence/e7/baseline/InteractivityEventListeners.e6.ts:7) | — | Archived E7 source snapshot only; not current package source. |
| `minCount` | 3 | 0 | 3 | — | — | No current named engine/core import; baseline-only name, no API move implied. |
| `minDistance` | 2 | 0 | 2 | — | — | No current named engine/core import; baseline-only name, no API move implied. |
| `minVelocity` | 8 | 0 | 8 | — | interactions/external/bounce/src/Utils.ts:1 | Core import in current extension source; not an outstanding engine edge. |
| `mix` | 2 | 0 | 2 | utils/tests/src/tests/EngineUtils.ts:2; utils/tests/src/tests/Utils.ts:2 | — | engine test; accepted consumer location(s), see paths. |
| `Move` | 2 | 1 | 1 | utils/tests/src/tests/OptionsLoad.ts:2 | — | engine test; accepted consumer location(s), see paths. |
| `MoveAngle` | 1 | 0 | 1 | utils/tests/src/tests/OptionsLoad.ts:2 | — | engine test; accepted consumer location(s), see paths. |
| `MoveCenter` | 1 | 0 | 1 | utils/tests/src/tests/OptionsLoad.ts:2 | — | engine test; accepted consumer location(s), see paths. |
| `MoveGravity` | 1 | 0 | 1 | utils/tests/src/tests/OptionsLoad.ts:2 | — | engine test; accepted consumer location(s), see paths. |
| `MovePath` | 1 | 0 | 1 | utils/tests/src/tests/OptionsLoad.ts:2 | — | engine test; accepted consumer location(s), see paths. |
| `Options` | 20 | 20 | 0 | utils/tests/src/tests/PublicEngineContracts.ts:2; wrappers/ember/addon/modifiers/particles.ts:1 | — | engine composer/application / engine test; accepted consumer location(s), see paths. |
| `OutModeDirection` | 14 | 4 | 10 | utils/tests/src/tests/Effects.ts:2; utils/tests/src/tests/Particle.ts:2; utils/tests/src/tests/Utils.ts:2 | — | engine test; accepted consumer location(s), see paths. |
| `OutModes` | 2 | 1 | 1 | utils/tests/src/tests/OptionsLoad.ts:2 | — | engine test; accepted consumer location(s), see paths. |
| `Paint` | 3 | 1 | 2 | utils/tests/src/tests/OptionsLoad.ts:2 | — | engine test; accepted consumer location(s), see paths. |
| `ParticleOutType` | 2 | 0 | 2 | — | — | No current named engine/core import; baseline-only name, no API move implied. |
| `ParticlesBounce` | 2 | 0 | 2 | utils/tests/src/tests/OptionsLoad.ts:2 | — | engine test; accepted consumer location(s), see paths. |
| `ParticlesBounceFactor` | 1 | 0 | 1 | utils/tests/src/tests/OptionsLoad.ts:2 | — | engine test; accepted consumer location(s), see paths. |
| `ParticlesDensity` | 1 | 0 | 1 | utils/tests/src/tests/OptionsLoad.ts:2 | — | engine test; accepted consumer location(s), see paths. |
| `ParticlesNumber` | 1 | 0 | 1 | utils/tests/src/tests/OptionsLoad.ts:2 | — | engine test; accepted consumer location(s), see paths. |
| `ParticlesNumberLimit` | 1 | 0 | 1 | utils/tests/src/tests/OptionsLoad.ts:2 | — | engine test; accepted consumer location(s), see paths. |
| `ParticlesOptions` | 15 | 15 | 0 | — | — | No current named engine/core import; baseline-only name, no API move implied. |
| `randomInRangeValue` | 9 | 0 | 9 | utils/tests/src/tests/EngineUtils.ts:2; utils/tests/src/tests/Utils.ts:2 | — | engine test; accepted consumer location(s), see paths. |
| `ResizeEvent` | 1 | 0 | 1 | utils/tests/src/tests/OptionsLoad.ts:2 | — | engine test; accepted consumer location(s), see paths. |
| `rgbToHsl` | 1 | 0 | 1 | utils/tests/src/tests/EngineUtils.ts:2 | — | engine test; accepted consumer location(s), see paths. |
| `Shape` | 1 | 0 | 1 | utils/tests/src/tests/OptionsLoad.ts:2 | — | engine test; accepted consumer location(s), see paths. |
| `Spin` | 1 | 0 | 1 | utils/tests/src/tests/OptionsLoad.ts:2 | — | engine test; accepted consumer location(s), see paths. |
| `stringToAlpha` | 2 | 0 | 2 | utils/tests/src/tests/ColorUtils.ts:2 | — | engine test; accepted consumer location(s), see paths. |
| `stringToRgb` | 1 | 0 | 1 | utils/tests/src/tests/ColorUtils.ts:2 | — | engine test; accepted consumer location(s), see paths. |
| `Stroke` | 2 | 0 | 2 | utils/tests/src/tests/OptionsLoad.ts:2 | — | engine test; accepted consumer location(s), see paths. |
| `threeQuarter` | 1 | 0 | 1 | — | — | No current named engine/core import; baseline-only name, no API move implied. |
| `triple` | 1 | 0 | 1 | — | shapes/cards/src/utils.ts:1 | Core import in current extension source; not an outstanding engine edge. |
| `visibilityChangeEvent` | 1 | 0 | 1 | — (archived: .planning/handovers/evidence/e7/baseline/InteractivityEventListeners.e6.ts:9) | — | Archived E7 source snapshot only; not current package source. |
| `ZIndex` | 1 | 0 | 1 | utils/tests/src/tests/OptionsLoad.ts:2 | — | engine test; accepted consumer location(s), see paths. |

Archived references verified against the E7 snapshot files:

- `getItemsFromInitializer` — `.planning/handovers/evidence/e7/baseline/InteractionManager.e6.ts:6`.
- `manageListener` — `.planning/handovers/evidence/e7/baseline/InteractivityEventListeners.e6.ts:7`.
- `visibilityChangeEvent` — `.planning/handovers/evidence/e7/baseline/InteractivityEventListeners.e6.ts:9`.

The former “outstanding generator/API migration” in the prior version of this
report is resolved in the current source. `IPlugin` and `IContainerPlugin` are
kept as narrow local scaffold interfaces; `IPlugin`/`IContainerPlugin` do not
need to become core exports solely to create generated integrations. The
checker and generator tests now guard this contract. The remaining direct engine
imports listed in this table are intentional engine tests or composer/application
consumers. Nx affected-set/hash comparison, generated project builds, and
output-size/runtime acceptance remain separate E12 checks.
