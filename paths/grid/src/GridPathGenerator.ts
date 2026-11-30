import {
  type ICoordinates,
  type IDimension,
  Vector,
  identity,
  originPoint,
} from "@tsparticles/core";
import type {
  IMovePathGenerator,
  MoveContainer,
} from "@tsparticles/plugin-move";

import { GridDirection } from "./GridPathParticle.js";
import type { GridPathParticle } from "./GridPathParticle.js";
import type { IGridPathOptions } from "./IGridPathOptions.js";

const directionVectors: Record<GridDirection, Vector> = {
    [GridDirection.right]: Vector.create(identity, originPoint.y),
    [GridDirection.down]: Vector.create(originPoint.x, identity),
    [GridDirection.left]: Vector.create(-identity, originPoint.y),
    [GridDirection.up]: Vector.create(originPoint.x, -identity),
  },
  directionOffsets: Record<GridDirection, ICoordinates> = {
    [GridDirection.right]: { x: identity, y: originPoint.y },
    [GridDirection.down]: { x: originPoint.x, y: identity },
    [GridDirection.left]: { x: -identity, y: originPoint.y },
    [GridDirection.up]: { x: originPoint.x, y: -identity },
  },
  oppositeDirections: Record<GridDirection, GridDirection> = {
    [GridDirection.right]: GridDirection.left,
    [GridDirection.down]: GridDirection.up,
    [GridDirection.left]: GridDirection.right,
    [GridDirection.up]: GridDirection.down,
  },
  directionOrder = [
    GridDirection.right,
    GridDirection.down,
    GridDirection.left,
    GridDirection.up,
  ],
  directionByIndex: GridDirection[] = [...directionOrder],
  directionCount = directionOrder.length,
  randomTurnCount = directionCount - 1,
  turnOffset = 1,
  defaultCellSize = 40,
  minLength = 0;

function toGridDirection(value: number): GridDirection {
  return directionByIndex[value] ?? GridDirection.right;
}

/** Grid path generator plugin */
export class GridPathGenerator implements IMovePathGenerator {
  /** Grid path options */
  readonly options: IGridPathOptions;
  /** The particles container */
  readonly #container: MoveContainer;
  /** The result vector */
  readonly #res: Vector;

  /**
   * GridPathGenerator constructor
   * @param container - The container to handle
   */
  constructor(container: MoveContainer) {
    this.#container = container;
    this.#res = Vector.origin;
    this.options = {
      cellSize: defaultCellSize,
      graph: undefined,
      autoMaze: false,
    };
  }

  // -------------------------------------------

  /**
   * Generates the next movement vector along the grid
   * @param p - The particle
   * @returns The result
   */
  generate(p: GridPathParticle): Vector {
    const size = this.options.cellSize;

    p.grid ??= {
      direction: toGridDirection(
        Math.trunc(this.#container.engine.getRandom() * directionCount),
      ),
      speed: p.velocity.length,
      cellPosition: {
        x: Math.floor(p.position.x / size),
        y: Math.floor(p.position.y / size),
      },
    };

    const grid = p.grid,
      c: ICoordinates = {
        x: Math.floor(p.position.x / size),
        y: Math.floor(p.position.y / size),
      };

    if (c.x !== grid.cellPosition.x || c.y !== grid.cellPosition.y) {
      grid.cellPosition.x = c.x;
      grid.cellPosition.y = c.y;

      const key = `${c.x},${c.y}`,
        allowed = this.options.graph?.[key];

      if (allowed && allowed.length > minLength) {
        const randomIndex = Math.trunc(
            this.#container.engine.getRandom() * allowed.length,
          ),
          allowedDirection = allowed[randomIndex];

        if (allowedDirection !== undefined) {
          grid.direction = toGridDirection(allowedDirection);
        }
      } else if (!this.options.graph) {
        // free grid fallback
        const turn =
          Math.trunc(this.#container.engine.getRandom() * randomTurnCount) -
          turnOffset;

        grid.direction = toGridDirection(
          (grid.direction + turn + directionCount) % directionCount,
        );
      }
    }

    p.velocity.x = 0;
    p.velocity.y = 0;

    const d = directionVectors[grid.direction];

    this.#res.x = d.x * grid.speed;
    this.#res.y = d.y * grid.speed;

    return this.#res;
  }

  // -------------------------------------------

  /** Initializes the path generator options */
  init(): void {
    const source = this.#container.actualOptions.particles.move.path.options;

    this.options.cellSize =
      (source["cellSize"] as number | undefined) ?? this.options.cellSize;
    this.options.autoMaze =
      (source["autoMaze"] as boolean | undefined) ?? this.options.autoMaze;
    this.options.graph = source["graph"] as
      Record<string, number[]> | undefined;

    // AUTO MAZE = FULL CANVAS
    if (this.options.autoMaze) {
      const canvas = this.#container.canvas.size,
        cellSize = this.options.cellSize,
        size: IDimension = {
          width: Math.ceil(canvas.width / cellSize),
          height: Math.ceil(canvas.height / cellSize),
        };

      this.options.graph = this.#generateMazeGraph(size);
    }
  }

  /**
   * Resets the particle grid state
   * @param p - The particle
   */
  reset(p: GridPathParticle): void {
    delete p.grid;
  }

  /** Updates the path generator (no-op) */
  update(): void {
    // nothing to do
  }

  // ---------- MAZE GENERATION (DFS) ----------
  #generateMazeGraph({ height, width }: IDimension): Record<string, number[]> {
    const graph: Record<string, number[]> = {},
      visited = new Set<string>(),
      stack: ICoordinates[] = [{ x: originPoint.x, y: originPoint.y }];

    while (stack.length > 0) {
      const currentCell = stack.at(-1);

      if (!currentCell) {
        break;
      }

      const { x, y } = currentCell,
        currentKey = `${x},${y}`;

      visited.add(currentKey);

      const dirsOrder = [...directionOrder];

      for (let index = dirsOrder.length - 1; index > minLength; index--) {
        const randomIndex = Math.trunc(
            this.#container.engine.getRandom() * (index + turnOffset),
          ),
          current = dirsOrder[index],
          random = dirsOrder[randomIndex];

        if (current !== undefined && random !== undefined) {
          dirsOrder[index] = random;
          dirsOrder[randomIndex] = current;
        }
      }

      let moved = false;

      for (const d of dirsOrder) {
        const offset = directionOffsets[d],
          n: ICoordinates = {
            x: x + offset.x,
            y: y + offset.y,
          };

        if (n.x < 0 || n.y < 0 || n.x >= width || n.y >= height) {
          continue;
        }

        const nKey = `${n.x},${n.y}`;

        if (!visited.has(nKey)) {
          const key = currentKey;

          graph[key] ??= [];
          graph[nKey] ??= [];

          graph[key].push(d);
          graph[nKey].push(oppositeDirections[d]);

          stack.push(n);
          moved = true;
          break;
        }
      }

      if (!moved) {
        stack.pop();
      }
    }

    return graph;
  }
}
