import { type ICoordinates, double, executeOnSingleOrMultiple, lengthOffset } from "@tsparticles/core";
import type { InteractivityContainer, InteractivityContainerPlugin } from "./types.js";
import {
  mouseDownEvent,
  mouseLeaveEvent,
  mouseMoveEvent,
  mouseUpEvent,
  touchCancelEvent,
  touchEndEvent,
  touchMoveEvent,
  touchStartEvent,
} from "./InteractivityConstants.js";
import type { IInteractivityData } from "./Interfaces/IInteractivityData.js";
import { InteractivityDetect } from "./Enums/InteractivityDetect.js";

const touchDelay = 500,
  tapMaxDuration = 300,
  visibilityChangeEvent = "visibilitychange";

function safeDocument(): Document | undefined {
  return typeof document === "undefined" ? undefined : document;
}

function manageListener(
  element: HTMLElement | Node | Window | typeof globalThis,
  event: string,
  handler: EventListenerOrEventListenerObject,
  add: boolean,
  options?: boolean | AddEventListenerOptions,
): void {
  if (add) {
    const addOptions: AddEventListenerOptions =
      typeof options === "boolean" ? { passive: true, capture: options } : (options ?? { passive: true });

    element.addEventListener(event, handler, addOptions);
  } else {
    element.removeEventListener(event, handler, options);
  }
}
interface IInteractionManager {
  handleClickMode: (mode: string) => void;
  interactivityData: IInteractivityData;
}

interface InteractivityEventListenersHandlers {
  readonly mouseDown: EventListenerOrEventListenerObject;
  readonly mouseLeave: EventListenerOrEventListenerObject;
  readonly mouseMove: EventListenerOrEventListenerObject;
  readonly mouseUp: EventListenerOrEventListenerObject;
  readonly touchCancel: EventListenerOrEventListenerObject;
  readonly touchEnd: EventListenerOrEventListenerObject;
  readonly touchEndClick: EventListenerOrEventListenerObject;
  readonly touchMove: EventListenerOrEventListenerObject;
  readonly touchStart: EventListenerOrEventListenerObject;
  readonly visibilityChange: EventListenerOrEventListenerObject;
}

/**
 * Particles container event listeners manager
 */
export class InteractivityEventListeners {
  #canPush = true;
  readonly #clickPositionPlugins: InteractivityContainerPlugin[];
  readonly #container;
  readonly #handlers: InteractivityEventListenersHandlers;
  #interactionId = 0;
  readonly #interactionManager: IInteractionManager;
  readonly #touches: Map<number, number>;

