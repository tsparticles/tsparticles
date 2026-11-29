import type { IFilterData } from "./IFilterData.js";

export interface FilterParticle {
  effectData?: IFilterData;
  filterBlur?: number | string;
  filterBrightness?: number;
  filterContrast?: number;
  filterDropShadow?: string;
  filterGrayscale?: number;
  filterHueRotate?: number | string;
  filterInvert?: number;
  filterOpacity?: number;
  filterSaturate?: number;
  filterSepia?: number;
  filterUrl?: string;
}
