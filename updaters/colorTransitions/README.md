[![banner](https://particles.js.org/images/banner3.png)](https://particles.js.org)

# @tsparticles/updater-color-transitions

tsParticles updater for transitioning particle colors across their lifetime with configurable color stops.

## How to use it

### CDN / Vanilla / jQuery

The classic script exposes `tsParticles.loadColorTransitionsUpdater`, which loads the updater into an engine instance.

```javascript
await tsParticles.loadColorTransitionsUpdater(engine);
```

### Bundle

The updater can be added to any bundle package using its exported `loadColorTransitionsUpdater` function.

## Options

The updater adds a `colorTransitions` property to the particles options, with a `lifetime` section driving the color
through finite particle life progress when available. The life updater is optional. Without a finite life clock,
the updater advances its own elapsed frame time, using `lifetime.duration` or a default duration of one second.
With sync enabled, progress ends at the final stop. With sync disabled, each particle starts at a random phase, wraps
through the stops, and ends at that same phase. Particles pause their transition while spawning.

The `lifetime.stops` list applies to both the fill and the stroke colors, matching how a single `paint` color applies
to both channels. Random stop colors resolve once, so fill and stroke transition through the same colors. A channel
can override the shared stops with its own `lifetime.fill.stops` or `lifetime.stroke.stops` list; a channel without
stops of its own (or with an empty list) falls back to the shared stops. An optional `lifetime.duration` (in seconds,
like the life options) rescales the transition progress: a shorter value completes
the transition earlier in each life cycle, and the transition restarts with each finite life cycle or when the particle is initialized again.

```javascript
import { createEngine } from "@tsparticles/engine";
import { loadSlim } from "@tsparticles/slim"; // includes the life updater
import { loadColorTransitionsUpdater } from "@tsparticles/updater-color-transitions";

const engine = createEngine();

await loadSlim(engine);
await loadColorTransitionsUpdater(engine);

const options = {
  particles: {
    life: {
      duration: { sync: true, value: 5 }, // seconds; optional, the transition can also run without the life updater
      count: -1, // -1: particles respawn and the transition restarts
    },
    colorTransitions: {
      lifetime: {
        enable: true,
        sync: true, // when false, every particle starts the transition at a random progress
        stops: [
          { offset: 0, value: "#ffff00" }, // particles spawn bright yellow
          { offset: 0.5, value: "#ff0000" }, // and turn red at half of their life
          { offset: 1, value: "#000000" }, // fading to black when their life ends
        ],
        stroke: {
          stops: [
            { offset: 0, value: "#ffffff" }, // the stroke uses its own transition instead,
            { offset: 1, value: "#ff00ff" }, // from white to magenta
          ],
        },
      },
    },
  },
};

await engine.load({ options });
```

This is useful for effects like burning fire (yellow to red to black) or fading sparkles.

Stops are resolved and interpolated in OKLCH, including their alpha. The engine renders these colors through the same
path for SDR and HDR. Connect gradients and links using `"mid"` read the transition colors. Bubble and roll modifiers
can override the displayed color, and fill and stroke opacity multiply the overall particle opacity and the stop alpha.

## Reporting Issues and Contributing

Refer to the [contributing guidelines](https://github.com/tsparticles/tsparticles/blob/main/CONTRIBUTING.md).
