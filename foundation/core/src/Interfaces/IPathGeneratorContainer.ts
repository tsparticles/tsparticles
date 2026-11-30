/** Structural container contract used by path generator extensions. */
export interface IPathGeneratorContainer {
  actualOptions: {
    particles: {
      move: {
        path: {
          options: Record<string, unknown>;
        };
      };
    };
  };
  engine: {
    getRandom: () => number;
    getRandomFn: () => () => number;
  };
}
