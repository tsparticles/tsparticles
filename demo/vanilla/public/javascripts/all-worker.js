importScripts("/tsparticles-all/tsparticles.all.bundle.min.js");

let attachReserved = false;
let container;
let engine;
let firstSoundGesture = false;

if (typeof AudioContext === "undefined") {
  globalThis.AudioContext = class {
    constructor() {
      this.state = "running";
      this.currentTime = 0;
      this.destination = {};
    }

    resume() {
      this.state = "running";
      return Promise.resolve();
    }

    close() {
      this.state = "closed";
      return Promise.resolve();
    }

    createGain() {
      return {
        gain: { value: 1 },
        connect() {},
        disconnect() {},
      };
    }

    createOscillator() {
      return {
        type: "sine",
        frequency: { value: 0 },
        connect() {},
        disconnect() {},
        addEventListener() {},
        start() {},
        stop() {},
      };
    }

    createBufferSource() {
      return {
        loop: false,
        buffer: undefined,
        connect() {},
        disconnect() {},
        addEventListener() {},
        start() {},
        stop() {},
      };
    }

    decodeAudioData() {
      return Promise.resolve({ duration: 0 });
    }
  };
}

function ack(requestId, extra = {}) {
  self.postMessage({
    type: "ack",
    ok: true,
    requestId,
    ...extra,
  });
}

