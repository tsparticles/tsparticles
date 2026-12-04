# Managed Worker Support

Managed worker scenes move the particle engine and simulation into a dedicated module worker. Direct `Engine.load(...)` calls remain local and DOM-rendered.

## Basic managed scene

```ts
import { createEngine } from "@tsparticles/engine";
import { createSceneHost } from "@tsparticles/engine/host";
import { createBasicWorkerProfile } from "@tsparticles/basic/worker-profile";

const engine = createEngine();
const host = createSceneHost({
  engine,
  profile: createBasicWorkerProfile(new URL("./particles.worker.ts", import.meta.url)),
});

const scene = await host.load({
  id: "tsparticles",
  element: document.querySelector("canvas"),
  options: {
    worker: true,
    particles: { number: { value: 80 } },
  },
});

await scene?.pause();
await scene?.play();
await scene?.destroy();
```

The returned value is a `Container` for local fallback or a `WorkerSceneHandle` for managed worker rendering. Use `isWorkerSceneHandle` when the API must distinguish them.

## Worker entry

```ts
// particles.worker.ts
import { installWorkerRuntime } from "@tsparticles/engine/worker";
import { loadBasic } from "@tsparticles/basic";

installWorkerRuntime({
  register: async (engine) => {
    await loadBasic(engine);
  },
});
```

Slim, Full and All publish equivalent `./worker-profile` and `./worker` subpaths. Application-owned profiles can supply a custom worker URL and requirements registry.

## Capability and fallback

The host verifies worker capabilities before transferring the visible canvas. Unsupported preflight or missing providers fall back to local rendering before transfer. Callback functions and live DOM instances cannot cross realms; serialize options and route page services through host contracts.
