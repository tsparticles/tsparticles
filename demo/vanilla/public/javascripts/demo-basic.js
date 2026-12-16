(async () => {
  const engine = tsParticles.createEngine();
  await loadBasic(engine);

  const canvas = document.getElementById("tsparticles-canvas");
  const workerMode = new URLSearchParams(location.search).get("worker") === "1";
  const status = document.getElementById("tsparticles-mode");

  if (status) {
    status.textContent = workerMode ? "Worker mode" : "DOM mode";
  }

  const options = {
      name: "Big Particles",
      particles: {
        number: {
          value: 30,
        },
        paint: {
          color: {
            value: ["#5bc0eb", "#fde74c", "#9bc53d", "#e55934", "#fa7921"],
          },
        },
        shape: {
          type: "circle",
        },
        opacity: {
          value: {
            min: 0.4,
            max: 0.8,
          },
        },
        size: {
          value: {
            min: 300,
            max: 400,
          },
          animation: {
            enable: true,
            speed: 100,
            sync: false,
          },
        },
        move: {
          enable: true,
          speed: 10,
          direction: "top",
        },
      },
      background: {
        color: "#ffffff",
      },
  };

  if (workerMode) {
    try {
      const { createSceneHost } = await import("/tsparticles-engine/esm/host.js");
      const host = createSceneHost({
        engine,
        profile: {
          createWorker: () => new Worker("/javascripts/basic-worker.js", { type: "classic" }),
        },
      });
      await host.load({
        id: "basic-demo",
        element: canvas,
        options: { ...options, worker: true },
      });
      return;
    } catch (error) {
      console.error("Managed Basic worker failed; local fallback will be used", error);
    }
  }

  await engine.load({
    id: "basic-demo",
    element: canvas,
    options,
  });
})();
