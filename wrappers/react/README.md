[![banner](https://particles.js.org/images/banner3.png)](https://particles.js.org)

# @tsparticles/react

[![npm](https://img.shields.io/npm/v/@tsparticles/react)](https://www.npmjs.com/package/@tsparticles/react) [![npm](https://img.shields.io/npm/dm/@tsparticles/react)](https://www.npmjs.com/package/@tsparticles/react) [![GitHub Sponsors](https://img.shields.io/github/sponsors/matteobruni)](https://github.com/sponsors/matteobruni)

Official [tsParticles](https://github.com/tsparticles/tsparticles) ReactJS component

If you are using Next.js, prefer [@tsparticles/nextjs](https://www.npmjs.com/package/@tsparticles/nextjs) for a Next-first integration layer.

[![Slack](https://particles.js.org/images/slack.png)](https://join.slack.com/t/tsparticles/shared_invite/enQtOTcxNTQxNjQ4NzkxLWE2MTZhZWExMWRmOWI5MTMxNjczOGE1Yjk0MjViYjdkYTUzODM3OTc5MGQ5MjFlODc4MzE0N2Q1OWQxZDc1YzI) [![Discord](https://particles.js.org/images/discord.png)](https://discord.gg/hACwv45Hme) [![Telegram](https://particles.js.org/images/telegram.png)](https://t.me/tsparticles)

[![tsParticles Product Hunt](https://api.producthunt.com/widgets/embed-image/v1/featured.svg?post_id=186113&theme=light)](https://www.producthunt.com/posts/tsparticles?utm_source=badge-featured&utm_medium=badge&utm_source=badge-tsparticles) <a href="https://www.buymeacoffee.com/matteobruni"><img src="https://img.buymeacoffee.com/button-api/?text=Buy me a beer&emoji=🍺&slug=matteobruni&button_colour=5F7FFF&font_colour=ffffff&font_family=Arial&outline_colour=000000&coffee_colour=FFDD00"></a>

## Installation

```shell
npm install @tsparticles/react @tsparticles/engine @tsparticles/slim
```

or

```shell
yarn add @tsparticles/react @tsparticles/engine @tsparticles/slim
```

The examples use `@tsparticles/slim` as the feature loader. The engine package
is also required at runtime to create the explicit engine and provides types
such as `ISourceOptions`, `Engine` and `Container`.

### React templates

Starting from version 1.17.0 there are two official React templates:

- `cra-template-particles`: Simple ReactJS template with full screen particles, using JavaScript
- `cra-template-particles-typescript`: Simple ReactJS template with full screen particles, using TypeScript

You can install them using `create-react-app` like this:

```shell
$ create-react-app your_app --template particles
```

or

```shell
$ create-react-app your_app --template particles-typescript
```

## How to use

### Code

`ParticlesProvider` is required and receives one async `init` callback.
That callback is executed only once for the app lifecycle.

> [!IMPORTANT]
> Place `ParticlesProvider` at the **root of your application** (e.g., `main.tsx`, `index.jsx`, or `layout.tsx`), not inside a component that conditionally mounts or unmounts.
> The provider must be rendered only once for the entire app lifecycle. If it is placed inside a component that hides or removes its children (e.g., conditional rendering, route transitions), the engine initialization runs correctly only the first time — re-mounting with a different `init` callback throws an error, and re-mounting with the same callback is silently ignored, which can lead to containers not being properly managed.

Examples:

#### Options object

##### JavaScript support - object

```jsx
import { createEngine } from "@tsparticles/engine";
const particlesEngine = createEngine();
import { useMemo } from "react";
import Particles, { ParticlesProvider } from "@tsparticles/react";
// import { loadAll } from "@tsparticles/all"; // if you are going to use `loadAll`, install the "@tsparticles/all" package too.
// import { loadFull } from "tsparticles"; // if you are going to use `loadFull`, install the "tsparticles" package too.
import { loadSlim } from "@tsparticles/slim"; // if you are going to use `loadSlim`, install the "@tsparticles/slim" package too.
// import { loadBasic } from "@tsparticles/basic"; // if you are going to use `loadBasic`, install the "@tsparticles/basic" package too.

const particlesInit = async engine => {
  await loadSlim(engine);
};

const App = () => {
  const particlesLoaded = container => {
    console.log(container);
  };

  const options = useMemo(
    () => ({
      background: {
        color: {
          value: "#0d47a1",
        },
      },
      fpsLimit: 120,
      interactivity: {
        events: {
          onClick: {
            enable: true,
            mode: "push",
          },
          onHover: {
            enable: true,
            mode: "repulse",
          },
        },
        modes: {
          push: {
            quantity: 4,
          },
          repulse: {
            distance: 200,
            duration: 0.4,
          },
        },
      },
      particles: {
        color: {
          value: "#ffffff",
        },
        links: {
          color: "#ffffff",
          distance: 150,
          enable: true,
          opacity: 0.5,
          width: 1,
        },
        move: {
          direction: "none",
          enable: true,
          outModes: {
            default: "bounce",
          },
          random: false,
          speed: 6,
          straight: false,
        },
        number: {
          density: {
            enable: true,
          },
          value: 80,
        },
        opacity: {
          value: 0.5,
        },
        shape: {
          type: "circle",
        },
        size: {
          value: { min: 1, max: 5 },
        },
      },
      detectRetina: true,
    }),
    [],
  );

  return (
    <ParticlesProvider engine={particlesEngine} init={particlesInit}>
      <Particles id="tsparticles" particlesLoaded={particlesLoaded} options={options} />
    </ParticlesProvider>
  );
};
```

##### TypeScript support - object

```tsx
import { createEngine } from "@tsparticles/engine";
const particlesEngine = createEngine();
import { useMemo } from "react";
import Particles, { ParticlesProvider } from "@tsparticles/react";
import { type Container, type Engine, type ISourceOptions, MoveDirection, OutMode } from "@tsparticles/engine";
// import { loadAll } from "@tsparticles/all"; // if you are going to use `loadAll`, install the "@tsparticles/all" package too.
// import { loadFull } from "tsparticles"; // if you are going to use `loadFull`, install the "tsparticles" package too.
import { loadSlim } from "@tsparticles/slim"; // if you are going to use `loadSlim`, install the "@tsparticles/slim" package too.
// import { loadBasic } from "@tsparticles/basic"; // if you are going to use `loadBasic`, install the "@tsparticles/basic" package too.

const particlesInit = async (engine: Engine): Promise<void> => {
  await loadSlim(engine);
};

const App = () => {
  const particlesLoaded = async (container?: Container): Promise<void> => {
    console.log(container);
  };

  const options: ISourceOptions = useMemo(
    () => ({
      background: {
        color: {
          value: "#0d47a1",
        },
      },
      fpsLimit: 120,
      interactivity: {
        events: {
          onClick: {
            enable: true,
            mode: "push",
          },
          onHover: {
            enable: true,
            mode: "repulse",
          },
        },
        modes: {
          push: {
            quantity: 4,
          },
          repulse: {
            distance: 200,
            duration: 0.4,
          },
        },
      },
      particles: {
        color: {
          value: "#ffffff",
        },
        links: {
          color: "#ffffff",
          distance: 150,
          enable: true,
          opacity: 0.5,
          width: 1,
        },
        move: {
          direction: MoveDirection.none,
          enable: true,
          outModes: {
            default: OutMode.out,
          },
          random: false,
          speed: 6,
          straight: false,
        },
        number: {
          density: {
            enable: true,
          },
          value: 80,
        },
        opacity: {
          value: 0.5,
        },
        shape: {
          type: "circle",
        },
        size: {
          value: { min: 1, max: 5 },
        },
      },
      detectRetina: true,
    }),
    [],
  );

  return (
    <ParticlesProvider engine={particlesEngine} init={particlesInit}>
      <Particles id="tsparticles" particlesLoaded={particlesLoaded} options={options} />
    </ParticlesProvider>
  );
};
```

#### Remote url

##### JavaScript support - url

```jsx
import { createEngine } from "@tsparticles/engine";
const particlesEngine = createEngine();
import Particles, { ParticlesProvider } from "@tsparticles/react";
// import { loadAll } from "@tsparticles/all"; // if you are going to use `loadAll`, install the "@tsparticles/all" package too.
// import { loadFull } from "tsparticles"; // if you are going to use `loadFull`, install the "tsparticles" package too.
import { loadSlim } from "@tsparticles/slim"; // if you are going to use `loadSlim`, install the "@tsparticles/slim" package too.
// import { loadBasic } from "@tsparticles/basic"; // if you are going to use `loadBasic`, install the "@tsparticles/basic" package too.

const particlesInit = async engine => {
  await loadSlim(engine);
};

const App = () => {
  const particlesLoaded = container => {
    console.log(container);
  };

  return (
    <ParticlesProvider engine={particlesEngine} init={particlesInit}>
      <Particles id="tsparticles" url="http://foo.bar/particles.json" particlesLoaded={particlesLoaded} />
    </ParticlesProvider>
  );
};
```

##### TypeScript support - url

```tsx
import { createEngine } from "@tsparticles/engine";
const particlesEngine = createEngine();
import Particles, { ParticlesProvider } from "@tsparticles/react";
import type { Container, Engine } from "@tsparticles/engine";
// import { loadAll } from "@tsparticles/all"; // if you are going to use `loadAll`, install the "@tsparticles/all" package too.
// import { loadFull } from "tsparticles"; // if you are going to use `loadFull`, install the "tsparticles" package too.
import { loadSlim } from "@tsparticles/slim"; // if you are going to use `loadSlim`, install the "@tsparticles/slim" package too.
// import { loadBasic } from "@tsparticles/basic"; // if you are going to use `loadBasic`, install the "@tsparticles/basic" package too.

const particlesInit = async (engine: Engine): Promise<void> => {
  await loadSlim(engine);
};

const App = () => {
  const particlesLoaded = (container?: Container) => {
    console.log(container);
  };

  return (
    <ParticlesProvider engine={particlesEngine} init={particlesInit}>
      <Particles id="tsparticles" url="http://foo.bar/particles.json" particlesLoaded={particlesLoaded} />
    </ParticlesProvider>
  );
};
```

### Props

| Prop            | Type          | Definition                                                                                                      |
| --------------- | ------------- | --------------------------------------------------------------------------------------------------------------- |
| id              | string        | The id of the element.                                                                                          |
| options         | object        | The options of the particles instance.                                                                          |
| url             | string        | The remote options url, called using an AJAX request                                                            |
| style           | object        | The style of the canvas element.                                                                                |
| className       | string        | The class name of the canvas wrapper.                                                                           |
| particlesLoaded | function      | Callback invoked when the scene is loaded, receives a `Container` or `WorkerSceneHandle`                       |
| worker          | boolean       | Enables a managed dedicated-worker scene. Defaults to local DOM rendering.                                      |
| workerProfile   | WorkerProfile | Optional application-owned worker factory and capability profile for `worker={true}`.                          |

### Managed worker

Managed worker rendering uses a real `<canvas>` element and requires an application-owned module worker profile:

```tsx
import { createBasicWorkerProfile } from "@tsparticles/basic/worker-profile";

const workerProfile = createBasicWorkerProfile(new URL("./particles.worker.ts", import.meta.url));

<Particles id="tsparticles" worker workerProfile={workerProfile} options={{ worker: true }} />;
```

The `worker` prop routes only this component scene. DOM remains the default and worker fallback/local continuation behavior is owned by `createSceneHost`.

#### particles.json

Find all configuration
options [here](https://particles.js.org/docs/interfaces/tsParticles_Engine.Options_Interfaces_IOptions.IOptions.html).

You can find sample configurations [here](https://github.com/tsparticles/tsparticles/tree/main/utils/configs/src) 📖

## Demos

Preset demos can be found [here](https://particles.js.org/demos/presets)

There's also a CodePen collection actively maintained and updated [here](https://codepen.io/collection/DPOage)

Report bugs and issues [here](https://github.com/tsparticles/tsparticles/issues)

[tsParticle Website](https://particles.js.org)
