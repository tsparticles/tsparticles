import { ErrorCodes, getErrorMessage } from "../../Utils/ErrorUtils.js";
import { cloneStyle, getFullScreenStyle, safeMatchMedia, safeMutationObserver } from "../../Utils/Utils.js";
import { defaultRatio, defaultZoom, generatedAttribute, half } from "../Utils/Constants.js";
import { getOklchStyle, rangeColorToOklch } from "../../Utils/ColorUtils.js";
import type { Container } from "../Container/Container.js";
import { HdrMode } from "../../Enums/Modes/HdrMode.js";
import type { ICanvasMetrics } from "../Interfaces/ILoadParams.js";
import type { IContainerPlugin } from "../Interfaces/IContainerPlugin.js";
import type { ICoordinates } from "../Interfaces/ICoordinates.js";
import type { IDimension } from "../Interfaces/IDimension.js";
import type { PluginManager } from "../Engine/PluginManager.js";
import { RenderManager } from "../Rendering/RenderManager.js";
import { captureCanvasMetrics } from "./CanvasMetrics.js";
import { toEnumValue } from "../../Utils/TypeUtils.js";
import { transferredCanvasKey } from "./CanvasOwnership.js";

/**
 * Returns the canvas to use for rendering.
 * When an explicit OffscreenCanvas is passed in it is used as-is.
 *
 * DOM canvases are always transferred because the render context must come from an
 * OffscreenCanvas.
 * @param canvas - The canvas source to use for rendering.
 * @returns The render canvas instance.
 */
const getTransferredCanvas = (canvas: HTMLCanvasElement): OffscreenCanvas => {
    const transferredCanvas = (canvas as HTMLCanvasElement & { [transferredCanvasKey]?: OffscreenCanvas })[
      transferredCanvasKey
    ];

    if (transferredCanvas) {
      return transferredCanvas;
    }

    if (typeof canvas.transferControlToOffscreen !== "function") {
      throw new TypeError(getErrorMessage(ErrorCodes.offscreenCanvasUnsupported));
    }

    try {
      const offscreenCanvas = canvas.transferControlToOffscreen();

      Object.defineProperty(canvas, transferredCanvasKey, {
        value: offscreenCanvas,
      });

      return offscreenCanvas;
    } catch {
      throw new TypeError(getErrorMessage(ErrorCodes.offscreenCanvasTransferFailed));
    }
  },
  isHtmlCanvasElement = (canvas: HTMLCanvasElement | OffscreenCanvas): canvas is HTMLCanvasElement => {
    return typeof HTMLCanvasElement !== "undefined" && canvas instanceof HTMLCanvasElement;
  },
  /**
   * Reads the effective color space a 2D context actually runs with.
   * The context's own attributes (when the engine exposes them) report the color
   * space the context was created with, which can differ from the requested one
   * because an existing 2D context is reused as-is and cannot change its settings.
   * @param context - the 2D context to inspect, or `null` when none was obtained
   * @returns the effective color space, or `undefined` when the engine does not expose it
   */
  getEffectiveColorSpace = (context: OffscreenCanvasRenderingContext2D | null): PredefinedColorSpace | undefined => {
    if (!context) {
      return undefined;
    }

    const colorInfo = context as OffscreenCanvasRenderingContext2D & {
      getContextAttributes?(): CanvasRenderingContext2DSettings;
    };

    return colorInfo.getContextAttributes?.().colorSpace ?? undefined;
  };

function getEffectiveContextAttributes(
  context: OffscreenCanvasRenderingContext2D,
): (CanvasRenderingContext2DSettings & { colorType?: string }) | undefined {
  const colorInfo = context as OffscreenCanvasRenderingContext2D & {
    getContextAttributes?(): CanvasRenderingContext2DSettings & {
      colorType?: string;
    };
  };

  return colorInfo.getContextAttributes?.();
}

/**
 *
 * @param canvas - The canvas
 * @param style - The style
 * @param important - The important
 */
function setStyle(canvas: HTMLCanvasElement, style?: CSSStyleDeclaration, important = false): void {
  if (!style) {
    return;
  }

  const element = canvas,
    elementStyle = element.style,
    keys = new Set<string>();

  for (let i = 0; i < elementStyle.length; i++) {
    const key = elementStyle.item(i);

    if (!key) {
      continue;
    }

    keys.add(key);
  }

  for (let i = 0; i < style.length; i++) {
    const key = style.item(i);

    if (!key) {
      continue;
    }

    keys.add(key);
  }

  for (const key of keys) {
    const value = style.getPropertyValue(key);

    if (value) {
      elementStyle.setProperty(key, value, important ? "important" : "");
    } else {
      elementStyle.removeProperty(key);
    }
  }
}

