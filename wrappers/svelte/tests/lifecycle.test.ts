import { beforeEach, expect, it, vi } from 'vitest';
import Particles from '../src/lib/Particles.svelte';
import { createClassComponent } from 'svelte/legacy';
import { initParticlesEngine } from '../src/lib/utils.js';

const { loadMock, sceneHostLoadMock, sceneHostMock } = vi.hoisted(() => ({
	loadMock: vi.fn(),
	sceneHostLoadMock: vi.fn(),
	sceneHostMock: vi.fn(() => ({ load: sceneHostLoadMock }))
}));

const engine = {
	load: loadMock,
	init: vi.fn(async () => undefined),
	getLogger: () => ({ error: vi.fn() })
} as unknown as import('@tsparticles/engine').Engine;

vi.mock('@tsparticles/engine', () => ({
	tsParticles: { load: loadMock }
}));

vi.mock('@tsparticles/engine/host', () => ({
	createSceneHost: sceneHostMock
}));

beforeEach(() => {
	loadMock.mockReset();
	sceneHostMock.mockClear();
	sceneHostLoadMock.mockReset();
});

it('replaces the host when the scene id changes during startup', async () => {
	const stale = { destroy: vi.fn() },
		pending = Promise.withResolvers<typeof stale>(),
		current = { destroy: vi.fn() },
		loaded = vi.fn(),
		host = document.createElement('div');

	await initParticlesEngine(engine);
	loadMock.mockReturnValueOnce(pending.promise).mockResolvedValueOnce(current);

	const component = createClassComponent({
		component: Particles,
		target: host,
		props: { engine, id: 'first' }
	});

	component.$on('particlesLoaded', loaded);

	try {
		await vi.waitFor(() => expect(loadMock).toHaveBeenCalledOnce());

		const firstHost = host.querySelector('#first');

		expect(firstHost).toBeInstanceOf(HTMLDivElement);

		component.$set({ id: 'second' });

		await vi.waitFor(() => expect(loaded).toHaveBeenCalledOnce());
		const secondHost = host.querySelector('#second');

		expect(secondHost).toBeInstanceOf(HTMLDivElement);
		expect(secondHost).not.toBe(firstHost);

		pending.resolve(stale);

		await vi.waitFor(() => expect(stale.destroy).toHaveBeenCalledOnce());
		expect(loaded).toHaveBeenCalledOnce();
	} finally {
		component.$destroy();
	}
});

it('renders a canvas and loads through the worker scene host', async () => {
	const handle = { isWorkerScene: true, destroy: vi.fn(async () => undefined) };
	sceneHostLoadMock.mockResolvedValueOnce(handle);
	const host = document.createElement('div');

	await initParticlesEngine(engine);
	const profile = { createWorker: vi.fn() };
	const component = createClassComponent({
		component: Particles,
		target: host,
		props: {
			engine,
			id: 'worker-particles',
			worker: true,
			workerProfile: profile,
			options: { particles: { number: { value: 1 } } }
		}
	});

	try {
		await vi.waitFor(() => expect(sceneHostLoadMock).toHaveBeenCalledOnce());
		expect(host.querySelector('#worker-particles')).toBeInstanceOf(HTMLCanvasElement);
		const call = sceneHostLoadMock.mock.calls[0]?.[0];
		expect(call.id).toBe('worker-particles');
		expect(call.element).toBe(host.querySelector('#worker-particles'));
		expect(call.options).toEqual({ particles: { number: { value: 1 } }, worker: true });
	} finally {
		component.$destroy();
	}

	expect(handle.destroy).toHaveBeenCalledOnce();
});