  /**
   * Events listener constructor
   * @param container - the calling container
   * @param interactionManager - the interaction manager instance
   */
  constructor(container: InteractivityContainer, interactionManager: IInteractionManager) {
    this.#container = container;
    this.#clickPositionPlugins = [];
    this.#interactionManager = interactionManager;
    this.#touches = new Map<number, number>();
    this.#handlers = {
      mouseDown: (): void => {
        this.#mouseDown();
      },
      mouseLeave: (): void => {
        this.#mouseTouchFinish();
      },
      mouseMove: (e): void => {
        this.#mouseTouchMove(e);
      },
      mouseUp: (e): void => {
        /* touch pointers fire touchend right after, which handles the click with tap detection */
        if ((e as PointerEvent).pointerType === "touch") {
          return;
        }

        this.#mouseTouchClick(e);
      },
      touchStart: (e): void => {
        this.#touchStart(e);
      },
      touchMove: (e): void => {
        this.#mouseTouchMove(e);
      },
      touchEnd: (e): void => {
        this.#touchEnd(e);
      },
      touchCancel: (e: Event): void => {
        this.#touchEnd(e);
      },
      touchEndClick: (e): void => {
        this.#touchEndClick(e);
      },
      visibilityChange: (): void => {
        this.#handleVisibilityChange();
      },
    };
  }

  /**
   * Adding all listeners
   */
  addListeners(): void {
    this.#manageListeners(true);
  }

  init(): void {
    this.#clickPositionPlugins.length = 0;

    for (const plugin of this.#container.plugins.filter(p => !!p.clickPositionValid)) {
      this.#clickPositionPlugins.push(plugin);
    }
  }

  /**
   * Removing all listeners
   */
  removeListeners(): void {
    this.#manageListeners(false);
  }

  /**
   * Mouse/Touch click/tap event implementation
   * @param e - the click event arguments
   */
  #doMouseTouchClick(e: Event): void {
    const container = this.#container,
      interactionManager = this.#interactionManager,
      options = container.actualOptions;

    if (this.#canPush) {
      const mouseInteractivity = interactionManager.interactivityData.mouse,
        mousePos = mouseInteractivity.position;

      if (!mousePos) {
        return;
      }

      mouseInteractivity.clickPosition = { ...mousePos };
      mouseInteractivity.clickTime = performance.now();

      const onClick = options.interactivity?.events.onClick;

      if (!onClick?.mode) {
        return;
      }

      executeOnSingleOrMultiple(onClick.mode, mode => {
        interactionManager.handleClickMode(mode);
      });
    }

    if (e.type === "touchend") {
      const interactionId = this.#interactionId;

      setTimeout(() => {
        if (this.#interactionId === interactionId) {
          this.#mouseTouchFinish();
        }
      }, touchDelay);
    }
  }

  /**
   * Handles blur event
   * @internal
   */
  #handleVisibilityChange(): void {
    this.#mouseTouchFinish();
  }

  #manageInteractivityListeners(add: boolean): void {
    const handlers = this.#handlers,
      container = this.#container,
      interactionManager = this.#interactionManager,
      options = container.actualOptions,
      interactivityEl = interactionManager.interactivityData.element;

    /* detect mouse pos - on hover / click event */
    if (!interactivityEl) {
      return;
    }

    const html = interactivityEl as HTMLElement,
      canvas = container.canvas;

    canvas.setPointerEvents(html === canvas.domElement ? "initial" : "none");

    manageListener(interactivityEl, mouseMoveEvent, handlers.mouseMove, add);
    manageListener(interactivityEl, touchStartEvent, handlers.touchStart, add);
    manageListener(interactivityEl, touchMoveEvent, handlers.touchMove, add);
    const onClickEnabled = !!options.interactivity?.events.onClick.enable;

    manageListener(interactivityEl, touchEndEvent, handlers.touchEndClick, add && onClickEnabled);
    manageListener(interactivityEl, touchEndEvent, handlers.touchEnd, add && !onClickEnabled);
    manageListener(interactivityEl, mouseUpEvent, handlers.mouseUp, add);
    manageListener(interactivityEl, mouseDownEvent, handlers.mouseDown, add);
    manageListener(interactivityEl, mouseLeaveEvent, handlers.mouseLeave, add);
    manageListener(interactivityEl, touchCancelEvent, handlers.touchCancel, add);
  }

  /**
   * Initializing event listeners
   * @param add - The add
   */
  #manageListeners(add: boolean): void {
    const handlers = this.#handlers,
      container = this.#container,
      interactionManager = this.#interactionManager,
      options = container.actualOptions,
      detectType = options.interactivity?.detectsOn,
      canvasEl = container.canvas.domElement;

    /* events target element */
    if (detectType === InteractivityDetect.window) {
      interactionManager.interactivityData.element = safeDocument();
    } else if (detectType === InteractivityDetect.parent && canvasEl) {
      interactionManager.interactivityData.element = canvasEl.parentElement ?? canvasEl.parentNode;
    } else {
      interactionManager.interactivityData.element = canvasEl;
    }

    this.#manageInteractivityListeners(add);

    if (typeof document !== "undefined") {
      manageListener(document, visibilityChangeEvent, handlers.visibilityChange, add, false);
    }
  }

  /**
   * Handle mouse down event
   * @internal
   */
  #mouseDown(): void {
    const { interactivityData } = this.#interactionManager,
      { mouse } = interactivityData;

    this.#interactionId++;
    mouse.clicking = true;
    mouse.downPosition = mouse.position;
  }

  /**
   * Mouse/Touch click/tap event
   * @param e - the click event arguments
   */
  #mouseTouchClick(e: Event): void {
    const container = this.#container,
      interactionManager = this.#interactionManager,
      options = container.actualOptions,
      { mouse } = interactionManager.interactivityData;

    mouse.inside = true;

    const mousePosition = mouse.position;

    if (mousePosition && options.interactivity?.events.onClick.enable) {
      let handled = false;

      for (const plugin of this.#clickPositionPlugins) {
        handled = plugin.clickPositionValid?.(mousePosition) ?? false;

        if (handled) {
          break;
        }
      }

      if (!handled) {
        this.#doMouseTouchClick(e);
      }
    }

    mouse.clicking = false;
  }

  /**
   * Mouse/Touch event finish
   */
  #mouseTouchFinish(): void {
    const { interactivityData } = this.#interactionManager,
      { mouse } = interactivityData;

    delete mouse.position;
    delete mouse.clickPosition;
    delete mouse.downPosition;

    interactivityData.status = mouseLeaveEvent;

    mouse.inside = false;
    mouse.clicking = false;
  }

  /**
   * Mouse/Touch move event
   * @param e - the event arguments
   */
  #mouseTouchMove(e: Event): void {
    const container = this.#container,
      interactionManager = this.#interactionManager,
      options = container.actualOptions,
      interactivity = interactionManager.interactivityData,
      canvasEl = container.canvas.domElement;

    if (!interactivity.element) {
      return;
    }

    interactivity.mouse.inside = true;

    let pos: ICoordinates | undefined;

    if (e.type.startsWith("pointer")) {
      this.#canPush = true;

      const mouseEvent = e as MouseEvent;

      if (interactivity.element === safeDocument()) {
        if (canvasEl) {
          const clientRect = canvasEl.getBoundingClientRect();

          pos = {
            x: mouseEvent.clientX - clientRect.left,
            y: mouseEvent.clientY - clientRect.top,
          };
        }
      } else if (options.interactivity?.detectsOn === InteractivityDetect.parent) {
        const source = mouseEvent.target as HTMLElement,
          target = mouseEvent.currentTarget as HTMLElement;

        if (canvasEl) {
          const sourceRect = source.getBoundingClientRect(),
            targetRect = target.getBoundingClientRect(),
            canvasRect = canvasEl.getBoundingClientRect();

          pos = {
            x: mouseEvent.offsetX + double * sourceRect.left - (targetRect.left + canvasRect.left),
            y: mouseEvent.offsetY + double * sourceRect.top - (targetRect.top + canvasRect.top),
          };
        } else {
          pos = {
            x: mouseEvent.offsetX,
            y: mouseEvent.offsetY,
          };
        }
      } else if (mouseEvent.target === canvasEl) {
        pos = {
          x: mouseEvent.offsetX,
          y: mouseEvent.offsetY,
        };
      }
    } else {
      this.#canPush = e.type !== "touchmove";

      if (canvasEl) {
        const touchEvent = e as TouchEvent,
          lastTouch = touchEvent.touches[touchEvent.touches.length - lengthOffset],
          canvasRect = canvasEl.getBoundingClientRect();

        if (!lastTouch) {
          return;
        }

        pos = {
          x: lastTouch.clientX - canvasRect.left,
          y: lastTouch.clientY - canvasRect.top,
        };
      }
    }

    const pxRatio = container.retina.pixelRatio;

    if (pos) {
      pos.x *= pxRatio;
      pos.y *= pxRatio;
    }

    interactivity.mouse.position = pos;
    interactivity.status = mouseMoveEvent;
  }

  #touchEnd(e: Event): void {
    const evt = e as TouchEvent,
      touches = Array.from(evt.changedTouches);

    for (const touch of touches) {
      this.#touches.delete(touch.identifier);
    }

    this.#mouseTouchFinish();
  }

  #touchEndClick(e: Event): void {
    const evt = e as TouchEvent,
      touches = Array.from(evt.changedTouches);

    let isTap = true,
      endedPosition: ICoordinates | undefined;

    for (const touch of touches) {
      const startTime = this.#touches.get(touch.identifier);

      if (startTime !== undefined && performance.now() - startTime >= tapMaxDuration) {
        isTap = false;
      }

      // Boundary events may clear the hover position before touchend. Recover
      // coordinates only from a touch tracked by this listener. As with touchmove,
      // the last tracked changed touch wins. Existing hover position takes precedence.
      // Movement/tap guards still apply and hover state is not retained.
      const canvas = this.#container.canvas.domElement;

      if (startTime !== undefined && canvas) {
        const rect = canvas.getBoundingClientRect(),
          ratio = this.#container.retina.pixelRatio;

        endedPosition = { x: (touch.clientX - rect.left) * ratio, y: (touch.clientY - rect.top) * ratio };
      }

      this.#touches.delete(touch.identifier);
    }

    if (isTap) {
      const { mouse } = this.#interactionManager.interactivityData,
        restoreBoundaryState = !mouse.position && !!endedPosition,
        wasInside = mouse.inside;

      // Synchronous click consumers (including push) read mouse.position.
      // Expose the fallback for dispatch only, then preserve boundary cleanup.
      if (restoreBoundaryState) {
        mouse.position = endedPosition;
      }

      try {
        this.#mouseTouchClick(e);
      } finally {
        if (restoreBoundaryState && mouse.position === endedPosition) {
          delete mouse.position;
          mouse.inside = wasInside;
        }
      }
    } else {
      /* a long tap behaves like a movement: finish without firing click events */
      this.#mouseTouchFinish();
    }
  }

  #touchStart(e: Event): void {
    const evt = e as TouchEvent,
      touches = Array.from(evt.changedTouches);

    this.#interactionId++;

    for (const touch of touches) {
      this.#touches.set(touch.identifier, performance.now());
    }

    this.#mouseTouchMove(e);

    const { mouse } = this.#interactionManager.interactivityData;

    mouse.clicking = true;
    mouse.downPosition = mouse.position;
  }
}