/**
 * Canvas manager
 */
export class CanvasManager {
  /**
   * The source DOM canvas element, if available.
   */
  domElement?: HTMLCanvasElement;

  /** The render manager */
  readonly render;

  /**
   * The canvas used for rendering and as source for the 2D context.
   * This is an OffscreenCanvas when a DOM canvas is provided.
   */
  renderCanvas?: OffscreenCanvas;

  /**
   * The particles canvas dimension
   */
  readonly size: IDimension;

  /**
   * Current zoom level
   */
  zoom = defaultZoom;

  #canvasMetrics?: Readonly<ICanvasMetrics>;
  readonly #container;
  #generated;
  #hdrListenerGeneration = 0;
  #hdrMediaListeners?: { handler: () => void; mql: MediaQueryList }[];
  #mutationObserver?: MutationObserver;
  #originalStyle?: CSSStyleDeclaration;
  readonly #pluginManager;
  #pointerEvents: string;
  #resizePlugins: IContainerPlugin[];
  #resizeQueue = Promise.resolve();
  readonly #standardSize: IDimension;

  /**
   * Zoom center point (for centered zooming)
   */
  #zoomCenter?: ICoordinates;

  /**
   * Constructor of canvas manager
   * @param pluginManager - the engine managing the whole library
   * @param container - the parent container
   * @param canvasMetrics - initial direct surface measurements
   */
  constructor(pluginManager: PluginManager, container: Container, canvasMetrics?: ICanvasMetrics) {
    this.#canvasMetrics = canvasMetrics ? { ...canvasMetrics } : undefined;
    this.#pluginManager = pluginManager;
    this.#container = container;
    this.render = new RenderManager(pluginManager, container, this);
    this.#standardSize = {
      height: 0,
      width: 0,
    };

    const pxRatio = container.retina.pixelRatio,
      stdSize = this.#standardSize;

    this.size = {
      height: stdSize.height * pxRatio,
      width: stdSize.width * pxRatio,
    };

