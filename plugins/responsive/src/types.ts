import type { IResponsive } from "./Options/Interfaces/IResponsive.js";
import type { Responsive } from "./Options/Classes/Responsive.js";

export interface IResponsiveOptions {
  responsive?: IResponsive[];
}

export interface ResponsiveOptions {
  responsive?: Responsive[];
  setResponsive?: (
    width: number,
    pxRatio: number,
    defaultOptions: object,
  ) => number | undefined;
  load(data?: object): void;
}

export interface ResponsiveContainer {
  actualOptions: ResponsiveOptions;
  canvas: { size: { width: number } };
  options: object;
  responsiveMaxWidth?: number;
  retina: { pixelRatio: number };
}
