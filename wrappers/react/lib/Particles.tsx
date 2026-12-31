import type { Container } from "@tsparticles/engine";
import type { WorkerSceneHandle } from "@tsparticles/worker/host";
import { FC, useEffect, useRef } from "react";
import type { IParticlesProps } from "./IParticlesProps";
import { useParticlesProvider } from "./ParticlesProvider";

const Particles: FC<IParticlesProps> = props => {
  const { className, id, options, particlesLoaded, style, url, worker, workerProfile } = props;
  const { engine, loaded } = useParticlesProvider();
  const containerRef = useRef<Container | WorkerSceneHandle | undefined>(undefined);

  useEffect(() => {
    if (!loaded) {
      return;
    }

    const particleId = id ?? "tsparticles";

    let cancelled = false;

    const canvas = worker ? (document.getElementById(particleId) as HTMLCanvasElement | null) : undefined;
    const loading =
      worker && canvas
        ? import("@tsparticles/worker/host").then(({ createSceneHost }) =>
            createSceneHost({ engine, ...(workerProfile && { profile: workerProfile }) }).load({
              id: particleId,
              element: canvas,
              url,
              options: { ...options, worker: true },
            }),
          )
        : engine.load({ id: particleId, url, options });

    void loading
      .then(c => {
        if (cancelled) {
          /* a newer effect owns the animation now, so a container from this load is not referenced anymore */
          c?.destroy();

          return;
        }

        if (c && "destroyed" in c && c.destroyed) {
          return;
        }

        if (!document.getElementById(particleId)) {
          c?.destroy();

          return;
        }

        containerRef.current = c;

        void (async () => {
          try {
            await particlesLoaded?.(c);
          } catch (error) {
            engine.getLogger().error("Particles: error in particlesLoaded callback", error);
          }
        })();
      })
      .catch(error => {
        if (!cancelled) {
          engine.getLogger().error("Particles: error loading particles", error);
        }
      });

    return () => {
      cancelled = true;

      void containerRef.current?.destroy();

      containerRef.current = undefined;
    };
  }, [engine, id, loaded, options, particlesLoaded, url, worker, workerProfile]);

  /* An unfinished load still owns its canvas until its cleanup completes. */
  return worker ? (
    <canvas key={id ?? "tsparticles"} id={id ?? "tsparticles"} className={className} style={style}></canvas>
  ) : (
    <div key={id ?? "tsparticles"} id={id ?? "tsparticles"} className={className} style={style}></div>
  );
};

export default Particles;