    this.#generated = false;
    this.#resizePlugins = [];
    this.#pointerEvents = "none";
  }

  /** Display scale before the scene's Retina preference is applied. */
  get displayPixelRatio(): number {
    return this.domElement ? globalThis.devicePixelRatio : (this.#canvasMetrics?.pixelRatio ?? defaultRatio);
  }

  get #fullScreen(): boolean {
    return this.#container.actualOptions.fullScreen.enable;
  }

  /**
   * Destroying object actions
   */
  destroy(): void {
    this.stop();

    if (this.#generated) {
      const element = this.domElement;

      element?.remove();

      this.domElement = undefined;
      this.renderCanvas = undefined;
    } else {
      this.#resetOriginalStyle();
    }

    this.render.destroy();

    this.#resizePlugins = [];
  }

  /**
   * Gets the zoom center point
   * @returns The current zoom center.
   */
  getZoomCenter(): ICoordinates {
    const pxRatio = this.#container.retina.pixelRatio,
      { width, height } = this.size;

    if (this.#zoomCenter) {
      return this.#zoomCenter;
    }

    return {
      x: (width * half) / pxRatio,
      y: (height * half) / pxRatio,
    };
  }

  /**
   * Initializes the canvas element
   */
  init(): void {
    this.#safeMutationObserver(obs => {
      obs.disconnect();
    });
    const observer = safeMutationObserver(records => {
      if (this.#mutationObserver !== observer) {
        return;
      }

      for (const record of records) {
        if (record.type === "attributes" && record.attributeName === "style") {
          this.#repairStyle();
        }
      }
    });

    this.#mutationObserver = observer;
    this.resize();
    this.#initStyle();
    this.#safeMutationObserver(obs => {
      const element = this.domElement;

      if (!element || !(element instanceof Node)) {
        return;
      }

      obs.observe(element, { attributes: true });
    });

    this.initPlugins();
    this.#initContext();
    this.initBackground();
    this.#initHdrListeners();
    this.render.init();
  }

  /**
   * Initializes the canvas background
   */
  initBackground(): void {
    const container = this.#container,
      options = container.actualOptions,
      background = options.background,
      element = this.domElement;

    if (!element) {
      return;
    }

    const elementStyle = element.style,
      color = rangeColorToOklch(this.#pluginManager, background.color);

    if (color) {
      elementStyle.backgroundColor = getOklchStyle(color, background.opacity);
    } else {
      elementStyle.backgroundColor = "";
    }

    elementStyle.backgroundImage = background.image || "";
    elementStyle.backgroundPosition = background.position || "";
    elementStyle.backgroundRepeat = background.repeat || "";
    elementStyle.backgroundSize = background.size || "";
  }

  /**
   * Initializes the plugins needed by canvas
   */
  initPlugins(): void {
    this.#resizePlugins = [];

    for (const plugin of this.#container.plugins) {
      if (plugin.resize) {
        this.#resizePlugins.push(plugin);
      }
    }
  }

  /**
   * Loads the canvas HTML element
   * @param canvas - the canvas source element or OffscreenCanvas
   */
  loadCanvas(canvas: HTMLCanvasElement | OffscreenCanvas, allowTransfer = true): void {
    if (this.#generated && this.domElement) {
      this.domElement.remove();
    }

    const domCanvas = isHtmlCanvasElement(canvas) ? canvas : undefined;

    this.domElement = domCanvas;
    this.#generated = domCanvas ? domCanvas.dataset[generatedAttribute] === "true" : false;
    if (domCanvas) {
      const transferred = (domCanvas as HTMLCanvasElement & { [transferredCanvasKey]?: OffscreenCanvas })[
        transferredCanvasKey
      ];
      let surface = transferred;

      surface ??= allowTransfer ? getTransferredCanvas(domCanvas) : (domCanvas as unknown as OffscreenCanvas);

      this.renderCanvas = surface;
    } else {
      this.renderCanvas = canvas as OffscreenCanvas;
    }

    const domElement = this.domElement;

    if (domElement) {
      domElement.ariaHidden = "true";

      this.#originalStyle = cloneStyle(domElement.style);
    }

    const renderCanvas = this.renderCanvas;

    this.size.width = renderCanvas.width;
    this.size.height = renderCanvas.height;

    if (domElement) {
      this.resize();
    } else {
      this.#standardSize.width = this.#canvasMetrics?.width ?? renderCanvas.width;
      this.#standardSize.height = this.#canvasMetrics?.height ?? renderCanvas.height;
    }
  }

  /**
   * Calculates the size of the canvas
   * @returns true if the size changed
   */
  resize(): boolean {
    const element = this.domElement,
      renderCanvas = this.renderCanvas;

    if (!renderCanvas || (!element && !this.#canvasMetrics)) {
      return false;
    }

    const container = this.#container,
      currentSize = this.#standardSize,
      width = element?.offsetWidth ?? this.#canvasMetrics?.width ?? currentSize.width,
      height = element?.offsetHeight ?? this.#canvasMetrics?.height ?? currentSize.height,
      ratio = container.retina.pixelRatio,
      bitmapWidth = Math.floor(width * ratio),
      bitmapHeight = Math.floor(height * ratio);

    if (
      height === currentSize.height &&
      width === currentSize.width &&
      bitmapHeight === renderCanvas.height &&
      bitmapWidth === renderCanvas.width
    ) {
      return false;
    }

    const oldSize = { ...currentSize };

    currentSize.height = height;
    currentSize.width = width;

    if (renderCanvas.width !== bitmapWidth) {
      renderCanvas.width = bitmapWidth;
    }

    if (renderCanvas.height !== bitmapHeight) {
      renderCanvas.height = bitmapHeight;
    }

    this.size.width = bitmapWidth;
    this.size.height = bitmapHeight;

    if (this.#container.started) {
      container.particles.setResizeFactor({
        // A previously hidden axis has no scale to preserve. Keep its coordinates
        // until a nonzero size establishes a usable resize ratio.
        width: oldSize.width > 0 ? currentSize.width / oldSize.width : defaultZoom,
        height: oldSize.height > 0 ? currentSize.height / oldSize.height : defaultZoom,
      });
    }

    return true;
  }

  /**
   * Sets the pointer events style on the canvas
   * @param type - The pointer-events value to apply.
   */
  setPointerEvents(type: string): void {
    const element = this.domElement;

    if (!element) {
      return;
    }

    this.#pointerEvents = type;
    this.#repairStyle();
  }

  /**
   * Sets the zoom level and center point
   * @param zoomLevel - the new zoom level
   * @param center - optional center point for zoom (default is canvas center)
   */
  setZoom(zoomLevel: number, center?: ICoordinates): void {
    this.zoom = zoomLevel;
    this.#zoomCenter = center;
  }

  /** Stops the canvas manager */
  stop(): void {
    this.#safeMutationObserver(obs => {
      obs.disconnect();
    });

    this.#mutationObserver = undefined;
    this.#removeHdrListeners();

    this.render.stop();
  }

  /**
   * Applies new host measurements to a direct OffscreenCanvas.
   * @param metrics - logical dimensions and current display scale
   */
  async updateMetrics(metrics: ICanvasMetrics): Promise<void> {
    if (this.#container.destroyed) {
      return;
    }

    const snapshot = captureCanvasMetrics(metrics, this.domElement ?? this.renderCanvas);

    await this.#queueResize(snapshot);
  }

  /** The window resize event handler. */
  async windowResize(): Promise<void> {
    if (this.domElement) {
      await this.#queueResize();
    }
  }

  async #applyResize(metrics?: ICanvasMetrics): Promise<void> {
    const container = this.#container;

    if (container.destroyed || !container.started || !container.actualOptions.resize.enable) {
      return;
    }

    if (metrics) {
      this.#canvasMetrics = metrics;
    }

    const ratio = container.actualOptions.detectRetina ? this.displayPixelRatio : defaultRatio,
      scaleChanged = ratio !== container.retina.pixelRatio;

    container.retina.pixelRatio = ratio;

    if (!this.resize() && !scaleChanged) {
      return;
    }

    const needsRefresh = container.updateActualOptions();

    container.particles.setDensity();
    this.#applyResizePlugins();

    // Particle speed, spatial grid cells and plugin caches are initialized in backing pixels.
    if ((scaleChanged || needsRefresh) && this.#container.started) {
      await container.refresh(true);
    }
  }

  #applyResizePlugins(): void {
    for (const plugin of this.#resizePlugins) {
      plugin.resize?.();
    }
  }

  #initContext(): void {
    const container = this.#container,
      canSupportP3 = safeMatchMedia("(color-gamut: p3)")?.matches,
      canSupportHdr = Boolean(
        container.actualOptions.hdr.enable && canSupportP3 && safeMatchMedia("(dynamic-range: high)")?.matches,
      );

    container.hdrMode = toEnumValue(HdrMode, container.actualOptions.hdr.mode, HdrMode.standard);
    container.peakNits = container.actualOptions.hdr.peakNits;

    const renderCanvas = this.renderCanvas;

    if (!renderCanvas) {
      container.hdr = canSupportHdr;
      container.outputColorSpace = canSupportP3 ? "display-p3" : "srgb";

      return;
    }

    this.render.setContextSettings({
      alpha: true,
      desynchronized: true,
      willReadFrequently: false,
      ...(canSupportP3 ? { colorSpace: "display-p3" as const } : { colorSpace: "srgb" as const }),
      ...(canSupportHdr ? { colorType: "float16" as const } : {}),
    });

    let context: OffscreenCanvasRenderingContext2D | null;

    try {
      context = renderCanvas.getContext("2d", this.render.settings);
    } catch {
      context = null;
    }

    if (canSupportP3 && canSupportHdr && !context) {
      const p3SdrSettings: CanvasRenderingContext2DSettings = {
        alpha: true,
        desynchronized: true,
        willReadFrequently: false,
        colorSpace: "display-p3" as const,
      };

      this.render.setContextSettings(p3SdrSettings);

      try {
        context = renderCanvas.getContext("2d", p3SdrSettings);
      } catch {
        context = null;
      }
    }

    if (canSupportP3 && !context) {
      const sdrSettings: CanvasRenderingContext2DSettings = {
        alpha: true,
        desynchronized: true,
        willReadFrequently: false,
        colorSpace: "srgb" as const,
      };

      this.render.setContextSettings(sdrSettings);

      try {
        context = renderCanvas.getContext("2d", sdrSettings);
      } catch {
        context = null;
      }
    }

    this.render.setContext(context);

    /* Report the color space the returned context actually runs with instead of
     * assuming the requested settings were applied: an existing 2D context is
     * returned as-is and keeps its original color space, so on an HDR change the
     * request is ignored. Read the effective space back from the context
     * attributes when the engine exposes them, keeping the solid-color and
     * particle color conversions in sync with the real context. When the surface
     * cannot create a context with the requested settings, the previous mode is
     * preserved. */
    if (context) {
      const effectiveColorSpace = getEffectiveColorSpace(context);

      if (effectiveColorSpace !== undefined) {
        container.outputColorSpace = effectiveColorSpace;
        const contextAttributes = getEffectiveContextAttributes(context);

        container.hdr =
          canSupportHdr && effectiveColorSpace === "display-p3" && contextAttributes?.colorType === "float16";
      }
    }
  }

  #initHdrListeners(): void {
    this.#removeHdrListeners();

    const generation = this.#hdrListenerGeneration,
      p3Query = safeMatchMedia("(color-gamut: p3)"),
      hdrQuery = safeMatchMedia("(dynamic-range: high)"),
      handleChange = (): void => {
        if (generation !== this.#hdrListenerGeneration) {
          return;
        }

        /* The supplied canvas is always retained: a DOM-backed render canvas controls
         * the placeholder element's bitmap through its transfer, and a caller-provided
         * OffscreenCanvas is the exact surface the caller presents, so replacing either
         * would stop the visible output from updating. An existing 2D context is reused
         * as-is and keeps its original color space, so #initContext reports the
         * effective color space instead of the requested one. */
        this.#initContext();
        this.initBackground();
      },
      listeners: { handler: () => void; mql: MediaQueryList }[] = [];

    if (p3Query) {
      p3Query.addEventListener("change", handleChange);
      listeners.push({ handler: handleChange, mql: p3Query });
    }

    if (hdrQuery) {
      hdrQuery.addEventListener("change", handleChange);
      listeners.push({ handler: handleChange, mql: hdrQuery });
    }

    this.#hdrMediaListeners = listeners;
  }

  #initStyle(): void {
    const element = this.domElement,
      options = this.#container.actualOptions;

    if (!element) {
      return;
    }

    if (this.#fullScreen) {
      this.#setFullScreenStyle();
    } else {
      this.#resetOriginalStyle();
    }

    for (const key in options.style) {
      if (!key || !(key in options.style)) {
        continue;
      }

      const value = options.style[key];

      if (!value) {
        continue;
      }

      element.style.setProperty(key, value, "important");
    }
  }

  #queueResize(metrics?: ICanvasMetrics): Promise<void> {
    const resize = this.#resizeQueue.then(() => this.#applyResize(metrics));

    this.#resizeQueue = resize.catch(() => {
      // The caller receives the error. A later snapshot can still be applied.
    });

    return resize;
  }

  #removeHdrListeners(): void {
    this.#hdrListenerGeneration++;

    if (!this.#hdrMediaListeners) {
      return;
    }

    for (const { handler, mql } of this.#hdrMediaListeners) {
      mql.removeEventListener("change", handler);
    }

    this.#hdrMediaListeners = undefined;
  }

  #repairStyle(): void {
    const element = this.domElement;

    if (!element) {
      return;
    }

    this.#safeMutationObserver(observer => {
      observer.disconnect();
    });
    this.#initStyle();
    this.initBackground();

    const pointerEvents = this.#pointerEvents;

    element.style.pointerEvents = pointerEvents;
    element.style.setProperty("pointer-events", pointerEvents);

    this.#safeMutationObserver(observer => {
      if (!(element instanceof Node)) {
        return;
      }

      observer.observe(element, { attributes: true });
    });
  }

  #resetOriginalStyle(): void {
    const element = this.domElement,
      originalStyle = this.#originalStyle;

    if (!element || !originalStyle) {
      return;
    }

    setStyle(element, originalStyle, true);
  }

  #safeMutationObserver(callback: (observer: MutationObserver) => void): void {
    if (!this.#mutationObserver) {
      return;
    }

    callback(this.#mutationObserver);
  }

  #setFullScreenStyle(): void {
    const element = this.domElement;

    if (!element) {
      return;
    }

    setStyle(element, getFullScreenStyle(this.#container.actualOptions.fullScreen.zIndex), true);
  }
}
