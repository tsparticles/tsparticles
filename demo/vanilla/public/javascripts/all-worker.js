importScripts("/tsparticles-all/tsparticles.all.bundle.min.js");

let attachReserved = false;
let container;
let engine;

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

    try {
      engine = tsParticles.createEngine();
      await loadAll(engine);
      container = await engine.load({
        id: message.id,
        element: message.element,
        canvasMetrics: message.canvasMetrics,
        options: message.options,
      });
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
    } else if (message.type === "pointer") {
      const record = message.record;
      const mouse = container.interactionManager?.interactivityData?.mouse;

      if (mouse) {
        const ratio = container.retina.pixelRatio;

        if (record.kind === "leave") {
          mouse.inside = false;
          mouse.clicking = false;
          delete mouse.position;
          delete mouse.clickPosition;
          delete mouse.downPosition;
        } else {
          const position = {
            x: record.x * ratio,
            y: record.y * ratio,
          };

          mouse.inside = true;
          mouse.position = position;

          if (record.kind === "down") {
            mouse.clicking = true;
            mouse.downPosition = { ...position };
            mouse.clickTime = record.clickTime;
          } else if (record.kind === "up") {
            mouse.clicking = false;
            mouse.clickPosition = { ...position };
          }
        }
      }

      ack(message.requestId, { count: container.particles.count, ratio: container.retina.pixelRatio });
    } else if (message.type === "resize") {
      await container.canvas.updateMetrics(message.metrics);
      ack(message.requestId, {
        count: container.particles.count,
        width: container.canvas.renderCanvas.width,
        height: container.canvas.renderCanvas.height,
        ratio: container.retina.pixelRatio,
      });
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
    self.postMessage({
      type: "ack",
      ok: false,
      requestId: message.requestId,
      error: error instanceof Error ? error.message : String(error),
    });
  }
};
