import type { HdrMode, ICoordinates, IOklcha } from "@tsparticles/core";
import type { IOrbit } from "./Options/Interfaces/IOrbit.js";
import type { Orbit } from "./Options/Classes/Orbit.js";

/** Orbit particles options interface */
export interface IOrbitParticlesOptions {
  /** Orbit options */
  orbit?: IOrbit;
}

/** Orbit particles options */
export interface OrbitParticlesOptions {
  /** Orbit options */
  orbit?: Orbit;
}

/** Orbit retina extension type */
export interface OrbitRetina {
  /** Orbit radius */
  orbitRadius?: number;
  pixelRatio: number;
}

/** Orbit container extension type */
export interface OrbitContainer {
  canvas: {
    render: {
      draw(
        callback: (context: OffscreenCanvasRenderingContext2D) => void,
      ): void;
    };
  };
  engine: { getRandomFn(): () => number };
  hdr: boolean;
  hdrMode?: HdrMode;
  outputColorSpace?: PredefinedColorSpace;
  peakNits?: number;
  /** Orbit retina */
  retina: OrbitRetina;
}

/** Orbit particle extension type */
export interface OrbitParticle {
  destroyed: boolean;
  id: number;
  /** Orbit particles options */
  options: OrbitParticlesOptions;
  /** Orbit animation speed */
  orbitAnimationSpeed?: number;
  /** Orbit color */
  orbitColor?: IOklcha;
  /** Orbit opacity */
  orbitOpacity?: number;
  /** Orbit rotation */
  orbitRotation?: number;
  /** Orbit width */
  orbitWidth?: number;
  /** Orbit retina properties */
  retina: {
    /** Orbit radius */
    orbitRadius?: number;
    pixelRatio: number;
  };
  spawning: boolean;
  getFillColor(): IOklcha | undefined;
  getPosition(): ICoordinates;
  getRadius(): number;
}
