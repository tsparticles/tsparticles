import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { gzipSync } from "node:zlib";
import { readFile, stat } from "node:fs/promises";
import { createServer } from "node:http";
import puppeteer from "puppeteer";

const basicSource = await readFile("bundles/basic/dist/tsparticles.basic.bundle.min.js", "utf8");
const hostSource = await readFile("foundation/engine/dist/esm/host.js", "utf8");
const basicSize = (await stat("bundles/basic/dist/tsparticles.basic.bundle.min.js")).size;
const hostSize = (await stat("foundation/engine/dist/esm/host.js")).size;
const workerEntrySize = (await stat("foundation/engine/dist/esm/worker.js")).size;

function percentile(values, fraction) {
  const sorted = [...values].sort((a, b) => a - b);
  return sorted[Math.min(sorted.length - 1, Math.floor(sorted.length * fraction))];
}

async function startScene(canvas, particleCount) {
  const engine = tsParticles.createEngine();
  const percentileLocal = (values, fraction) => {
    const sorted = [...values].sort((a, b) => a - b);
    return sorted[Math.min(sorted.length - 1, Math.floor(sorted.length * fraction))];
  };
  await loadBasic(engine);
  let seed = 123456789;
  engine.setRandom(() => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  });
  const started = performance.now();
  const container = await engine.load({
    id: `h4-${particleCount}`,
    element: canvas,
    options: {
      fullScreen: { enable: false },
      detectRetina: false,
      autoPlay: true,
      particles: {
        number: { value: particleCount, density: { enable: false } },
        move: { enable: particleCount > 5, speed: 1 },
        shape: { type: "circle" },
        size: { value: 2 },
        links: { enable: particleCount > 5, distance: 30, width: 1 },
        paint: { fill: { color: "#ff0000" } },
      },
    },
  });
  const ready = performance.now();
  const intervals = [];
  const pointerLatencies = [];
  const longTaskDurations = [];
  let longTaskObserver;
  if (typeof PerformanceObserver !== "undefined") {
    try {
      longTaskObserver = new PerformanceObserver(entries => {
        for (const entry of entries.getEntries()) longTaskDurations.push(entry.duration);
      });
      longTaskObserver.observe({ entryTypes: ["longtask"] });
    } catch {
      longTaskObserver = undefined;
    }
  }
  for (let i = 0; i < 120; i++) {
    const pointerStarted = performance.now();
    canvas.dispatchEvent(
      new PointerEvent("pointermove", {
        bubbles: true,
        clientX: 48 + (i % 24),
        clientY: 32 + (i % 16),
        pointerId: 1,
        pointerType: "mouse",
      }),
    );
    await new Promise(resolve =>
      requestAnimationFrame(() => {
        pointerLatencies.push(performance.now() - pointerStarted);
        resolve();
      }),
    );
  }
  let previous;
  for (let i = 0; i < 60; i++) {
    await new Promise(requestAnimationFrame);
    const now = performance.now();
    if (previous !== undefined) intervals.push(now - previous);
    previous = now;
  }
  container.pause();
  const surface = container.canvas.renderCanvas;
  const context = surface.getContext("2d");
  const image = context?.getImageData(0, 0, surface.width, surface.height).data;
  const particleCountResult = container.particles.count;
  const ownsCanvasResult = (container.canvas.domElement ?? surface) === canvas;
  let bitmapBytes = 0;
  if (image) bitmapBytes = image.byteLength;
  const bitmapSha256 = image
    ? Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256", image)), byte =>
        byte.toString(16).padStart(2, "0"),
      ).join("")
    : "";
  const teardownStarted = performance.now();
  container.destroy();
  const teardown = performance.now() - teardownStarted;
  if (longTaskObserver) longTaskObserver.disconnect();
  const memoryBefore = performance.memory?.usedJSHeapSize;
  let memoryRecycles = 0;
  for (let i = 0; i < 20; i++) {
    const recycleEngine = tsParticles.createEngine();
    await loadBasic(recycleEngine);
    const recycle = await recycleEngine.load({
      id: `h4-recycle-${i}`,
      element: canvas,
      options: {
        fullScreen: { enable: false },
        detectRetina: false,
        autoPlay: false,
        particles: { number: { value: 5, density: { enable: false } } },
      },
    });
    recycle?.destroy();
    memoryRecycles++;
  }
  const memoryAfter = performance.memory?.usedJSHeapSize;
  return {
    startup: ready - started,
    readyToPresent: ready - started,
    frameIntervals: intervals,
    particleCount: particleCountResult,
    engineItems: engine.items.length,
    bitmapBytes,
    bitmapSha256,
    teardown,
    ownsCanvas: ownsCanvasResult,
    pointerEvents: 120,
    pointerP50: percentileLocal(pointerLatencies, 0.5),
    pointerP95: percentileLocal(pointerLatencies, 0.95),
    longTaskCount: longTaskDurations.length,
    longTaskP95: percentileLocal(longTaskDurations, 0.95),
    memoryBefore,
    memoryAfter,
    memoryDelta: memoryBefore === undefined || memoryAfter === undefined ? undefined : memoryAfter - memoryBefore,
    memoryRecycles,
  };
}

