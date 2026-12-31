import type { Container } from "@tsparticles/engine";
import type { WorkerSceneHandle } from "@tsparticles/worker/host";
import { For, JSX, createEffect, createMemo, createSignal, mergeProps, onCleanup, untrack } from "solid-js";
import { isParticlesEngineInitialized, waitForParticlesEngineInitialization } from "./initParticlesEngine";
import type { IParticlesProps } from "./IParticlesProps";

const Particles = (props: IParticlesProps): JSX.Element => {
  const merged = mergeProps({ id: "tsparticles" }, props);

  const [container, setContainer] = createSignal<Container | WorkerSceneHandle | undefined>();
  let canvasElement: HTMLCanvasElement | undefined;
  let loadId = 0;

  const loadParams = createMemo(() => ({
    engine: props.engine,
    id: props.id ?? "tsparticles",
    options: props.options ?? props.params,
    url: props.url,
    worker: props.worker,
    workerProfile: props.workerProfile,
  }));

  createEffect(() => {
    const { engine, id, options, url, worker, workerProfile } = loadParams();
    const currentLoadId = ++loadId;

    void (async () => {
      untrack(() => container())?.destroy();

      let newContainer: Container | WorkerSceneHandle | undefined;

      try {
        await waitForParticlesEngineInitialization(engine);

        if (!isParticlesEngineInitialized(engine)) {
          throw new Error("initParticlesEngine(...) must be called once before rendering <Particles /> components.");
        }

        if (worker && canvasElement) {
          const { createSceneHost } = await import("@tsparticles/worker/host");

          newContainer = await createSceneHost({
            engine,
            ...(workerProfile && { profile: workerProfile }),
          }).load({
            id,
            options: { ...options, worker: true },
            url,
            element: canvasElement,
          });
        } else {
          newContainer = await engine.load({ id, options, url });
        }
      } catch (error: unknown) {
        if (currentLoadId === loadId) {
          engine.getLogger().error("Particles: error loading particles", error);
        }

        return;
      }

      if (currentLoadId !== loadId) {
        newContainer?.destroy();
        return;
      }

      setContainer(newContainer);

      if (props.container && newContainer) {
        props.container.current = newContainer;
      }

      try {
        await props.particlesLoaded?.(newContainer);
      } catch (error: unknown) {
        const sceneEngine = newContainer && "engine" in newContainer ? newContainer.engine : engine;
        sceneEngine.getLogger().error("Particles: error in particlesLoaded callback", error);
      }
    })();
  });

  createEffect(() => {
    const currentContainer = container(),
      theme = props.theme;

    if (!currentContainer || !theme || "isWorkerScene" in currentContainer) return;

    const currentThemeContainer = currentContainer as unknown as {
        loadTheme?: (name?: string) => Promise<void>;
      },
      loadTheme = currentThemeContainer.loadTheme;

    if (!loadTheme) return;

    void loadTheme(theme).catch((error: unknown) => {
      currentContainer.engine.getLogger().error(`Particles: error loading theme "${theme}"`, error);
    });
  });

  onCleanup(() => {
    ++loadId;
    untrack(() => container())?.destroy();
  });

  return (
    <div class={merged.class} id={merged.id}>
      {/* An unfinished load still owns its canvas until its cleanup completes. */}
      <For each={[merged.id]}>
        {() => (
          <canvas
            ref={canvasElement}
            class={merged.canvasClass}
            style={{
              ...merged.style,
              width: merged.width,
              height: merged.height,
            }}
          />
        )}
      </For>
    </div>
  );
};

export default Particles;
