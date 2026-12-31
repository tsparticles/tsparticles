<svelte:options accessors={true} />

<script lang="ts">
	import { createEventDispatcher, onDestroy, onMount } from 'svelte';
	import type { Engine, Container, ISourceOptions } from '@tsparticles/engine';
	import type { WorkerProfile, WorkerSceneHandle } from '@tsparticles/worker/host';
	import * as particlesEngineInitialization from './utils.js';

	let cssClass = '';
	export { cssClass as class };
	let mounted = false;

	let style = '';
	export { style };
	export let engine: Engine;
	export let options: ISourceOptions = {};
	export let url = '';
	export let id = 'tsparticles';
	export let theme: string | undefined = undefined;
	export let worker = false;
	export let workerProfile: WorkerProfile | undefined = undefined;

	const dispatch = createEventDispatcher<{
			particlesLoaded: { particles?: Container | WorkerSceneHandle };
		}>(),
		particlesLoadedEvent = 'particlesLoaded';

	let currentContainer: Container | WorkerSceneHandle | undefined;
	let loadGeneration = 0;
	let canvasElement: HTMLCanvasElement | undefined;

	$: if (mounted && engine && (id || url || options || worker || workerProfile)) {
		void loadParticles();
	}

	$: if (mounted && theme && currentContainer && 'engine' in currentContainer) {
		(currentContainer as unknown as { loadTheme?: (name?: string) => Promise<void> }).loadTheme?.(
			theme
		);
	}

	function destroyOldContainer() {
		void currentContainer?.destroy();
		currentContainer = undefined;
	}

	onDestroy(() => {
		loadGeneration++;
		destroyOldContainer();
	});

	onMount(() => {
		mounted = true;
	});

	async function loadParticles(): Promise<void> {
		const generation = ++loadGeneration;

		try {
			destroyOldContainer();

			if (!mounted) {
				return;
			}

			await particlesEngineInitialization.waitForParticlesEngineInitialization(engine);

			if (!particlesEngineInitialization.isParticlesEngineInitialized(engine)) {
				throw new Error(
					'initParticlesEngine(...) must be called once before rendering <Particles /> components.'
				);
			}

			if (!mounted || generation !== loadGeneration) {
				return;
			}

			if (id) {
				const cb = (container?: Container | WorkerSceneHandle) => {
					if (generation !== loadGeneration) {
						container?.destroy();
						return;
					}

					dispatch(particlesLoadedEvent, {
						particles: container
					});
				};

				let container: Container | WorkerSceneHandle | undefined;
				if (worker && canvasElement) {
					const { createSceneHost } = await import('@tsparticles/worker/host');

					container = await createSceneHost({
						engine,
						...(workerProfile && { profile: workerProfile })
					}).load({
						id,
						options: { ...options, worker: true },
						url,
						element: canvasElement
					});
				} else {
					container = await engine.load({
						id,
						options,
						url
					});
				}

				if (generation !== loadGeneration) {
					container?.destroy();
					return;
				}

				currentContainer = container;

				cb(container);
			} else {
				dispatch(particlesLoadedEvent, {
					particles: undefined
				});
			}
		} catch (error) {
			if (mounted && generation === loadGeneration) {
				engine.getLogger().error('Particles: error loading particles', error);
			}
		}
	}
</script>

{#key id}
	{#if worker}
		<canvas bind:this={canvasElement} {id} class={cssClass} {style}></canvas>
	{:else}
		<div {id} class={cssClass} {style}></div>
	{/if}
{/key}
