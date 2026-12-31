import { Container } from "@tsparticles/engine";
import type { WorkerSceneHandle } from "@tsparticles/worker/host";
import { isParticlesEngineInitialized, waitForParticlesEngineInitialization } from "./initParticlesEngine";
import { Component } from "preact/compat";
import { ComponentChild } from "preact";
import type { IParticlesProps } from "./IParticlesProps";
import type { IParticlesState } from "./IParticlesState";
import React, { createRef } from "preact/compat";
import { deepCompare } from "./Utils";

/**
 * @param {IParticlesProps}
 */
export default class Particles extends Component<IParticlesProps, IParticlesState> {
  #container?: Container | WorkerSceneHandle;
  #canvas = createRef<HTMLCanvasElement>();
  #loadId = 0;
  #mounted = false;

  static defaultProps: Partial<IParticlesProps> = {
    width: "100%",
    height: "100%",
    options: {},
    style: {},
    id: "tsparticles",
  };

  constructor(props: IParticlesProps) {
    super(props);

    this.state = {
      init: isParticlesEngineInitialized(this.props.engine),
      library: undefined,
    };
  }

  destroy(): void {
    this.#loadId++;

    const container = this.#container;

    if (!container) {
      return;
    }

    this.#container = undefined;
    void container.destroy();

    if (this.#mounted) {
      this.setState({ library: undefined });
    }
  }

  shouldComponentUpdate(nextProps: Readonly<IParticlesProps>, nextState: Readonly<IParticlesState>): boolean {
    return (
      nextState.init !== this.state.init ||
      nextProps.url !== this.props.url ||
      nextProps.engine !== this.props.engine ||
      nextProps.id !== this.props.id ||
      nextProps.canvasClassName !== this.props.canvasClassName ||
      nextProps.className !== this.props.className ||
      nextProps.height !== this.props.height ||
      nextProps.width !== this.props.width ||
      !deepCompare(nextProps.style, this.props.style) ||
      nextProps.particlesLoaded !== this.props.particlesLoaded ||
      nextProps.theme !== this.props.theme ||
      nextProps.worker !== this.props.worker ||
      nextProps.workerProfile !== this.props.workerProfile ||
      !deepCompare(nextProps.options ?? nextProps.params, this.props.options ?? this.props.params, key =>
        key.startsWith("_"),
      )
    );
  }

  componentDidUpdate(prevProps: Readonly<IParticlesProps>): void {
    if (prevProps.theme !== this.props.theme && this.#container && "engine" in this.#container) {
      void this.loadTheme(this.#container);
    }

    if (
      prevProps.url !== this.props.url ||
      prevProps.engine !== this.props.engine ||
      prevProps.id !== this.props.id ||
      prevProps.canvasClassName !== this.props.canvasClassName ||
      prevProps.className !== this.props.className ||
      prevProps.height !== this.props.height ||
      prevProps.width !== this.props.width ||
      !deepCompare(prevProps.style, this.props.style) ||
      prevProps.particlesLoaded !== this.props.particlesLoaded ||
      prevProps.worker !== this.props.worker ||
      prevProps.workerProfile !== this.props.workerProfile ||
      !deepCompare(prevProps.options ?? prevProps.params, this.props.options ?? this.props.params, key =>
        key.startsWith("_"),
      )
    ) {
      void this.refresh();
    }
  }

  forceUpdate(): void {
    this.refresh().then(() => {
      if (this.#mounted) {
        super.forceUpdate();
      }
    });
  }

  componentDidMount(): void {
    this.#mounted = true;
    const engine = this.props.engine;

    void (async () => {
      if (!this.state.init) {
        await waitForParticlesEngineInitialization(engine);

        if (!isParticlesEngineInitialized(engine)) {
          throw new Error("initParticlesEngine(...) must be called once before rendering <Particles /> components.");
        }
      }

      if (!this.#mounted) {
        return;
      }

      this.setState(
        {
          init: true,
        },
        () => {
          void this.loadParticles();
        },
      );
    })().catch((error: unknown) => {
      if (this.#mounted) {
        engine.getLogger().error("Particles: error initializing engine", error);
      }
    });
  }

  componentWillUnmount(): void {
    this.#mounted = false;
    this.destroy();
  }

  render(): ComponentChild {
    const { width, height, className, canvasClassName, id } = this.props;

    return (
      <div className={className} id={id}>
        <canvas
          key={id}
          ref={this.#canvas}
          className={canvasClassName}
          style={{
            ...this.props.style,
            width,
            height,
          }}
        />
      </div>
    );
  }

  private async refresh(): Promise<void> {
    this.destroy();

    await this.loadParticles();
  }

  private async loadParticles(): Promise<void> {
    if (!this.state.init || !this.#mounted) {
      return;
    }

    const loadId = ++this.#loadId,
      engine = this.props.engine;
    let container: Container | WorkerSceneHandle | undefined;

    try {
      const workerCanvas = this.props.worker
        ? (this.#canvas.current ??
          (document.getElementById(this.props.id ?? "tsparticles") as HTMLCanvasElement | null))
        : undefined;

      if (this.props.worker && workerCanvas) {
        const { createSceneHost } = await import("@tsparticles/worker/host");

        container = await createSceneHost({
          engine,
          ...(this.props.workerProfile && { profile: this.props.workerProfile }),
        }).load({
          url: this.props.url,
          element: workerCanvas,
          options: { ...this.props.options, worker: true },
          id: this.props.id,
        });
      } else {
        container = await engine.load({
          url: this.props.url,
          options: this.props.options,
          id: this.props.id,
        });
      }
    } catch (error: unknown) {
      if (loadId === this.#loadId) {
        engine.getLogger().error("Particles: error loading particles", error);
      }

      return;
    }

    if (loadId !== this.#loadId) {
      void container?.destroy();

      return;
    }

    this.#container = container;

    if (this.props.container) {
      this.props.container.current = container;
    }

    this.setState({ library: container });

    if (container && "engine" in container && this.props.theme) {
      await this.loadTheme(container);
    }

    if (loadId === this.#loadId) {
      try {
        await this.props.particlesLoaded?.(container);
      } catch (error: unknown) {
        const sceneEngine = container && "engine" in container ? container.engine : engine;
        sceneEngine.getLogger().error("Particles: error in particlesLoaded callback", error);
      }
    }
  }

  private async loadTheme(container: Container): Promise<void> {
    try {
      await (container as Container & { loadTheme?: (name?: string) => Promise<void> }).loadTheme?.(this.props.theme);
    } catch (error: unknown) {
      if (this.#container === container) {
        container.engine.getLogger().error("Particles: error loading theme", error);
      }
    }
  }
}
