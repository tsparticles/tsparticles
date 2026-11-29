import type { IDimension } from "@tsparticles/core";
import type { IPoisson } from "./Options/Interfaces/IPoisson.js";
import type { Poisson } from "./Options/Classes/Poisson.js";

export interface IPoissonOptions {
  poisson?: IPoisson;
}

export interface PoissonOptions {
  poisson?: Poisson;
}

export interface PoissonContainer {
  actualOptions: PoissonOptions & {
    particles: {
      [key: string]: unknown;
      number: { value: number };
    };
  };
  canvas: { size: IDimension };
  destroyed: boolean;
  engine: { getRandomFn(): () => number };
  particles: { redraw(): Promise<void> };
  retina: { pixelRatio: number };
}
