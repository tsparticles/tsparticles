/* eslint-disable */
import { vi } from "vitest";

const { containerMock, errorMock, sceneHostLoadMock, sceneHostMock } = vi.hoisted(() => {
  const sceneHostLoadMock = vi.fn();
  return {
  containerMock: {
    destroy: vi.fn(),
    loadTheme: vi.fn(async () => Promise.resolve()),
  },
  errorMock: vi.fn(),
  sceneHostLoadMock,
  sceneHostMock: vi.fn(() => ({ load: sceneHostLoadMock })),
  };
});

vi.mock("@tsparticles/engine", () => ({
  createEngine: () => ({
    init: vi.fn(async () => undefined),
    load: vi.fn(async () => containerMock),
    getLogger: () => ({ error: errorMock }),
  }),
}));

vi.mock("@tsparticles/engine/host", () => ({
  createSceneHost: sceneHostMock,
}));

const { initParticlesEngine } = await import("../src/initParticlesEngine");

export const engine = (await import("@tsparticles/engine")).createEngine();
await initParticlesEngine(engine);
export { sceneHostLoadMock, sceneHostMock };
