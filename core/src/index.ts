export type { IEngine } from "./Interfaces/IEngine.js";
export type { IParticleOptionsLoader } from "./Interfaces/IParticleOptionsLoader.js";
export type { IOptionLoader } from "./Interfaces/IOptionLoader.js";
export type { IAnimation, IRangedAnimation } from "./Interfaces/IAnimation.js";
export type { IColorAnimation } from "./Interfaces/IColorAnimation.js";
export type { IAnimatableColor } from "./Interfaces/IAnimatableColor.js";
export type { IOklchAnimation } from "./Interfaces/IOklchAnimation.js";
export type {
  IParticleColorAnimation,
  IParticleNumericValueAnimation,
  IParticleValueAnimation,
} from "./Interfaces/IParticleValueAnimation.js";
export type { IParticleOklchAnimation } from "./Interfaces/IParticleOklchAnimation.js";
export type { IParticleColorStyle } from "./Interfaces/IParticleColorStyle.js";
export type {
  IAnimationValueWithRandom,
  IValueWithRandom,
} from "./Interfaces/IValueWithRandom.js";
export type { IEnginePluginLoader } from "./Interfaces/IEnginePluginLoader.js";
export type { IEffectDrawer } from "./Interfaces/IEffectDrawer.js";
export type { ICircleBouncer } from "./Interfaces/ICircleBouncer.js";
export type {
  IPalette,
  IPaletteColors,
  IPaletteColorsFill,
  IPaletteColorsStroke,
} from "./Interfaces/IPalette.js";
export type { IPluginManager } from "./Interfaces/IPluginManager.js";
export type { EasingFunction } from "./Types/EasingFunction.js";
export type { IRangeValue } from "./Types/IRangeValue.js";
export type { RangeValue } from "./Types/RangeValue.js";
export type * from "./Interfaces/ColorTypes.js";
export type { IColorManager } from "./Interfaces/IColorManager.js";
export type { IColorManagerRegistrar } from "./Interfaces/IColorManagerRegistrar.js";
export type { IOptionsColor } from "./Interfaces/IOptionsColor.js";
export type { RecursivePartial } from "./Types/RecursivePartial.js";
export type { SingleOrMultiple } from "./Types/SingleOrMultiple.js";
export type { CustomEventArgs } from "./Types/CustomEventArgs.js";
export type { ISourceOptions } from "./Types/ISourceOptions.js";
export type { ParticlesGroups } from "./Types/ParticlesGroups.js";
export type { PathOptions } from "./Types/PathOptions.js";
export type { ShapeData } from "./Types/ShapeData.js";
export type {
  BackgroundDrawContext,
  IAnimatable,
  IBackground,
  IEffect,
  IFill,
  IFullScreen,
  IHDROptions,
  IMove,
  IMoveAngle,
  IMoveCenter,
  IMoveGravity,
  IMovePath,
  IOptions,
  IOutModes,
  IPaint,
  IParticlesBounce,
  IParticlesDensity,
  IParticlesNumber,
  IParticlesNumberLimit,
  IParticlesOptions,
  IResizeEvent,
  IShape,
  ISpin,
  IStroke,
  IZIndex,
} from "./Options/Interfaces/index.js";
export type { ICoordinates } from "./Interfaces/ICoordinates.js";
export type { ICenterCoordinates } from "./Interfaces/ICoordinates.js";
export type { ICoordinatesWithMode } from "./Interfaces/ICoordinates.js";
export type { IAnimationParticle } from "./Interfaces/IAnimationParticle.js";
export type { IRangedAnimationValueWithRandom } from "./Interfaces/IRangedAnimationValueWithRandom.js";
export type { ICoordinates3d } from "./Interfaces/ICoordinates3d.js";
export type { IDimension } from "./Interfaces/IDimension.js";
export type { IDelta } from "./Interfaces/IDelta.js";
export type { IRgba } from "./Interfaces/IRgba.js";
export type { IShapeDrawData } from "./Interfaces/IShapeDrawData.js";
export type { IShapeDrawer } from "./Interfaces/IShapeDrawer.js";
export type { IShapeValues } from "./Interfaces/IShapeValues.js";
export type { IPathGeneratorContainer } from "./Interfaces/IPathGeneratorContainer.js";
export type { IParticle } from "./Interfaces/IParticle.js";
export type { IDistance } from "./Interfaces/IDistance.js";
export {
  defaultAlpha,
  defaultRgbMin,
  double,
  doublePI,
  half,
  identity,
  inverseFactorNumerator,
  lengthOffset,
  minRadius,
  minIndex,
  millisecondsToSeconds,
  none,
  originPoint,
  percentDenominator,
  randomColorValue,
  midColorValue,
  quarter,
  squareExp,
  triple,
} from "./Utils/Constants.js";
export { hMax, rgbMax } from "./Utils/ColorConstants.js";
export {
  hslToRgb,
  hslToRgbFloat,
  hslaToRgba,
  parseAlpha,
} from "./Utils/ColorFunctions.js";
export {
  getOklchAnimationFromOklch,
  updateColor,
  updateColorValue,
} from "./Utils/ColorAnimationUtils.js";
export type {
  IColorProvider,
  ILinkColorParticleSource,
} from "./Utils/ColorUtils.js";
export {
  getLinkColor,
  getLinkRandomColor,
  getOklchStyle,
  getRandomRgbColor,
  getStyleFromOklch,
  normalizeOklchaResult,
  rangeColorToOklch,
} from "./Utils/ColorUtils.js";
export {
  displayP3ToOklch,
  labToOklch,
  lchToOklch,
  mapOklchToDisplayP3,
  mapOklchToSrgb,
  mixOklch,
  normalizeOklch,
  oklchToDisplayP3Float,
  oklchToRgbFloat,
  rgbToDisplayP3Float,
  rgbToOklch,
} from "./Utils/OklchUtils.js";
export {
  executeOnSingleOrMultiple,
  isInArray,
  itemFromArray,
  itemFromSingleOrMultiple,
} from "./Utils/ArrayUtils.js";
export {
  clamp,
  getRangeMax,
  getRangeMin,
  getRangeValue,
  setRangeValue,
} from "./Utils/RangeUtils.js";
export { deepExtend } from "./Utils/ObjectUtils.js";
export {
  loadOptionProperty,
  loadProperty,
  loadRangeProperty,
} from "./Utils/OptionUtils.js";
export {
  isFunction,
  isNull,
  isNumber,
  isString,
  toEnumValue,
} from "./Utils/TypeUtils.js";
export { degToRad } from "./Utils/MathUtils.js";
export { safeDocument, safeMatchMedia } from "./Utils/Environment.js";
export { getPosition } from "./Utils/CoordinateUtils.js";
export { Vector, Vector3d } from "./Utils/Vectors.js";
export { BaseRange, Circle, Rectangle } from "./Classes/Ranges.js";
export { RangeType } from "./Enums/RangeType.js";
export {
  checkDistance,
  getDistance,
  getDistances,
  getDistanceSq,
} from "./Utils/Geometry.js";
export { circleBounce } from "./Utils/Physics.js";
export { OptionLoader } from "./Classes/OptionLoader.js";
export { OptionsColor } from "./Classes/OptionsColor.js";
export { AnimatableColor } from "./Classes/AnimatableColor.js";
export { ColorAnimation } from "./Classes/ColorAnimation.js";
export { OklchAnimation } from "./Classes/OklchAnimation.js";
export {
  AnimationOptions,
  RangedAnimationOptions,
} from "./Classes/AnimationOptions.js";
export {
  AnimationValueWithRandom,
  RangedAnimationValueWithRandom,
  ValueWithRandom,
} from "./Classes/ValueWithRandom.js";
export { PixelMode } from "./Enums/Modes/PixelMode.js";
export { AnimationMode } from "./Enums/Modes/AnimationMode.js";
export { HdrMode } from "./Enums/Modes/HdrMode.js";
export { AnimationStatus } from "./Enums/AnimationStatus.js";
export { RotateDirection } from "./Enums/Directions/RotateDirection.js";
export type { RotateDirectionAlt } from "./Enums/Directions/RotateDirection.js";
export { MoveDirection } from "./Enums/Directions/MoveDirection.js";
export type { MoveDirectionAlt } from "./Enums/Directions/MoveDirection.js";
export { LimitMode } from "./Enums/Modes/LimitMode.js";
export { OutMode } from "./Enums/Modes/OutMode.js";
export { EventType } from "./Enums/Types/EventType.js";
export { GradientType } from "./Enums/Types/GradientType.js";
export { DestroyType } from "./Enums/Types/DestroyType.js";
export { StartValueType } from "./Enums/Types/StartValueType.js";
