import type { Container, Particle } from "@tsparticles/engine";
import { describe, expect, it, vi } from "vitest";
import { ExternalInteractorBase } from "../../../../plugins/interactivity/src/BaseClasses/ExternalInteractorBase.js";
import { InteractionManager } from "../../../../plugins/interactivity/src/InteractionManager.js";
import type { InteractivityPluginManager } from "../../../../plugins/interactivity/src/InteractivityPluginManagerTypes.js";
import { InteractorType } from "../../../../plugins/interactivity/src/Enums/InteractorType.js";
import { SpatialHashGrid } from "../../../../engine/src/Core/Particles/SpatialHashGrid.js";

const GRID_CELL_SIZE = 64,
  CLOSEST_INTERACTOR_DISTANCE = 20,
  MAXIMUM_INTERACTOR_DISTANCE = 80,
  PIXEL_RATIO = 2,
  SCALED_GRID_CELL_SIZE = 160;

function fixture(
  distances: number[],
  pixelRatio = 1,
): { grid: SpatialHashGrid; manager: InteractionManager } {
  const grid = new SpatialHashGrid(GRID_CELL_SIZE),
    container = {
      particles: { grid },
      plugins: [],
      retina: { pixelRatio },
    } as unknown as Container,
    manager = new InteractionManager(
      {} as InteractivityPluginManager,
      container,
    );

  manager.interactors = distances.map((maxDistance) => ({
    maxDistance,
    type: InteractorType.particles,
    init: () => undefined,
  }));

  return { grid, manager };
}

describe("interactivity grid sizing", () => {
  it("skips stateless hooks and checks live enablement for custom resets", () => {
    const { manager } = fixture([]),
      particle = {} as Particle,
      delta = { value: 16, factor: 1 },
      stateless = {
        type: InteractorType.external,
        maxDistance: 0,
        init: vi.fn(),
        // eslint-disable-next-line @typescript-eslint/unbound-method -- the default hook has no receiver state
        clear: ExternalInteractorBase.prototype.clear,
        isEnabled: vi.fn(() => true),
        // eslint-disable-next-line @typescript-eslint/unbound-method -- the default hook has no receiver state
        reset: ExternalInteractorBase.prototype.reset,
      },
      reset = vi.fn(),
      stateful = {
        ...stateless,
        init() {
          this.reset = reset;
        },
        clear: vi.fn(),
        isEnabled: vi.fn(() => false),
      };

    manager.interactors = [stateless, stateful];
    manager.init();
    manager.reset(particle);
    expect(stateless.init).toHaveBeenCalledOnce();
    expect(stateless.isEnabled).not.toHaveBeenCalled();
    expect(reset).not.toHaveBeenCalled();
    manager.particlesInteract(particle, delta);
    expect(stateful.clear).toHaveBeenCalledExactlyOnceWith(particle, delta);

    stateful.isEnabled.mockReturnValue(true);
    manager.reset(particle);
    expect(reset).toHaveBeenCalledExactlyOnceWith(
      manager.interactivityData,
      particle,
    );
  });

  it.each(
    [[], [0], [-1], [NaN], [Infinity], [-Infinity]].map((distances) => ({
      distances,
    })),
  )("retains valid cell size for distances $distances", ({ distances }) => {
    const { grid, manager } = fixture(distances);

    expect(() => {
      manager.updateMaxDistance();
    }).not.toThrow();
    grid.clear();
    expect(grid.cellSize).toBe(GRID_CELL_SIZE);
  });

  it("ignores nonfinite interactors and defers the largest valid Retina-scaled distance", () => {
    const { grid, manager } = fixture(
      [
        Infinity,
        CLOSEST_INTERACTOR_DISTANCE,
        NaN,
        MAXIMUM_INTERACTOR_DISTANCE,
        -1,
      ],
      PIXEL_RATIO,
    );

    manager.updateMaxDistance();
    expect(grid.cellSize).toBe(GRID_CELL_SIZE);
    grid.clear();
    expect(grid.cellSize).toBe(SCALED_GRID_CELL_SIZE);

    manager.interactors.length = 0;
    manager.updateMaxDistance();
    grid.clear();
    expect(grid.cellSize).toBe(SCALED_GRID_CELL_SIZE);
  });

  it.each([0, -1, NaN, Infinity, Number.MAX_VALUE])(
    "retains cell size for invalid or overflowing pixel ratio %s",
    (pixelRatio) => {
      const { grid, manager } = fixture(
        [MAXIMUM_INTERACTOR_DISTANCE],
        pixelRatio,
      );

      expect(() => {
        manager.updateMaxDistance();
      }).not.toThrow();
      grid.clear();
      expect(grid.cellSize).toBe(GRID_CELL_SIZE);
    },
  );
});
