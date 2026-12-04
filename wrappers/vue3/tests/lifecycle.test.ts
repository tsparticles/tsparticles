import { createApp, h, ref } from "vue";
import { beforeEach, expect, it, vi } from "vitest";
import Particles from "../src/components/vue-particles.vue";
import { particlesProviderKey } from "../src/components/particles-provider.js";

const { loadMock, sceneHostLoadMock, sceneHostMock } = vi.hoisted(() => ({
  loadMock: vi.fn(),
  sceneHostLoadMock: vi.fn(),
  sceneHostMock: vi.fn(() => ({ load: sceneHostLoadMock })),
}));

const engine = {
  load: loadMock,
  init: vi.fn(async () => undefined),
} as unknown as import("@tsparticles/engine").Engine;

vi.mock("@tsparticles/engine", () => ({
  tsParticles: { load: loadMock },
}));

vi.mock("@tsparticles/engine/host", () => ({
  createSceneHost: sceneHostMock,
}));

beforeEach(() => {
  loadMock.mockReset();
  sceneHostMock.mockClear();
  sceneHostLoadMock.mockReset();
});

it("replaces the host when its id changes during a pending load", async () => {
  const stale = { destroy: vi.fn() },
    pending = Promise.withResolvers<typeof stale>(),
    current = { destroy: vi.fn() },
    loaded = vi.fn(),
    id = ref("first"),
    host = document.createElement("div"),
    app = createApp(() => h(Particles, { id: id.value, onParticlesLoaded: loaded }));

  loadMock.mockReturnValueOnce(pending.promise).mockResolvedValueOnce(current);
  app.provide(particlesProviderKey, { engine, loaded: true });
  app.mount(host);

  try {
    await vi.waitFor(() => expect(loadMock).toHaveBeenCalledOnce());

    const firstHost = host.querySelector("#first");

    expect(firstHost).toBeInstanceOf(HTMLDivElement);

    id.value = "second";

    await vi.waitFor(() => expect(loaded).toHaveBeenCalledExactlyOnceWith(current));
    const secondHost = host.querySelector("#second");

    expect(secondHost).toBeInstanceOf(HTMLDivElement);
    expect(secondHost).not.toBe(firstHost);

    pending.resolve(stale);

    await vi.waitFor(() => expect(stale.destroy).toHaveBeenCalledOnce());
    expect(loaded).toHaveBeenCalledOnce();
  } finally {
    app.unmount();
  }
});

it("renders a canvas and loads through the worker scene host", async () => {
  const handle = { isWorkerScene: true, destroy: vi.fn(async () => undefined) };
  sceneHostLoadMock.mockResolvedValueOnce(handle);
  const host = document.createElement("div");
  const profile = { createWorker: vi.fn() };
  const app = createApp(() =>
    h(Particles, {
      id: "worker-particles",
      worker: true,
      workerProfile: profile,
      options: { particles: { number: { value: 1 } } },
    }),
  );

  app.provide(particlesProviderKey, { engine, loaded: true });
  app.mount(host);

  try {
    await vi.waitFor(() => expect(sceneHostLoadMock).toHaveBeenCalledOnce());
    expect(host.querySelector("#worker-particles")).toBeInstanceOf(HTMLCanvasElement);
    const call = sceneHostLoadMock.mock.calls[0]?.[0];
    expect(call.id).toBe("worker-particles");
    expect(call.element).toBe(host.querySelector("#worker-particles"));
    expect(call.options).toEqual({ particles: { number: { value: 1 } }, worker: true });
  } finally {
    app.unmount();
  }

  expect(handle.destroy).toHaveBeenCalledOnce();
});
