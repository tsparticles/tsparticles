import type {
  IAnimatableColor,
  IColorProvider,
  IDelta,
  IOklchAnimation,
  IOklcha,
  IOptionsColor,
  IParticleOklchAnimation,
  RangeValue,
  SingleOrMultiple,
} from "@tsparticles/core";

export interface IPaintFillOptions {
  color: IAnimatableColor;
  enable: boolean;
  opacity: RangeValue;
}

export interface IPaintStrokeOptions {
  color: IAnimatableColor;
  opacity?: RangeValue;
  width: RangeValue;
}

export interface IPaintOptions {
  color?: string | IOptionsColor;
  fill?: IPaintFillOptions;
  stroke?: IPaintStrokeOptions;
}

export interface PaintParticle {
  destroyed: boolean;
  fillAnimation?: IOklchAnimation;
  fillColor?: IParticleOklchAnimation;
  fillEnabled: boolean;
  fillOpacity: number;
  id: number;
  options: {
    paint: SingleOrMultiple<IPaintOptions>;
    reduceDuplicates: boolean;
  };
  spawning: boolean;
  strokeAnimation?: IOklchAnimation;
  strokeColor?: IParticleOklchAnimation;
  strokeOpacity: number;
  strokeWidth: number;
  getFillColor(): IOklcha | undefined;
}

export interface PaintContainer {
  engine: IColorProvider & { getRandom(): number };
  hdr: boolean;
  retina: { pixelRatio: number; reduceFactor: number };
}

export interface IPaintUpdater {
  init(particle: PaintParticle): void;
  isEnabled(particle: PaintParticle): boolean;
  update(particle: PaintParticle, delta: IDelta): void;
}
