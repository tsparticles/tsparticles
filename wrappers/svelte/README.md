[![banner](https://particles.js.org/images/banner3.png)](https://particles.js.org)

# @tsparticles/svelte

[![npm](https://img.shields.io/npm/v/@tsparticles/svelte)](https://www.npmjs.com/package/@tsparticles/svelte) [![npm downloads](https://img.shields.io/npm/dm/@tsparticles/svelte)](https://www.npmjs.com/package/@tsparticles/svelte) [![GitHub Sponsors](https://img.shields.io/github/sponsors/matteobruni)](https://github.com/sponsors/matteobruni)

Official [tsParticles](https://github.com/matteobruni/tsparticles) SvelteJS component

[![Slack](https://particles.js.org/images/slack.png)](https://join.slack.com/t/tsparticles/shared_invite/enQtOTcxNTQxNjQ4NzkxLWE2MTZhZWExMWRmOWI5MTMxNjczOGE1Yjk0MjViYjdkYTUzODM3OTc5MGQ5MjFlODc4MzE0N2Q1OWQxZDc1YzI) [![Discord](https://particles.js.org/images/discord.png)](https://discord.gg/hACwv45Hme) [![Telegram](https://particles.js.org/images/telegram.png)](https://t.me/tsparticles)

[![tsParticles Product Hunt](https://api.producthunt.com/widgets/embed-image/v1/featured.svg?post_id=186113&theme=light)](https://www.producthunt.com/posts/tsparticles?utm_source=badge-featured&utm_medium=badge&utm_source=badge-tsparticles) <a href="https://www.buymeacoffee.com/matteobruni"><img src="https://img.buymeacoffee.com/button-api/?text=Buy me a beer&emoji=🍺&slug=matteobruni&button_colour=5F7FFF&font_colour=ffffff&font_family=Arial&outline_colour=000000&coffee_colour=FFDD00"></a>

## Installation

```shell
npm install @tsparticles/svelte @tsparticles/engine @tsparticles/slim
```

or

```shell
yarn add @tsparticles/svelte @tsparticles/engine @tsparticles/slim
```

## Usage

```html
<script>
	import { createEngine } from '@tsparticles/engine';
	const particlesEngine = createEngine();
	import Particles, { initParticlesEngine } from '@tsparticles/svelte';
	//import { loadFull } from "tsparticles"; // if you are going to use `loadFull`, install the "tsparticles" package too.
	import { loadSlim } from '@tsparticles/slim'; // if you are going to use `loadSlim`, install the "@tsparticles/slim" package too.

	let particlesUrl = 'http://foo.bar/particles.json'; // placeholder, replace it with a real url

	let particlesConfig = {
		particles: {
			color: {
				value: '#000'
			},
			links: {
				enable: true,
				color: '#000'
			},
			move: {
				enable: true
			},
			number: {
				value: 100
			}
		}
	};

	let onParticlesLoaded = (event) => {
		const particlesContainer = event.detail.particles;

		// you can use particlesContainer to call all the Container class
		// (from the core library) methods like play, pause, refresh, start, stop
	};

	void initParticlesEngine(particlesEngine, async (engine) => {
		// call this once per app
		// you can use main to customize the tsParticles instance adding presets or custom shapes
		// this loads the tsparticles package bundle, it's the easiest method for getting everything ready
		// starting from v2 you can add only the features you need reducing the bundle size
		//await loadFull(engine);
		await loadSlim(engine);
	});
</script>

<Particles
	engine="{particlesEngine}"
	id="tsparticles"
	class="put your classes here"
	style=""
	options="{particlesConfig}"
	on:particlesLoaded="{onParticlesLoaded}"
/>

<!-- or -->

<Particles
	engine="{particlesEngine}"
	id="tsparticles"
	class="put your classes here"
	style=""
	url="{particlesUrl}"
	on:particlesLoaded="{onParticlesLoaded}"
/>
```

## Component props

| Prop            | Type             | Default         | Description                                                                 |
| --------------- | ---------------- | --------------- | --------------------------------------------------------------------------- |
| `engine`        | `Engine`         | required        | Explicit engine used to register plugins and create the particle container. |
| `id`            | `string`         | `"tsparticles"` | The DOM element id used for the particles container.                        |
| `options`       | `ISourceOptions` | `{}`            | Particle configuration object. Reactive: changing replaces particles.       |
| `url`           | `string`         | `""`            | Remote JSON config URL. Reactive: changing reloads from URL.                |
| `theme`         | `string`         | —               | Theme name to apply (requires `@tsparticles/plugin-themes`).                |
| `worker`        | `boolean`        | `false`         | Use managed dedicated-worker rendering instead of DOM rendering.            |
| `workerProfile` | `WorkerProfile`  | —               | Application-owned worker factory/capability profile.                        |

### Managed worker

```svelte
<script lang="ts">
	import Particles from '@tsparticles/svelte';
	import { createBasicWorkerProfile } from '@tsparticles/basic/worker-profile';

	const workerProfile = createBasicWorkerProfile(new URL('./particles.worker.ts', import.meta.url));
</script>

<Particles {engine} id="tsparticles" worker={true} {workerProfile} {particlesConfig} />
```

## Reactive behavior

All reactive props (`id`, `options`, `url`, `worker`, `workerProfile`) trigger a **destroy + reload** cycle when changed at runtime:

- `id` change → old container destroyed, new one created with the new id
- `options` change → particles are reloaded with the new config
- `url` change → config fetched from the new URL and loaded

> **Note**: `options` uses a reactive key based on `JSON.stringify`. For frequent updates, create a new object reference rather than mutating deeply to avoid unexpected reloads.

The `theme` prop is special: changing it calls `loadTheme()` on the existing container without destroying or reloading particles. This requires the optional theme plugin.

## Theme support

The `theme` prop requires the optional [`@tsparticles/plugin-themes`](https://www.npmjs.com/package/@tsparticles/plugin-themes) package. Without it, the prop is safely ignored (no crash, no throw).

```ts
import { loadThemePlugin } from '@tsparticles/plugin-themes';

void initParticlesEngine(particlesEngine, async (engine) => {
	await loadThemePlugin(engine);
	// ... load other presets/plugins
});
```

When the plugin is loaded, changing `theme` applies the new theme on the fly without destroying the container.

## Particles loaded event

The `on:particlesLoaded` event detail contains an optional container after the supplied engine's `load()` resolves. Always guard for `event.detail.particles` being undefined. Pass the same initialized `particlesEngine` used to register plugins:

```html
<script>
	let handleParticlesLoaded = (event) => {
		const container = event.detail.particles;

		if (container) {
			console.log('Particles ready', container);
		}
	};
</script>

<Particles engine="{particlesEngine}" on:particlesLoaded="{handleParticlesLoaded}" />
```

## SSR

The particles component isn't built for SSR, so you have to force the component to be called client side
with `async import`.

You can see a sample below:

```html
<script>
	import { createEngine } from '@tsparticles/engine';
	const particlesEngine = createEngine();
	import { initParticlesEngine } from '@tsparticles/svelte';
	import { onMount } from 'svelte';
	//import { loadFull } from "tsparticles"; // if you are going to use `loadFull`, install the "tsparticles" package too.
	import { loadSlim } from '@tsparticles/slim'; // if you are going to use `loadSlim`, install the "@tsparticles/slim" package too.

	let ParticlesComponent;

	onMount(async () => {
		const module = await import('@tsparticles/svelte');

		ParticlesComponent = module.default;
	});

	let particlesUrl = 'http://foo.bar/particles.json'; // placeholder, replace it with a real url

	let particlesConfig = {
		particles: {
			color: {
				value: '#000'
			},
			links: {
				enable: true,
				color: '#000'
			},
			move: {
				enable: true
			},
			number: {
				value: 100
			}
		}
	};

	let onParticlesLoaded = (event) => {
		const particlesContainer = event.detail.particles;

		// you can use particlesContainer to call all the Container class
		// (from the core library) methods like play, pause, refresh, start, stop
	};

	void initParticlesEngine(particlesEngine, async (engine) => {
		// call this once per app
		// you can use main to customize the tsParticles instance adding presets or custom shapes
		// this loads the tsparticles package bundle, it's the easiest method for getting everything ready
		// starting from v2 you can add only the features you need reducing the bundle size
		//await loadFull(main);
		await loadSlim(engine);
	});
</script>

<svelte:component
	this="{ParticlesComponent}"
	id="tsparticles"
	class="put your classes here"
	style=""
	options="{particlesConfig}"
	on:particlesLoaded="{onParticlesLoaded}"
/>

<!-- or -->

<svelte:component
	this="{ParticlesComponent}"
	id="tsparticles"
	class="put your classes here"
	style=""
	url="{particlesUrl}"
	on:particlesLoaded="{onParticlesLoaded}"
/>
```

### TypeScript errors

A user reported me a TypeScript error (#3963), and that's because this Svelte component is built using TypeScript.

If someone is experiencing the same error, please follow these steps:

- install these packages: `typescript`, `svelte-preprocess`.
- add a `tsconfig.json` file to your project, following this sample: <https://github.com/ivanhofer/sveltekit-typescript-showcase#configure-typescript> (see this for example: <https://github.com/ivanhofer/sveltekit-typescript-showcase/blob/main/tsconfig.json>)
- import `svelte-preprocess` in your svelte configuration file, like this: `import preprocess from 'svelte-preprocess'` (see this for example: <https://github.com/ivanhofer/sveltekit-typescript-showcase/blob/c824e45338ffc1a9c907c63d00a6a0af4884a0e9/svelte.config.js#L2>)
- use the `preprocess` function in your svelte configuration file, like this: `preprocess: preprocess(),` (see this for example: <https://github.com/ivanhofer/sveltekit-typescript-showcase/blob/c824e45338ffc1a9c907c63d00a6a0af4884a0e9/svelte.config.js#L9>)

After that, everything should work as expected.

### SvelteKit

If you have issues with SvelteKit, like you _Cannot use import statement outside a module_, change your `vite.config.ts` file like this:

```ts
import { sveltekit } from '@sveltejs/kit/vite';
import { defineConfig } from 'vite';

export default defineConfig({
	plugins: [sveltekit()],
	ssr: {
		noExternal: ['tsparticles', '@tsparticles/slim', '@tsparticles/engine', '@tsparticles/svelte'] // add all tsparticles libraries here, they're not made for SSR, they're client only
	}
});
```

## Demos

The demo website is [here](https://particles.js.org)

<https://particles.js.org>

There's also a CodePen collection actively maintained and updated [here](https://codepen.io/collection/DPOage)

<https://codepen.io/collection/DPOage>
