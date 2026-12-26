# tsParticles Worker

Optional managed worker host and runtime for tsParticles. Applications that do not use managed worker rendering do not need to import this package.

```shell
npm install @tsparticles/worker
```

```ts
import { createEngine } from "@tsparticles/engine";
import { createSceneHost } from "@tsparticles/worker/host";

const engine = createEngine();
const host = createSceneHost({ engine, profile: { createWorker: () => new Worker(workerUrl, { type: "module" }) } });
```

In the worker entry, register the plugins there and install the generic runtime:

```ts
import { installWorkerRuntime } from "@tsparticles/worker/worker";
import { loadBasic } from "@tsparticles/basic";

installWorkerRuntime({ register: engine => loadBasic(engine) });
```
