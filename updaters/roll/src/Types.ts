import type { IOklcha } from "@tsparticles/core";
import type { IRoll } from "./Options/Interfaces/IRoll.js";
import type { Roll } from "./Options/Classes/Roll.js";

export interface RollParticlesOptions {
  roll?: Roll;
}

export interface IRollParticlesOptions {
  roll?: IRoll;
}

export interface RollParticle {
  backColor?: IOklcha;
  container: { engine: { getRandom(): number; getRandomFn(): () => number } };
  destroyed: boolean;
  options: RollParticlesOptions;
  roll?: {
    alter?: { type: "darken" | "enlighten"; value: number };
    angle: number;
    enable: boolean;
    horizontal: boolean;
    speed: number;
    vertical: boolean;
  };
  spawning: boolean;
}
