# Bundle: Particles

`@tsparticles/particles` provides a simplified API for creating interactive particle backgrounds. A richer alternative to `@tsparticles/basic` with a dedicated API instead of manual engine configuration.

## Included features

**Shapes:** circle (from basic)

**Internal plugins:** interactivity (links, collisions)

**Interactions:** links (particle connections), collisions

**API:** `particles(options)` or `particles(canvasId, options)`

## Worker管理シーン

簡易オプションには`worker?: boolean`（デフォルト: `true`）が含まれます。利用可能な場合は同梱Workerを自動的に使用し、利用できない場合はローカル描画にフォールバックします。ローカル描画を強制するには`worker: false`を指定してください。高度な利用向けにWorkerエントリーポイントも公開されています。[Workerガイド](/guide/worker-support)をご覧ください。

## When to use

- Particle background for a website
- Background with particle links (node-style effect)
- You don't want to configure the engine manually

## Installation

### npm/pnpm/yarn

```bash
pnpm add @tsparticles/particles
```

```ts
import { createEngine } from "@tsparticles/engine";
import { createParticles } from "@tsparticles/particles";
const particles = createParticles(createEngine());

// Background with links
await particles({
  count: 120,
  links: true,
  color: "#ffffff",
  linksColor: "#00d8ff",
  radius: 3,
  speed: 2,
  opacity: 0.8,
});

// On a specific canvas
await particles("my-canvas", {
  count: 80,
  shape: ["circle", "square"],
  links: true,
});

// With custom colors
await particles({
  count: 100,
  color: ["#ff6b6b", "#4ecdc4", "#45b7d1"],
  links: false,
});
```

### CDN (script tag)

```html
<script src="https://cdn.jsdelivr.net/npm/@tsparticles/particles@4/tsparticles.particles.bundle.min.js"></script>
<script>
  particles({
    radius: 3,
    speed: 2,
    opacity: 0.8,
    links: true,
    linksWidth: 140,
    color: "#ffffff",
    linksColor: "#00d8ff",
  });
</script>
```

### Main parameters

| Parameter    | Type               | Default    | Description         |
| ------------ | ------------------ | ---------- | ------------------- |
| `count`      | number             | 50         | Number of particles |
| `radius`     | number             | 3          | Particle radius     |
| `speed`      | number             | 2          | Movement speed      |
| `opacity`    | number             | 0.8        | Opacity (0-1)       |
| `color`      | string \| string[] | "#ffffff"  | Particle color(s)   |
| `links`      | boolean            | false      | Show links          |
| `linksColor` | string             | "#ffffff"  | Link color          |
| `linksWidth` | number             | 1          | Link thickness      |
| `shape`      | string[]           | ["circle"] | Particle shapes     |

## Common mistakes

- Thinking `tsParticles` is exported by `@tsparticles/particles` — it is not.
- Reusing the same canvas ID unintentionally.
- Expecting advanced shapes (stars, polygons) — the particles bundle is based on basic and only uses circles.

## See also

- [Bundle overview](/guide/bundles)
- [Getting started](/guide/getting-started)
