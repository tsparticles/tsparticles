# Bundle: Confetti

`@tsparticles/confetti` provides a simplified API for creating confetti effects with a single function call. No need to interact with `tsParticles` directly.

## Included features

**Shapes:** circle, heart, cards (French suits: hearts, diamonds, clubs, spades), emoji, images, polygon, square, star

**Internal plugins:** emitters, motion (respects user's reduced motion preference)

**Updaters:** life, roll, rotate, tilt, wobble

**API:** `confetti(options)` or `confetti(canvasId, options)`

## Worker管理シーン

簡易オプションには`worker?: boolean`（デフォルト: `true`）が含まれます。利用可能な場合は同梱Workerを自動的に使用し、利用できない場合はローカル描画にフォールバックします。ローカル描画を強制するには`worker: false`を指定してください。高度な利用向けにWorkerエントリーポイントも公開されています。[Workerガイド](/guide/worker-support)をご覧ください。

## When to use

- "Congratulations!" or "Happy Birthday!" button
- Quick celebration effect
- You don't want to configure the engine manually

## Installation

### npm/pnpm/yarn

```bash
pnpm add @tsparticles/confetti
```

```ts
import { createEngine } from "@tsparticles/engine";
import { createConfetti } from "@tsparticles/confetti";
const confetti = createConfetti(createEngine());

// Basic effect
await confetti({
  count: 100,
  spread: 70,
  position: { x: 50, y: 50 },
});

// On a specific canvas
await confetti("my-canvas-id", {
  count: 50,
  angle: 90,
  spread: 45,
  colors: ["#ff0000", "#00ff00", "#0000ff"],
});
```

### CDN (script tag)

```html
<script src="https://cdn.jsdelivr.net/npm/@tsparticles/confetti@4/tsparticles.confetti.bundle.min.js"></script>
<script>
  confetti({
    count: 100,
    spread: 70,
    colors: ["#bb0000", "#ffffff"],
  });
</script>
```

### Main parameters

| Parameter       | Type     | Default    | Description                                          |
| --------------- | -------- | ---------- | ---------------------------------------------------- |
| `count`         | number   | 50         | Number of confetti pieces                            |
| `spread`        | number   | 60         | Spread angle (degrees)                               |
| `angle`         | number   | 90         | Direction (degrees, 90 = down)                       |
| `startVelocity` | number   | 30         | Initial velocity                                     |
| `colors`        | string[] | —          | Confetti colors                                      |
| `position`      | { x, y } | { 50, 50 } | Position in percent                                  |
| `drift`         | number   | 0          | Horizontal drift                                     |
| `shapes`        | string[] | —          | Shapes: "circle", "heart", "square", "star", "cards" |

## Common mistakes

- Thinking `tsParticles` is exported by `@tsparticles/confetti` — it is not.
- Reusing the same canvas ID unintentionally.
- Calling `confetti` in a loop without managing performance — use a reasonable interval or stop the animation when done.

## See also

- [Bundle overview](/guide/bundles)
- [Fireworks bundle](/guide/bundles-fireworks)
