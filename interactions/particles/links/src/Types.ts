import type {
  IInteractivityParticlesOptions,
  InteractivityParticlesOptions,
  InteractivityRuntimeContainer,
  InteractivityRuntimeParticle,
} from "@tsparticles/plugin-interactivity";
import type { ILinks } from "./Options/Interfaces/ILinks.js";
import type { IOklcha } from "@tsparticles/core";
import type { Links } from "./Options/Classes/Links.js";

/** Link data between two particles */
export interface ILink {
  /** Link line color */
  color?: IOklcha;
  /** Destination particle */
  destination: LinkParticle;
  /** Whether the link crosses the canvas boundaries */
  isWarped?: boolean;
  /** Link line opacity */
  opacity: number;
}

/** Triangle data between linked particles */
export interface ILinkTriangle {
  /** Triangle fill opacity */
  opacity: number;
  /** Triangle vertices */
  vertices: LinkParticle[];
}

/** Link container type */
export type LinkContainer = InteractivityRuntimeContainer & {
  particles: {
    linksColor?: IOklcha | string;
    linksColors: Map<string, IOklcha | string | undefined>;
  };
};

/** Engine color capabilities needed to resolve link colors. */
export type LinkEngine = InteractivityRuntimeContainer["engine"];

/** Link particle type */
export type LinkParticle = InteractivityRuntimeParticle & {
  destroyed: boolean;
  id: number;
  links?: ILink[];
  linksDistance?: number;
  linksWidth?: number;
  options: ParticlesLinkOptions;
  retina: {
    linksDistance?: number;
    linksWidth?: number;
  };
  spawning: boolean;
  getPosition(): { x: number; y: number };
};

/** Link batch data for rendering */
export interface LinkBatch {
  /** CSS color string */
  colorStyle: string;
  /** Quad vertex coordinates [x1,y1, x2,y2, x3,y3, x4,y4] */
  coords: number[];
  /** Line opacity */
  opacity: number;
  /** Line width */
  width: number;
}

/** Triangle batch data for rendering */
export interface TriangleBatch {
  /** CSS color string */
  colorStyle: string;
  /** Triangle vertex coordinates [x1,y1, x2,y2, x3,y3] */
  coords: number[];
  /** Triangle fill opacity */
  opacity: number;
}

/** Particles link options interface */
export type IParticlesLinkOptions = IInteractivityParticlesOptions & {
  links?: ILinks;
};

/** Particles link options class */
export type ParticlesLinkOptions = InteractivityParticlesOptions & {
  links?: Links;
};
