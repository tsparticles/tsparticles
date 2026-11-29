import type {
  IOptionsColor,
  IRangeOklch,
  IValueWithRandom,
  RecursivePartial,
  SingleOrMultiple,
} from "@tsparticles/core";

/** Open particle option payload loaded by the engine at runtime. */
export interface ISplitParticlesOptions {
  [name: string]: unknown;
  paint?: SingleOrMultiple<{
    fill?: { color?: string | RecursivePartial<IOptionsColor> };
    stroke?: { color?: string | RecursivePartial<IOptionsColor> };
  }>;
  size?: { value?: number | { max: number; min: number } };
}

/** The split options */
export interface ISplit {
  /** The split count */
  count: number;
  /** The split factor */
  factor: IValueWithRandom;
  /** The split fill color */
  fillColor?: string | IOptionsColor;
  /** The split fill color offset */
  fillColorOffset?: Partial<IRangeOklch>;
  /** The split particles options */
  particles?: SingleOrMultiple<RecursivePartial<ISplitParticlesOptions>>;
  /** The split rate */
  rate: IValueWithRandom;
  /** The split size offset */
  sizeOffset: boolean;
  /** The split stroke color */
  strokeColor?: string | IOptionsColor;
  /** The split stroke color offset */
  strokeColorOffset?: Partial<IRangeOklch>;
}
