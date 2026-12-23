import type { ICoordinates } from "@tsparticles/core";
import type { IZoom } from "./Options/Interfaces/IZoom.js";
import type { Zoom } from "./Options/Classes/Zoom.js";

/** Zoom plugin options interface */
export interface IZoomOptions {
  [key: string]: unknown;
  zoom?: IZoom;
}

/** Zoom plugin options class */
export interface ZoomOptions {
  [key: string]: unknown;
  zoom?: Zoom;
}

/** Container capabilities used by zoom event handling and rendering. */
export interface ZoomContainer {
  actualOptions: ZoomOptions;
  canvas: {
    domElement?: HTMLCanvasElement;
    zoom: number;
    getZoomCenter(): ICoordinates;
    setZoom(zoom: number, center: ICoordinates): void;
  };
  retina: { pixelRatio: number };
}