self.onmessage = async event => {
  const message = event.data;

  if (message?.type === "attach") {
    if (attachReserved || container) {
      self.postMessage({
        type: "error",
        requestId: message.requestId,
        error: "worker scene slot is already reserved or occupied",
      });
      return;
    }

    attachReserved = true;
    firstSoundGesture = false;

    try {
      engine = tsParticles.createEngine();
      await loadAll(engine);
      container = await engine.load({
        id: message.id,
        element: message.element,
        canvasMetrics: message.canvasMetrics,
        options: message.options,
      });
      const sounds = container.actualOptions.sounds;

      if (sounds?.enable) {
        const sources = [];

        for (const event of sounds.events) {
          const audio = Array.isArray(event.audio) ? event.audio : [event.audio];

          for (const item of audio) {
            const source = typeof item === "string" ? item : item?.source;

            if (typeof source === "string") {
              sources.push(source);
            }
          }
        }

        if (sounds.events.length > 0) {
          self.postMessage({
            type: "worker-audio-preload",
            sources: [...new Set(sources)],
          });
        }

        for (const event of sounds.events) {
          const eventNames = Array.isArray(event.event) ? event.event : [event.event];

          for (const eventName of eventNames) {
            if (typeof eventName !== "string") {
              continue;
            }

            engine.addEventListener(eventName, () => {
              const audio = event.audio,
                selectedAudio = Array.isArray(audio)
                  ? audio[Math.floor(engine.getRandomFn()() * audio.length)]
                  : audio;

              self.postMessage({
                type: "worker-audio-cue",
                eventName,
                volume: sounds.volume?.value ?? sounds.volume ?? 100,
                cues: [
                  {
                    audio: selectedAudio,
                    melodies: event.melodies,
                    notes: event.notes,
                  },
                ],
              });
            });
          }
        }
      }
      attachReserved = false;

      self.postMessage({
        type: "ready",
        requestId: message.requestId,
        count: container?.particles.count ?? 0,
        width: container?.canvas.renderCanvas.width,
        height: container?.canvas.renderCanvas.height,
        ratio: container?.retina.pixelRatio,
      });
    } catch (error) {
      attachReserved = false;
      container = undefined;
      self.postMessage({
        type: "error",
        requestId: message.requestId,
        error: error instanceof Error ? error.message : String(error),
      });
    }

    return;
  }

  if (!container) {
    if (message.type === "pointer" || message.type === "wheel") {
      return;
    }

    self.postMessage({
      type: "ack",
      ok: false,
      requestId: message.requestId,
      error: "worker scene is not attached",
    });
    return;
  }

  try {
    if (message.type === "pause") {
      container.pause();
      ack(message.requestId, { count: container.particles.count, ratio: container.retina.pixelRatio });
    } else if (message.type === "play") {
      container.play();
      ack(message.requestId, { count: container.particles.count, ratio: container.retina.pixelRatio });
    } else if (message.type === "visibility") {
      if (container.actualOptions.pauseOnBlur && container.pageHidden !== message.hidden) {
        container.pageHidden = message.hidden;
        if (message.hidden) {
          container.pause(true);
        } else if (container.animationStatus) {
          container.play(true, true);
        }
      }
      ack(message.requestId, { count: container.particles.count, ratio: container.retina.pixelRatio });
    } else if (message.type === "pointer") {
      const record = message.record;
      const mouse = container.interactionManager?.interactivityData?.mouse;
      const interactivityData = container.interactionManager?.interactivityData;

      if (record.kind === "down") {
        container.muted = false;
        self.postMessage({
          type: "worker-audio-gesture",
        });
        if (!firstSoundGesture) {
          firstSoundGesture = true;
          engine.dispatchEvent("soundsUnmuted");
        }

        if (typeof AudioContext !== "undefined") {
          container.audioContext ??= new AudioContext();
          void container.audioContext.resume();
          self.postMessage({
            type: "worker-audio-state",
            state: container.audioContext.state,
          });
        }
      }

      if (mouse) {
        const ratio = container.retina.pixelRatio;

        if (record.kind === "leave") {
          if (interactivityData) {
            interactivityData.status = "pointerleave";
          }
          mouse.inside = false;
          mouse.clicking = false;
          delete mouse.position;
          delete mouse.clickPosition;
          delete mouse.downPosition;
        } else {
          if (interactivityData) {
            interactivityData.status =
              record.kind === "down" ? "pointerdown" : record.kind === "up" ? "pointerup" : "pointermove";
          }
          const position = {
            x: record.x * ratio,
            y: record.y * ratio,
          };

          mouse.inside = true;
          mouse.position = position;

          if (record.kind === "down") {
            mouse.clicking = true;
            mouse.downPosition = { ...position };
          } else if (record.kind === "up") {
            mouse.clicking = false;
            mouse.clickPosition = { ...position };
            mouse.clickTime = record.clickTime ?? performance.now();
            const onClick = container.actualOptions?.interactivity?.events?.onClick;

            if (onClick?.enable !== false) {
              const configuredModes = onClick?.mode;
              const modes = Array.isArray(configuredModes)
                ? configuredModes
                : typeof configuredModes === "string"
                  ? [configuredModes]
                  : [];

              for (const mode of modes) {
                container.interactionManager?.handleClickMode(mode);
              }
            }
          }
        }

        self.postMessage({
          type: "worker-pointer-state",
          status: interactivityData?.status,
          position: mouse.position,
          inside: mouse.inside,
        });
      }

      // Pointer updates are one-way input; only command replies should use the request ID.
    } else if (message.type === "resize") {
      await container.canvas.updateMetrics(message.metrics);
      ack(message.requestId, {
        count: container.particles.count,
        width: container.canvas.renderCanvas.width,
        height: container.canvas.renderCanvas.height,
        ratio: container.retina.pixelRatio,
      });
    } else if (message.type === "wheel") {
      // Wheel replay is not implemented in the worker runtime.
    } else if (message.type === "destroy") {
      container.destroy();
      container = undefined;
      self.postMessage({
        type: "destroyed",
        requestId: message.requestId,
        remaining: engine?.items.length ?? 0,
      });
    } else {
      ack(message.requestId, { count: container.particles.count, ratio: container.retina.pixelRatio });
    }
  } catch (error) {
    if (message.type === "pointer" || message.type === "wheel") {
      return;
    }

    self.postMessage({
      type: "ack",
      ok: false,
      requestId: message.requestId,
      error: error instanceof Error ? error.message : String(error),
    });
  }
};
