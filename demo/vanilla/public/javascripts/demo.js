(async () => {
  const engine = globalThis.tsParticles.createEngine();
  globalThis.tsParticles.loadConfigs(engine);
  const workerMode = new URLSearchParams(location.search).get("worker") === "1";
  let sceneHost;
  let workerScene;
  let workerPointerSequence = 0;
  let hostAudioContext;
  let workerBackgroundAnimation;
  let workerBackgroundCanvas;

  const isWorkerSceneHandle = scene => scene && typeof scene.updatePointer === "function";

  const applyWorkerCanvasBackground = (canvas, options) => {
    const background = options?.background,
      color = background?.color,
      draw = options?.background?.draw ?? options?.backgroundMask?.cover?.draw;

    if (typeof draw === "function") {
      canvas.style.backgroundColor = "";
      canvas.style.backgroundImage = "";
      canvas.style.backgroundPosition = "";
      canvas.style.backgroundRepeat = "";
      canvas.style.backgroundSize = "";
    } else {
      canvas.style.backgroundColor = typeof color === "string" ? color : "";
      canvas.style.backgroundImage = typeof background?.image === "string" ? background.image : "";
      canvas.style.backgroundPosition = typeof background?.position === "string" ? background.position : "";
      canvas.style.backgroundRepeat = typeof background?.repeat === "string" ? background.repeat : "";
      canvas.style.backgroundSize = typeof background?.size === "string" ? background.size : "";
    }

    workerBackgroundCanvas?.remove();
    workerBackgroundCanvas = undefined;

    if (workerBackgroundAnimation !== undefined) {
      cancelAnimationFrame(workerBackgroundAnimation);
      workerBackgroundAnimation = undefined;
    }

    if (typeof draw !== "function") {
      return;
    }

    const parent = canvas.parentElement;

    if (!parent) {
      return;
    }

    const backgroundCanvas = document.createElement("canvas");

    backgroundCanvas.id = "tsparticles-background-canvas";
    backgroundCanvas.style.position = "absolute";
    backgroundCanvas.style.inset = "0";
    backgroundCanvas.style.width = "100%";
    backgroundCanvas.style.height = "100%";
    backgroundCanvas.style.zIndex = "0";
    parent.insertBefore(backgroundCanvas, canvas);
    workerBackgroundCanvas = backgroundCanvas;
    canvas.style.position = "relative";
    canvas.style.zIndex = "1";

    const context = backgroundCanvas.getContext("2d");

    if (!context) {
      return;
    }

    let previousTime = performance.now();

    const animate = time => {
      const rect = backgroundCanvas.getBoundingClientRect(),
        ratio = globalThis.devicePixelRatio || 1,
        width = Math.max(1, Math.floor(rect.width * ratio)),
        height = Math.max(1, Math.floor(rect.height * ratio));

      if (backgroundCanvas.width !== width) {
        backgroundCanvas.width = width;
      }
      if (backgroundCanvas.height !== height) {
        backgroundCanvas.height = height;
      }

      draw(context, { value: time - previousTime });
      previousTime = time;
      workerBackgroundAnimation = requestAnimationFrame(animate);
    };

    workerBackgroundAnimation = requestAnimationFrame(animate);
  };

  const attachWorkerPointerListeners = (canvas, scene) => {
    if (!canvas || !scene) {
      return;
    }

    const updatePointer = (kind, event) => {
      const rect = canvas.getBoundingClientRect(),
        record = {
          kind,
          layoutRevision: 0,
          pointerId: event.pointerId,
          pointerType: event.pointerType,
          sequence: ++workerPointerSequence,
          x: event.clientX - rect.left,
          y: event.clientY - rect.top,
        };

      scene.updatePointer(record);
    };

    let pendingMove;
    let moveFrame;

    canvas.addEventListener("pointermove", event => {
      pendingMove = event;

      if (moveFrame !== undefined) {
        return;
      }

      moveFrame = requestAnimationFrame(() => {
        moveFrame = undefined;

        if (pendingMove) {
          updatePointer("move", pendingMove);
          pendingMove = undefined;
        }
      });
    });
    canvas.addEventListener("pointerdown", event => {
      if (!hostAudioContext) {
        const AudioContextClass = globalThis.AudioContext ?? globalThis.webkitAudioContext;

        if (AudioContextClass) {
          hostAudioContext = new AudioContextClass();
          void hostAudioContext.resume();
        }
      } else if (hostAudioContext.state === "suspended") {
        void hostAudioContext.resume();
      }

      updatePointer("down", event);
    });
    canvas.addEventListener("pointerup", event => updatePointer("up", event));
    canvas.addEventListener("pointerleave", event => {
      if (moveFrame !== undefined) {
        cancelAnimationFrame(moveFrame);
        moveFrame = undefined;
      }
      pendingMove = undefined;
      updatePointer("leave", event);
    });
    canvas.addEventListener("wheel", event => {
      const rect = canvas.getBoundingClientRect();

      scene.updateWheel({
        ctrlKey: event.ctrlKey,
        deltaY: event.deltaY,
        layoutRevision: 0,
        metaKey: event.metaKey,
        sequence: ++workerPointerSequence,
        x: event.clientX - rect.left,
        y: event.clientY - rect.top,
      });
    });
  };
  const initParticles = async engine => {
    await loadAll(engine);
  };

  const stats = new Stats({
    glass: false,
    defaultPanelMode: "hardcore",
  });

  console.log(stats);

  for (const panel of stats._panels) {
    panel.thresholds = [];
    panel.mode = "hardcore";
  }

  const countPanel = stats.addPanel("count", "#994", 0, () => {
    const container = engine.item(0);

    if (container) {
      maxParticles = Math.max(container.particles.count, maxParticles);

      return {
        value: container.particles.count,
        maxValue: maxParticles,
      };
    }
  });

  countPanel.mode = "hardcore";

  let maxParticles = 0;
  stats.showPanel(0);
  stats.dom.style.position = "absolute";
  stats.dom.style.left = "3px";
  stats.dom.style.top = "3px";
  stats.dom.id = "stats-graph";

  let initStats = function () {
    const update = function () {
      stats.begin();
      stats.end();

      requestAnimationFrame(update);
    };

    requestAnimationFrame(update);
  };

  const particlesCount = document.getElementById("particles-count");

  setInterval(() => {
    if (!window.tsParticles) {
      return;
    }

    const container = engine.item(0);

    if (container) {
      particlesCount.innerText = `${container.particles.count}`;
    }
  }, 100);

  let updateParticles = async (editor, presetId) => {
    if (presetId === "divEvents") {
      document.querySelectorAll(".bubble").forEach(elem => {
        elem.classList.add("d-block");
        elem.classList.remove("d-none");
      });
      document.querySelectorAll(".repulse").forEach(elem => {
        elem.classList.add("d-block");
        elem.classList.remove("d-none");
      });
      document.querySelectorAll(".bounce").forEach(elem => {
        elem.classList.add("d-block");
        elem.classList.remove("d-none");
      });
    } else {
      document.querySelectorAll(".bubble").forEach(elem => {
        elem.classList.add("d-none");
        elem.classList.remove("d-block");
      });
      document.querySelectorAll(".repulse").forEach(elem => {
        elem.classList.add("d-none");
        elem.classList.remove("d-block");
      });
      document.querySelectorAll(".bounce").forEach(elem => {
        elem.classList.add("d-none");
        elem.classList.remove("d-block");
      });
    }

    const selectedOptions = engine.pluginManager.configs[presetId];
    let particles;

    const useWorkerScene =
      workerMode &&
      sceneHost &&
      !selectedOptions.polygon?.enable &&
      typeof selectedOptions.backgroundMask?.cover?.draw !== "function";

    if (useWorkerScene) {
      if (workerScene) {
        await workerScene.destroy();
      }

      const existingParticles = engine.item(0);

      if (existingParticles) {
        await existingParticles.destroy();
      }

      const element = document.getElementById("tsparticles");

      element.querySelectorAll("canvas").forEach(canvas => canvas.remove());

      const canvas = document.createElement("canvas");

      canvas.id = "tsparticles-canvas";
      element.appendChild(canvas);
      applyWorkerCanvasBackground(canvas, editor.get());
      applyWorkerCanvasBackground(canvas, selectedOptions);

      particles = await sceneHost.load({
        id: "tsparticles",
        element: canvas,
        options: {
          ...selectedOptions,
          background: {
            ...selectedOptions.background,
            draw: undefined,
          },
          backgroundMask: selectedOptions.backgroundMask
            ? {
                ...selectedOptions.backgroundMask,
                enable:
                  selectedOptions.backgroundMask.cover?.draw === undefined
                    ? selectedOptions.backgroundMask.enable
                    : false,
                cover: {
                  ...selectedOptions.backgroundMask.cover,
                  draw: undefined,
                },
              }
            : undefined,
          worker: true,
        },
      });
      if (!isWorkerSceneHandle(particles)) {
        workerScene = undefined;
        element.querySelectorAll("canvas").forEach(canvas => canvas.remove());
        particles = await engine.load({
          id: "tsparticles",
          options: selectedOptions,
        });
      } else {
        workerScene = particles;
        attachWorkerPointerListeners(canvas, workerScene);
      }
    } else {
      if (workerScene) {
        await workerScene.destroy();
        workerScene = undefined;
      }

      const existingParticles = engine.item(0);

      if (existingParticles) {
        await existingParticles.destroy();
      }

      const element = document.getElementById("tsparticles");

      element.querySelectorAll("canvas").forEach(canvas => canvas.remove());

      particles = engine.item(0);

      if (!particles) {
        particles = await engine.load({
          id: "tsparticles",
          options: selectedOptions,
        });
      } else {
        await particles.reset(selectedOptions);
      }
    }

    if (!particles) {
      return;
    }

    localStorage.presetId = presetId;

    const omit = obj => {
      return _.omitBy(obj, (value, key) => {
        return _.startsWith(key, "_");
      });
    };

    const transform = obj => {
      return _.transform(omit(obj), function (result, value, key) {
        if (_.isArray(value)) {
          result[key] = value.map(item => {
            return _.isArray(item) ? transform(item) : _.isObject(item) ? transform(omit(item)) : item;
          });
        } else if (_.isObject(value)) {
          result[key] = transform(omit(value));
        } else {
          result[key] = value;
        }
      });
    };

    if (workerMode) {
      editor.update(transform(selectedOptions));
    } else {
      editor.update(transform(particles.options));
    }
  };

  const omit = (obj, keys) => {
    if (!keys.length) return obj;
    const key = keys.pop();
    const parts = key.split(".");
    if (parts.length > 1) {
      const { [parts[0]]: todo, ...rest } = obj;
      return {
        ...omit(rest, keys),
        [parts[0]]: omit(todo, [parts[1]]),
      };
    }
    const { [key]: omitted, ...rest } = obj;
    return omit(rest, keys);
  };

  let initSidebar = function () {
    const rightCaret = document.body.querySelector(".caret-right");
    const leftCaret = document.body.querySelector(".caret-left");
    const sidebar = document.getElementById("sidebar");
    const sidebarHidden = sidebar.hasAttribute("hidden");

    if (sidebarHidden) {
      leftCaret.setAttribute("hidden", "");
      rightCaret.removeAttribute("hidden");
    } else {
      rightCaret.setAttribute("hidden", "");
      leftCaret.removeAttribute("hidden");
    }
  };

  let toggleSidebar = function () {
    const rightCaret = document.body.querySelector(".caret-right");
    const leftCaret = document.body.querySelector(".caret-left");
    const sidebar = document.getElementById("sidebar");
    const sidebarHidden = sidebar.hasAttribute("hidden");

    if (sidebarHidden) {
      rightCaret.setAttribute("hidden", "");
      leftCaret.removeAttribute("hidden");
      sidebar.removeAttribute("hidden");
    } else {
      leftCaret.setAttribute("hidden", "");
      rightCaret.removeAttribute("hidden");
      sidebar.setAttribute("hidden", "");
    }

    if (!workerScene) {
      engine.item(0)?.refresh();
    }
  };

  document.addEventListener("DOMContentLoaded", async () => {
    await initParticles(engine);

    if (workerMode) {
      try {
        const { createSceneHost } = await import("/tsparticles-engine/esm/dist/host.js");
        sceneHost = createSceneHost({
          engine,
          profile: {
            createWorker: () => new Worker("/javascripts/all-worker.js", { type: "classic" }),
          },
        });
      } catch (error) {
        console.error("Unable to initialize worker scene host", error);
        sceneHost = undefined;
      }
    }

    const status = document.getElementById("tsparticles-mode");

    if (status) {
      status.textContent = workerMode && sceneHost ? "Worker mode" : "DOM mode";
    }

    for (const presetId in engine.pluginManager.configs) {
      const preset = engine.pluginManager.configs[presetId];

      const option = document.createElement("option");
      option.value = presetId;
      option.text = preset.name || presetId;

      document.getElementById("presets").appendChild(option);
    }

    const element = document.getElementById("editor"),
      options = {
        mode: "form",
        modes: ["code", "form", "view", "preview", "text"], // allowed modes
        onError: function (err) {
          alert(err.toString());
        },
        onModeChange: function (newMode, oldMode) {},
        onChange: function () {},
      };
    const editor = new JSONEditor(element, options);

    const cmbPresets = document.getElementById("presets");
    let presetUpdateQueue = Promise.resolve();

    cmbPresets.onchange = () => {
      const presetId = cmbPresets.value;

      localStorage.presetId = presetId;

      presetUpdateQueue = presetUpdateQueue
        .then(async () => {
          if (cmbPresets.value !== presetId) {
            return;
          }

          await updateParticles(editor, presetId);
        })
        .catch(e => {
          console.error(e);
        });
    };

    if (!localStorage.presetId) {
      localStorage.presetId = "basic";
    }

    cmbPresets.value = localStorage.presetId;

    // Create a new 'change' event
    const event = new Event("change");

    // Dispatch it.
    cmbPresets.dispatchEvent(event);

    const btnUpdate = document.getElementById("btnUpdate");

    btnUpdate.onclick = function () {
      const currentOptions = editor.get(),
        useWorkerScene =
          workerMode &&
          sceneHost &&
          !currentOptions.polygon?.enable &&
          typeof currentOptions.backgroundMask?.cover?.draw !== "function";

      if (useWorkerScene) {
        const reload = async () => {
          if (workerScene) {
            await workerScene.destroy().catch(() => undefined);
            workerScene = undefined;
          }

          const existingParticles = engine.item(0);

          if (existingParticles) {
            await existingParticles.destroy();
          }

          const element = document.getElementById("tsparticles");

          element.querySelectorAll("canvas").forEach(canvas => canvas.remove());

          const canvas = document.createElement("canvas");

          canvas.id = "tsparticles-canvas";
          element.appendChild(canvas);
          applyWorkerCanvasBackground(canvas, currentOptions);

          const loadedScene = await sceneHost.load({
            id: "tsparticles",
            element: canvas,
            options: {
              ...currentOptions,
              background: {
                ...currentOptions.background,
                draw: undefined,
              },
              backgroundMask: currentOptions.backgroundMask
                ? {
                    ...currentOptions.backgroundMask,
                    enable:
                      currentOptions.backgroundMask.cover?.draw === undefined
                        ? currentOptions.backgroundMask.enable
                        : false,
                    cover: {
                      ...currentOptions.backgroundMask.cover,
                      draw: undefined,
                    },
                  }
                : undefined,
              worker: true,
            },
          });
          if (isWorkerSceneHandle(loadedScene)) {
            workerScene = loadedScene;
            attachWorkerPointerListeners(canvas, loadedScene);
          } else {
            workerScene = undefined;
            canvas.remove();
            await engine.load({
              id: "tsparticles",
              options: currentOptions,
            });
          }
        };

        reload();

        return;
      }

      const reloadDom = async () => {
        if (workerScene) {
          await workerScene.destroy().catch(() => undefined);
          workerScene = undefined;
        }

        const existingParticles = engine.item(0);

        if (existingParticles) {
          await existingParticles.destroy();
        }

        const element = document.getElementById("tsparticles");

        workerBackgroundCanvas?.remove();
        workerBackgroundCanvas = undefined;
        if (workerBackgroundAnimation !== undefined) {
          cancelAnimationFrame(workerBackgroundAnimation);
          workerBackgroundAnimation = undefined;
        }
        element.querySelectorAll("canvas").forEach(canvas => canvas.remove());

        let particles = engine.item(0);

        if (!particles) {
          particles = await engine.load({
            id: "tsparticles",
            options: currentOptions,
          });
        } else {
          await particles.reset(currentOptions);
        }
      };

      reloadDom();
    };

    document.body.querySelector("#stats").appendChild(stats.dom);

    const statsToggler = document.body.querySelector("#toggle-stats");

    statsToggler.addEventListener("click", function () {
      const statsEl = document.body.querySelector("#stats");
      if (statsEl.hasAttribute("hidden")) {
        statsEl.removeAttribute("hidden");
      } else {
        statsEl.setAttribute("hidden", "");
      }
    });

    const sidebarToggler = document.body.querySelector(".toggle-sidebar");

    sidebarToggler.addEventListener("click", function () {
      toggleSidebar();
    });

    document.getElementById("export-image").addEventListener("click", function () {
      const container = engine.item(0);

      if (container) {
        container.export("image").then(function (blob) {
          const modalBody = document.body.querySelector("#exportModal .modal-body .modal-body-content");

          modalBody.innerHTML = "";
          modalBody.style.backgroundColor = container.canvas.domElement.style.backgroundColor;
          modalBody.style.backgroundImage = container.canvas.domElement.style.backgroundImage;
          modalBody.style.backgroundPosition = container.canvas.domElement.style.backgroundPosition;
          modalBody.style.backgroundRepeat = container.canvas.domElement.style.backgroundRepeat;
          modalBody.style.backgroundSize = container.canvas.domElement.style.backgroundSize;

          const image = document.createElement("img");

          image.className = "img-fluid";
          image.onload = () => URL.revokeObjectURL(image.src);
          image.src = URL.createObjectURL(blob);

          modalBody.appendChild(image);

          const exportModal = new bootstrap.Modal(document.getElementById("exportModal"));

          exportModal.show();
        });
      }
    });

    document.getElementById("export-video").addEventListener("click", function () {
      const container = engine.item(0);

      if (container) {
        container.export("video").then(function (blob) {
          const modalBody = document.body.querySelector("#exportModal .modal-body .modal-body-content");

          modalBody.innerHTML = "";
          modalBody.style.backgroundColor = container.canvas.domElement.style.backgroundColor;
          modalBody.style.backgroundImage = container.canvas.domElement.style.backgroundImage;
          modalBody.style.backgroundPosition = container.canvas.domElement.style.backgroundPosition;
          modalBody.style.backgroundRepeat = container.canvas.domElement.style.backgroundRepeat;
          modalBody.style.backgroundSize = container.canvas.domElement.style.backgroundSize;

          const downloadLink = document.createElement("a");

          downloadLink.className = "btn btn-primary";
          downloadLink.download = "particles.mp4";
          downloadLink.href = URL.createObjectURL(blob);
          downloadLink.innerText = "Download";

          const video = document.createElement("video");

          video.className = "img-fluid";
          video.onload = () => URL.revokeObjectURL(image.src);
          video.autoplay = true;
          video.controls = true;
          video.loop = true;
          video.src = URL.createObjectURL(blob);
          video.load();

          modalBody.appendChild(video);
          modalBody.appendChild(downloadLink);

          const exportModal = new bootstrap.Modal(document.getElementById("exportModal"));

          exportModal.show();
        });
      }
    });

    document.getElementById("export-config").addEventListener("click", function () {
      const container = engine.item(0);

      if (container) {
        container.export("json").then(function (blob) {
          blob.text().then(function (json) {
            const modalBody = document.body.querySelector("#exportModal .modal-body .modal-body-content");

            modalBody.innerHTML = `<pre>${json}</pre>`;

            const exportModal = new bootstrap.Modal(document.getElementById("exportModal"));

            exportModal.show();
          });
        });
      }
    });

    document.getElementById("codepen-export").addEventListener("click", function () {
      const container = engine.item(0);

      if (container) {
        const form = document.getElementById("code-pen-form");
        const inputData = document.getElementById("code-pen-data");
        const particlesContainer = document.getElementById("tsparticles");
        const data = {
          html: `<!-- tsParticles - https://particles.js.org - https://github.com/tsparticles/tsparticles -->
<div id="tsparticles"></div>`,
          css: `/* ---- reset ---- */
body {
    margin: 0;
    font: normal 75% Arial, Helvetica, sans-serif;
}

canvas {
    display: block;
    vertical-align: bottom;
}
/* ---- tsparticles container ---- */
#tsparticles {
    position: absolute;
    width: 100%;
    height: 100%;
    background-color: ${particlesContainer.style.backgroundColor};
    background-image: ${particlesContainer.style.backgroundImage};
    background-repeat: ${particlesContainer.style.backgroundRepeat};
    background-size: ${particlesContainer.style.backgroundSize};
    background-position: ${particlesContainer.style.backgroundPosition};
}`,
          js: `const engine = tsParticles.createEngine(); await loadAll(engine); await engine.load({ id: "tsparticles", options: ${JSON.stringify(container.options)} });`,
          js_external: "https://cdn.jsdelivr.net/npm/tsparticles@1/tsparticles.min.js",
          title: "tsParticles example",
          description: "This pen was created with tsParticles from https://particles.js.org",
          tags: "tsparticles, javascript, typescript, design, animation",
          editors: "001",
        };

        inputData.value = JSON.stringify(data).replace(/"/g, "&quot;").replace(/'/g, "&apos;");

        form.submit();
      }
    });

    initSidebar();
    initStats();
  });
})();
