import type {
  IOklchAnimation,
  IOptionsColor,
  RangeValue,
  RecursivePartial,
  SingleOrMultiple,
} from "@tsparticles/core";
import type { IEmitterLife } from "./IEmitterLife.js";
import type { IEmitterRate } from "./IEmitterRate.js";
import type { IEmitterShape } from "./IEmitterShape.js";
import type { IEmitterSize } from "./IEmitterSize.js";
import type { IEmitterSpawn } from "./IEmitterSpawn.js";

/**
 * Particles emitter object options
 * [[include:Options/Plugins/Emitters.md]]
 */
export interface IEmitter {
  /**
   * Starts the emitter automatically
   */
  autoPlay: boolean;

  /**
   * The direction of the emitted particles, {@link MoveDirection} is the enum used for values
   */
  direction?: string | number;

  /**
   * Using this id to link the emitter to an HTML element
   */
  domId?: string;

  /**
   * Sets if the emitter can be dragged with the mouse
   */
  draggable: boolean;

  /**
   * Sets if the emitter shape will be drawn on the canvas
   */
  draw: boolean;

  /**
   * Sets if the particles will spawn at the emitter perimeter or inside the area
   */
  fill: boolean;

  /**
   * The emitter life options
   */
  life: IEmitterLife;

  /**
   * The emitter name
   */
  name?: string;

  /**
   * Particles emitted customization.
   * These settings will overrides other particles settings for the particles emitted by this emitter
   * Particles number options won't override anything, they will be ignored completely
   */
  particles?: SingleOrMultiple<object>;

  /**
   * The relative position (in percent) of the emitter, where particles spawns.
   * If size is specified the position will be the center of the size options
   */
  position?: RecursivePartial<{ x: RangeValue; y: RangeValue }>;

  /**
   * The particles emitting rate options
   */
  rate: IEmitterRate;

  /**
   * The emitter shape type (circle or square)
   */
  shape: IEmitterShape;

  /**
   * The size of the particles emitter area
   */
  size?: IEmitterSize;

  /**
   * The emitter spawn options
   */
  spawn: IEmitterSpawn;

  /**
   * The particle spawn fill color
   */
  spawnFillColor?: IEmitterAnimatableColor;

  /**
   * The particle spawn stroke color
   */
  spawnStrokeColor?: IEmitterAnimatableColor;

  /**
   * The number of starting particles of the emitter
   */
  startCount: number;
}

/** Color and OKLCH animation data accepted by emitter spawn options. */
export interface IEmitterAnimatableColor extends IOptionsColor {
  animation: IOklchAnimation;
}
