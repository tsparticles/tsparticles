# Managed Worker Support

Managed worker scenes move the particle engine and simulation into a dedicated module worker. Direct `Engine.load(...)` calls remain local and DOM-rendered.

Install `@tsparticles/worker` in addition to the bundle you use:

```shell
npm install @tsparticles/worker
```

## Basic managed scene

The `?worker&url` import below is Vite-specific and produces a bundled module-worker URL.
Projects using other bundlers should use their bundler's supported approach for obtaining the
same bundled worker URL and pass it to `createBasicWorkerProfile`.

```ts
import { createEngine } from "@tsparticles/engine";
import { createSceneHost } from "@tsparticles/worker/host";
import { loadBasic } from "@tsparticles/basic";
import { createBasicWorkerProfile } from "@tsparticles/basic/worker-profile";
// Vite-specific: ?worker&url emits a bundled module-worker URL.
import particlesWorkerUrl from "./particles.worker.ts?worker&url";

const engine = createEngine();
await loadBasic(engine);

const host = createSceneHost({
  engine,
  profile: createBasicWorkerProfile(particlesWorkerUrl),
});

const canvas = document.querySelector("canvas");

if (!canvas) {
  throw new Error("Canvas element not found");
}

const scene = await host.load({
  id: "tsparticles",
  element: canvas,
  options: {
    worker: true,
    particles: { number: { value: 80 } },
  },
});

if (!scene) {
  throw new Error("Scene could not be created");
}

await scene.pause();
await scene.play();
```

The returned value is a `Container` for local fallback, a `WorkerSceneHandle` for managed worker rendering, or `undefined` if the load was superseded or worker attachment failed after canvas transfer. Use `isWorkerSceneHandle` when the API must distinguish them.

For teardown, call `await scene.destroy()` from a page-unload or framework component-unmount handler.

## Worker entry

```ts
// particles.worker.ts
import { installWorkerRuntime } from "@tsparticles/worker/worker";
import { loadBasic } from "@tsparticles/basic";

installWorkerRuntime({
  register: async (engine) => {
    await loadBasic(engine);
  },
});
```

Basic, Slim, Full, All, Confetti, Fireworks, Particles and Ribbons publish `./worker-profile` and `./worker` subpaths. The
profile factories are `createBasicWorkerProfile`, `createSlimWorkerProfile`, `createFullWorkerProfile`,
`createAllWorkerProfile`, `createConfettiWorkerProfile`, `createFireworksWorkerProfile`,
`createParticlesWorkerProfile` and `createRibbonsWorkerProfile`, respectively. Pass a worker URL when your bundler needs
to emit the worker as a separate asset; the bundle convenience APIs resolve their own worker entry automatically.
Application-owned profiles can instead supply a custom worker URL and requirements registry.

The root `worker` option on `ISourceOptions` remains opt-in and defaults to `false`. Setting `worker: true` there
requests worker routing only when loading through `createSceneHost`; direct `Engine.load(...)` calls stay local. The
simplified `@tsparticles/confetti`, `@tsparticles/fireworks`, `@tsparticles/particles` and `@tsparticles/ribbons` APIs
also expose `worker?: boolean` in their own options, default it to `true`, and automatically use their bundled worker
profile. Set `worker: false` to force local rendering. If the browser cannot create or run a worker, these APIs fall back
to local rendering. The Basic, Slim, Full and All bundles keep the lower-level engine behavior unchanged.

## Capability and fallback

The host verifies worker capabilities before transferring the visible canvas. A missing Worker implementation,
unsupported preflight, or missing providers falls back to local rendering. Some failures after canvas transfer cannot
safely fall back; those loads can resolve to `undefined`. Callback functions and live DOM instances cannot cross realms;
serialize options and route page services through host contracts.