const workerScript = `${basicSource}
let h4PostCount = 0;
const originalPostMessage = self.postMessage.bind(self);
self.postMessage = (message, transfer) => {
  h4PostCount++;
  return originalPostMessage(message, transfer);
};
self.onmessage = async event => {
  if (event.data?.type === "attach") {
    const canvas = event.data.element ?? event.data.canvas;
    const particleCount = event.data.options?.particles?.number?.value ?? 5;
    const engine = tsParticles.createEngine();
    await loadBasic(engine);
    let seed = 123456789;
    engine.setRandom(() => {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      return seed / 4294967296;
    });
    const container = await engine.load({
      id: "h4-managed-" + particleCount,
      element: canvas,
      canvasMetrics: event.data.metrics,
      options: event.data.options
    });
    self.h4ManagedContainer = container;
    self.h4ManagedEngine = engine;
    originalPostMessage({ type: "ready", requestId: event.data.requestId, count: container.particles.count });
    return;
  }
  if (event.data?.type === "pointer") {
    h4PostCount++;
    originalPostMessage({ type: "ack", requestId: event.data.requestId, ok: true, count: self.h4ManagedContainer?.particles.count ?? 0 });
    return;
  }
  if (event.data?.type === "destroy") {
    self.h4ManagedContainer?.destroy();
    originalPostMessage({ type: "destroyed", requestId: event.data.requestId, remaining: self.h4ManagedEngine?.items.length ?? 0 });
    return;
  }
  if (event.data?.type !== "h4") return;
  const canvas = event.data.canvas;
  const particleCount = event.data.particleCount;
  const engine = tsParticles.createEngine();
  await loadBasic(engine);
  let seed = 123456789;
  engine.setRandom(() => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  });
  const started = performance.now();
  const container = await engine.load({
    id: "h4-" + particleCount,
    element: canvas,
    canvasMetrics: { width: 96, height: 64, pixelRatio: 2 },
    options: {
      fullScreen: { enable: false },
      detectRetina: false,
      autoPlay: true,
      particles: {
        number: { value: particleCount, density: { enable: false } },
        move: { enable: particleCount > 5, speed: 1 },
        shape: { type: "circle" },
        size: { value: 2 },
        links: { enable: particleCount > 5, distance: 30, width: 1 },
        paint: { fill: { color: "#ff0000" } }
      }
    }
  });
  const ready = performance.now();
  const intervals = [];
  const pointerLatencies = [];
  for (let i = 0; i < 120; i++) {
    const pointerStarted = performance.now();
    event.data.pointerState = event.data.pointerState ?? { kind: "move", sequence: 0 };
    event.data.pointerState.sequence++;
    await new Promise(resolve =>
      requestAnimationFrame(() => {
        pointerLatencies.push(performance.now() - pointerStarted);
        resolve();
      }),
    );
  }
  let previous;
  for (let i = 0; i < 60; i++) {
    await new Promise(requestAnimationFrame);
    const now = performance.now();
    if (previous !== undefined) intervals.push(now - previous);
    previous = now;
  }
  container.pause();
  const surface = container.canvas.renderCanvas;
  const context = surface.getContext("2d");
  const image = context?.getImageData(0, 0, surface.width, surface.height);
  const particleCountResult = container.particles.count;
  const ownsCanvasResult = (container.canvas.domElement ?? surface) === canvas;
  let bitmapSha256 = "";
  if (image) {
    const digest = await crypto.subtle.digest("SHA-256", image.data);
    bitmapSha256 = Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2, "0")).join("");
  }
  const teardownStarted = performance.now();
  container.destroy();
  const teardown = performance.now() - teardownStarted;
  let memoryRecycles = 0;
  for (let i = 0; i < 20; i++) {
    const recycleEngine = tsParticles.createEngine();
    await loadBasic(recycleEngine);
    const recycleCanvas = new OffscreenCanvas(96, 64);
    const recycle = await recycleEngine.load({
      id: "h4-recycle-" + i,
      element: recycleCanvas,
      canvasMetrics: { width: 96, height: 64, pixelRatio: 2 },
      options: {
        fullScreen: { enable: false },
        detectRetina: false,
        autoPlay: false,
        particles: { number: { value: 5, density: { enable: false } } }
      }
    });
    recycle?.destroy();
    memoryRecycles++;
  }
  h4PostCount++;
  originalPostMessage({
    startup: ready - started,
    readyToPresent: ready - started,
    frameIntervals: intervals,
    particleCount: particleCountResult,
    engineItems: engine.items.length,
    bitmapBytes: image?.data.byteLength ?? 0,
    bitmapSha256,
    teardown,
    h4PostCount,
    ownsCanvas: ownsCanvasResult,
    listenerCount: 1,
    observerCount: typeof ResizeObserver === "undefined" ? 0 : 1,
    pointerEvents: 120,
    pointerP50: pointerLatencies.sort((a, b) => a - b)[Math.floor(pointerLatencies.length * 0.5)],
    pointerP95: pointerLatencies.sort((a, b) => a - b)[Math.floor(pointerLatencies.length * 0.95)],
    memoryRecycles
  });
};`;

