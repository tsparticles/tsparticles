import type { IOklcha } from "@tsparticles/core";

/** Bubble modifier structurally consumed by particle modifier handling */
export class BubbleModifier {
  div?: HTMLElement;
  enabled = false;
  fillColor?: IOklcha;
  finalColor?: IOklcha;
  readonly id = "bubble";
  inRange = false;
  opacity?: number;
  readonly priority = 100;
  radius?: number;
  strokeColor?: IOklcha;
}
