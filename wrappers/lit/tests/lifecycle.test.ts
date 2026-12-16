import { LitParticles, initParticlesEngine } from "../src/lit-tsparticles.js";
import { afterEach, beforeAll, beforeEach, expect, it, vi } from "vitest";

const { errorMock, loadMock, sceneHostLoadMock, sceneHostMock } = vi.hoisted(() => ({
  errorMock: vi.fn(),
  loadMock: vi.fn(),
  sceneHostLoadMock: vi.fn(),
  sceneHostMock: vi.fn(() => ({ load: sceneHostLoadMock })),
}));

const engine = {
  load: loadMock,
  init: vi.fn(async () => undefined),
  getLogger: () => ({ error: errorMock }),
} as unknown as import("@tsparticles/engine").Engine;

vi.mock("@tsparticles/engine", () => ({
  tsParticles: { load: loadMock },
}));

vi.mock("@tsparticles/engine/host", () => ({
  createSceneHost: sceneHostMock,
}));

beforeAll(async () => {
  await initParticlesEngine(engine);
});

beforeEach(() => {
  errorMock.mockClear();
  loadMock.mockReset();
  sceneHostMock.mockClear();
  sceneHostLoadMock.mockReset();
});

afterEach(() => {
  document.body.replaceChildren();
});

function mount(): { element: LitParticles; loaded: ReturnType<typeof vi.fn> } {
  const element = document.createElement("lit-particles") as LitParticles,
    loaded = vi.fn();

  element.engine = engine;
  element.options = {};
  element.addEventListener("particlesLoaded", loaded);
  document.body.append(element);

  return { element, loaded };
}

it("reports a load rejection and recovers when options change", async () => {
  const failure = new Error("load failed"),
    container = { destroy: vi.fn() };

  loadMock.mockRejectedValueOnce(failure).mockResolvedValueOnce(container);

  const { element, loaded } = mount();

  await vi.waitFor(() => expect(errorMock).toHaveBeenCalledWith("LitParticles: error loading particles", failure));
  expect(loaded).not.toHaveBeenCalled();

  element.options = { particles: { number: { value: 2 } } };

  await vi.waitFor(() => expect(loaded).toHaveBeenCalledOnce());
  expect(element.container).toBe(container);
});

it("disposes a late result without publishing it, and loads again on reconnect", async () => {
  const stale = { destroy: vi.fn() },
    current = { destroy: vi.fn() },
    pending = Promise.withResolvers<typeof stale>();

  loadMock.mockReturnValueOnce(pending.promise).mockResolvedValueOnce(current);

  const { element, loaded } = mount();

  await vi.waitFor(() => expect(loadMock).toHaveBeenCalledOnce());
  element.remove();
  document.body.append(element);

  await vi.waitFor(() => expect(loaded).toHaveBeenCalledOnce());
  pending.resolve(stale);

  await vi.waitFor(() => expect(stale.destroy).toHaveBeenCalledOnce());
  expect(element.container).toBe(current);
  expect(current.destroy).not.toHaveBeenCalled();
  expect(loaded).toHaveBeenCalledOnce();
});

it("replaces the canvas when the id changes during startup", async () => {
  const stale = { destroy: vi.fn() },
    pending = Promise.withResolvers<typeof stale>(),
    current = { destroy: vi.fn() };

  loadMock.mockReturnValueOnce(pending.promise).mockResolvedValueOnce(current);

  const { element, loaded } = mount();

  await vi.waitFor(() => expect(loadMock).toHaveBeenCalledOnce());

  const firstCanvas = element.querySelector("canvas");

  expect(firstCanvas).toBeInstanceOf(HTMLCanvasElement);

  element.id = "updated";

  await vi.waitFor(() => expect(loaded).toHaveBeenCalledOnce());
  expect(firstCanvas?.isConnected).toBe(false);
  expect(element.querySelector("canvas")).toBeInstanceOf(HTMLCanvasElement);

  pending.resolve(stale);

  await vi.waitFor(() => expect(stale.destroy).toHaveBeenCalledOnce());
  expect(element.container).toBe(current);
  expect(loaded).toHaveBeenCalledOnce();
});

it("loads through the worker scene host with a canvas", async () => {
  const handle = { isWorkerScene: true, destroy: vi.fn(async () => undefined) };
  sceneHostLoadMock.mockResolvedValueOnce(handle);
  const element = document.createElement("lit-particles") as LitParticles,
    loaded = vi.fn();

  element.engine = engine;
  element.id = "worker-particles";
  element.worker = true;
  element.workerProfile = { createWorker: vi.fn() };
  element.options = { particles: { number: { value: 1 } } };
  element.addEventListener("particlesLoaded", loaded);
  document.body.append(element);

  await vi.waitFor(() => expect(sceneHostLoadMock).toHaveBeenCalledOnce());
  const canvas = element.querySelector("canvas");
  expect(canvas).toBeInstanceOf(HTMLCanvasElement);
  const call = sceneHostLoadMock.mock.calls[0]?.[0];
  expect(call.id).toBe("worker-particles");
  expect(call.element).toBe(canvas);
  expect(call.options).toEqual({ particles: { number: { value: 1 } }, worker: true });

  element.remove();
  expect(handle.destroy).toHaveBeenCalledOnce();
});