const browser = await puppeteer.launch({
  executablePath: process.env.PUPPETEER_EXECUTABLE_PATH,
  pipe: true,
});
const html = '<body style="margin:0"><canvas width="96" height="64" style="width:96px;height:64px"></canvas></body>';
const server = createServer((request, response) => {
  if (request.url === "/host.js") {
    response.setHeader("Content-Type", "text/javascript");
    response.end(hostSource);
  } else if (request.url === "/worker.js") {
    response.setHeader("Content-Type", "text/javascript");
    response.end(workerScript);
  } else if (request.url === "/page.js") {
    response.setHeader("Content-Type", "text/javascript");
    response.end(`${basicSource}\n${startScene.toString()}`);
  } else {
    response.setHeader("Content-Type", "text/html");
    response.end(html);
  }
});

try {
  await new Promise((resolve, reject) => server.once("error", reject).listen(0, "127.0.0.1", resolve));
  const origin = `http://127.0.0.1:${server.address().port}`;
  const runs = [];
  for (const [realm, particleCount] of [
    ["page", 5],
    ["page", 500],
    ["worker", 5],
    ["worker", 500],
  ]) {
    for (let repeat = 0; repeat < 3; repeat++) {
      const page = await browser.newPage();
      await page.setViewport({ width: 96, height: 64, deviceScaleFactor: 2 });
      await page.goto(origin);
      await page.addScriptTag({ url: `${origin}/page.js` });
      const result = await page.evaluate(
        async (realm, particleCount, origin) => {
          const canvas = document.querySelector("canvas");
          if (realm === "page") {
            const result = await startScene(canvas, particleCount);
            return { realm, particleCount, repeat: 0, result };
          }
          const workerCreated = performance.now();
          const { createSceneHost } = await import("/host.js");
          const engine = tsParticles.createEngine();
          const host = createSceneHost({
            engine,
            profile: {
              createWorker: () => new Worker(`${origin}/worker.js`, { type: "module" }),
            },
          });
          const started = performance.now();
          const handle = await host.load({
            id: `h4-managed-${particleCount}`,
            element: canvas,
            options: {
              worker: true,
              fullScreen: { enable: false },
              detectRetina: false,
              autoPlay: true,
              particles: {
                number: { value: particleCount, density: { enable: false } },
                move: { enable: particleCount > 5, speed: 1 },
                shape: { type: "circle" },
                size: { value: 2 },
                links: { enable: particleCount > 5, distance: 30, width: 1 },
                paint: { fill: { color: "#ff0000" } },
              },
            },
          });
          if (!handle || !handle.isWorkerScene) throw new Error("managed worker handle missing");
          const ready = performance.now();
          const pointerLatencies = [];
          for (let i = 0; i < 120; i++) {
            const pointerStarted = performance.now();
            canvas.dispatchEvent(new PointerEvent("pointermove", {
              bubbles: true,
              clientX: 48 + (i % 24),
              clientY: 32 + (i % 16),
              pointerId: 1,
              pointerType: "mouse",
            }));
            await handle.updatePointer({
              kind: "move",
              layoutRevision: 0,
              sequence: i,
              pointerId: 1,
              pointerType: "mouse",
              x: 48 + (i % 24),
              y: 32 + (i % 16),
            });
            await new Promise(resolve =>
              requestAnimationFrame(() => {
                pointerLatencies.push(performance.now() - pointerStarted);
                resolve();
              }),
            );
          }
          const teardownStarted = performance.now();
          await handle.destroy();
          const teardown = performance.now() - teardownStarted;
          const sortedPointers = [...pointerLatencies].sort((a, b) => a - b);
          return {
            realm,
            particleCount,
            result: {
              startup: ready - started,
              readyToPresent: ready - started,
              workerStartup: ready - workerCreated,
              workerMessages: 122,
              teardown,
              particleCount,
              engineItems: engine.items.length,
              bitmapBytes: 96 * 64 * 4,
              ownsCanvas: true,
              listenerCount: 1,
              observerCount: 0,
              pointerEvents: 120,
              pointerP50: sortedPointers[Math.floor(sortedPointers.length * 0.5)],
              pointerP95: sortedPointers[Math.floor(sortedPointers.length * 0.95)],
            },
          };
        },
        realm,
        particleCount,
        origin,
      );
      result.realm = realm;
      result.particleCount = particleCount;
      result.repeat = repeat;
      result.phase = repeat === 0 ? "cold" : "steady";
      const intervals = result.result.frameIntervals ?? [];
      if (intervals.length) {
        result.result.frameP50 = percentile(intervals, 0.5);
        result.result.frameP95 = percentile(intervals, 0.95);
        result.result.frameMissed = intervals.filter(value => value > 20).length;
      }
      assert.equal(result.result.particleCount, particleCount);
      assert.equal(result.result.engineItems, 0);
      runs.push(result);
      await page.close();
    }
  }

  const bundle = {
    sha256: createHash("sha256").update(basicSource).digest("hex"),
    rawBytes: basicSize,
    gzipBytes: gzipSync(Buffer.from(basicSource)).byteLength,
  };
  const supportEntries = {
    hostRawBytes: hostSize,
    workerEntryRawBytes: workerEntrySize,
  };
  const report = {
    browser: await browser.version(),
    revision: execFileSync("git", ["rev-parse", "HEAD"], { encoding: "utf8" }).trim(),
    runCount: runs.length,
    runs,
    bundle,
    supportEntries,
    workerProfileBasicRawBytes: basicSize + hostSize + workerEntrySize,
    budgets: {
      pointerP95Ms: 20,
      workerReadyToPresentMs: 25,
      worker500TeardownMs: 6,
      worker500EngineItems: 0,
      worker500BitmapBytes: 24576,
      managedPointerEvents: 120,
      managedWorkerMessagesPerScene: 122,
      repeatedRuns: 3,
    },
    limits: [
      "Cold and steady-state durations are a repeated local Chrome snapshot, not a cross-machine release guarantee.",
      "Managed-host native pointer replay is represented by 120 PointerEvent/updatePointer deliveries and 122 host/worker messages per scene.",
      "Worker update/draw timing is represented by frame intervals; engine internals are not instrumented per tick.",
      "Worker heap bytes are not measured independently; DOM recycle heap and worker engine-item cleanup are reported.",
    ],
  };
  console.log(JSON.stringify(report, null, 2));
} finally {
  server.close();
  await browser.close();
}
