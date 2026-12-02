import type { IColorManager, IEngine } from "@tsparticles/core";

/** Host capabilities required by color manager plugins. */
export interface IColorPluginEngine extends IEngine {
  addColorManager(name: string, manager: IColorManager): void;
  getLogger(): {
    error(...args: unknown[]): void;
  };
  getRandomFn(): () => number;
}

/** Logger capability used by the named color manager. */
export interface IColorLogger {
  getLogger(): {
    error(...args: unknown[]): void;
  };
}
