import { checkHostMetrics } from "./check-host-metrics.mjs";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import puppeteer from "puppeteer";

const source = await readFile(process.env.BASIC_BUNDLE ?? "bundles/basic/dist/tsparticles.basic.bundle.min.js", "utf8");
const baseline = process.argv.includes("--baseline");
const hostSource = baseline ? undefined : await readFile("foundation/engine/dist/esm/host.js", "utf8");

// The page and the worker execute this same scene against the same built bundle.
async function startScene(canvas, detectRetina, canvasMetrics) {
  const engine = tsParticles.createEngine();
  let phase = "registration",
    seed = 123456789,
    randomCalls = 0;
  const events = [];
  for (const name of [
    "containerBuilt",
    "containerInit",
    "particlesSetup",
    "containerStarted",
    "containerPlay",
    "containerPaused",
    "containerStopped",
    "containerDestroyed",
  ]) {
    engine.addEventListener(name, () => events.push(name));
  }
  try {
    await loadBasic(engine);
    engine.setRandom(() => {
      randomCalls++;
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      return seed / 4294967296;
    });
    phase = "load";
    const container = await engine.load({
      id: "worker-basic",
      element: canvas,
      canvasMetrics,
      options: {
        ...(detectRetina === false && { detectRetina }),
        fullScreen: { enable: false },
        particles: {
          number: { value: 5, density: { enable: false } },
          move: { enable: false },
          shape: { type: "circle" },
          size: { value: 5 },
          paint: { fill: { color: "#ff0000" } },
        },
      },
    });
    phase = "presentation";
    const startupRandomCalls = randomCalls;
    for (let frame = 0; frame < 3; frame++) await new Promise(requestAnimationFrame);
    container.pause();
    const surface = container.canvas.renderCanvas;
    const { data } = surface.getContext("2d").getImageData(0, 0, surface.width, surface.height);
    const bitmapSha256 = Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256", data)), (byte) =>
      byte.toString(16).padStart(2, "0"),
    ).join("");
    let red = 0;
    for (let i = 0; i < data.length; i += 4) {
      if (data[i] > 200 && data[i + 1] < 50 && data[i + 2] < 50 && data[i + 3] > 200) red++;
    }
    return {
      result: {
        count: container.particles.count,
        bitmapSha256,
        red,
        width: surface.width,
        height: surface.height,
        ratio: container.retina.pixelRatio,
        ownsCanvas: (container.canvas.domElement ?? surface) === canvas,
        startupRandomCalls,
      },
      async refresh() {
        await container.refresh();
        container.pause();
        return {
          width: surface.width,
          height: surface.height,
          ratio: container.retina.pixelRatio,
          sameSurface: container.canvas.renderCanvas === surface,
        };
      },
      async resize(metrics) {
        await container.canvas.updateMetrics(metrics);
        return {
          width: surface.width,
          height: surface.height,
          ratio: container.retina.pixelRatio,
          count: container.particles.count,
          playing: container.animationStatus,
          sameSurface: container.canvas.renderCanvas === surface,
        };
      },
      async present() {
        container.play();
        for (let frame = 0; frame < 3; frame++) await new Promise(requestAnimationFrame);
        container.pause();
        return container.particles.count;
      },
      destroy() {
        container.destroy();
        return { remaining: engine.items.length, events };
      },
    };
  } catch (error) {
    return { result: { phase, error: error.message, remaining: engine.items.length } };
  }
}
async function runWorker({ data: { canvas, detectRetina, canvasMetrics } }) {
  const scene = await startScene(canvas, detectRetina, canvasMetrics);
  self.onmessage = async ({ data }) => {
    if (data === "destroy") postMessage(scene.destroy());
    else if (data === "refresh") postMessage(await scene.refresh());
    else if (data === "present") postMessage(await scene.present());
    else postMessage(await scene.resize(data));
  };
  postMessage(scene.result);
}

async function countScreenshotRed(png) {
  const image = new Image();
  image.src = "data:image/png;base64," + png;
  await image.decode();
  const canvas = new OffscreenCanvas(image.width, image.height);
  const ctx = canvas.getContext("2d");
  ctx.drawImage(image, 0, 0);
  const { data } = ctx.getImageData(0, 0, image.width, image.height);
  return data.filter((value, i) => i % 4 === 0 && value > 200 && data[i + 1] < 50 && data[i + 2] < 50).length;
}

const browser = await puppeteer.launch({
  executablePath: process.env.PUPPETEER_EXECUTABLE_PATH,
  pipe: true,
});
const html =
  '<body style="margin:0"><canvas width="96" height="64" style="display:block;width:96px;height:64px"></canvas>';
const server = createServer((request, response) => {
  if (request.url === "/host.js" && hostSource) {
    response.setHeader("Content-Type", "text/javascript");
    response.end(hostSource);
    return;
  }
  if (request.url === "/capability-module.js") {
    response.setHeader("Content-Type", "text/javascript");
    response.end("export const moduleProbe = true;");
    return;
  }
  if (request.url === "/capability-worker.js") {
    response.setHeader("Content-Type", "text/javascript");
    response.end(`self.onmessage = async (event) => {
      if (event.data?.type !== "capability") return;
      const moduleProbe = await import("/capability-module.js");
      const surface = new OffscreenCanvas(8, 8);
      const context = surface.getContext("2d");
      let raf = false;
      if (typeof requestAnimationFrame === "function") {
        const frame = new Promise((resolve) => requestAnimationFrame(() => resolve(true)));
        raf = await frame;
      }
      event.data.port.postMessage({
        dynamicImport: moduleProbe.moduleProbe,
        offscreenCanvas: typeof OffscreenCanvas === "function",
        context2D: context !== null,
        requestAnimationFrame: raf,
      });
    };`);
    return;
  }
  const js = request.url === "/worker.js" || request.url === "/page.js";
  response.setHeader("Content-Type", js ? "text/javascript" : "text/html");
  const sceneSource = source + "\n" + startScene.toString();
  response.end(
    js ? sceneSource + (request.url === "/worker.js" ? "\nself.onmessage = " + runWorker.toString() : "") : html,
  );
});
try {
  await new Promise((resolve, reject) => server.once("error", reject).listen(0, "127.0.0.1", resolve));
  const origin = "http://127.0.0.1:" + server.address().port;
  const capabilityPage = await browser.newPage();
  let capabilities;
  try {
    await capabilityPage.setViewport({ width: 96, height: 64, deviceScaleFactor: 1 });
    await capabilityPage.goto(origin);
    capabilities = await capabilityPage.evaluate(async () => {
      const channel = new MessageChannel();
      const worker = new Worker("/capability-worker.js", { type: "module" });
      const reply = new Promise((resolve, reject) => {
        const timer = setTimeout(() => reject(new Error("capability reply timeout")), 8000);
        channel.port1.onmessage = event => {
          clearTimeout(timer);
          resolve(event.data);
        };
      });
      worker.postMessage({ type: "capability", port: channel.port2 }, [channel.port2]);
      const workerReply = await reply;
      worker.terminate();
      channel.port1.close();
      const canvas = document.querySelector("canvas");
      return {
        worker: typeof Worker === "function",
        messageChannel: typeof MessageChannel === "function",
        offscreenCanvas: typeof OffscreenCanvas === "function",
        transferControl: typeof canvas?.transferControlToOffscreen === "function",
        workerReply,
      };
    });
  } finally {
    await capabilityPage.close();
  }
  const traces = [];
  for (const [realm, detectRetina, hostMetrics] of [
    ["page", false],
    ["worker", false],
    ["worker", undefined],
    ["page", undefined],
    ...(baseline
      ? []
      : [
          ["worker", false, true],
          ["worker", undefined, true],
        ]),
  ]) {
    const page = await browser.newPage();
    try {
      await page.setViewport({ width: 96, height: 64, deviceScaleFactor: 2 });
      await page.goto(origin);
      if (realm === "page") await page.addScriptTag({ url: origin + "/page.js" });
      const result = await page.evaluate(
        async (realm, detectRetina, hostMetrics) => {
          const element = document.querySelector("canvas");
          if (realm === "page") {
            const scene = await startScene(element, detectRetina);
            window.exchange = scene.destroy;
            return scene.result;
          }
          const worker = new Worker("/worker.js", { type: "module" });
          window.exchange = (message, transfer = []) =>
            new Promise((resolve, reject) => {
              const timer = setTimeout(() => reject(new Error("worker reply timeout")), 8000);
              worker.onerror = (event) => {
                clearTimeout(timer);
                reject(new Error(event.message));
              };
              worker.onmessage = (event) => {
                clearTimeout(timer);
                resolve(event.data);
              };
              worker.postMessage(message, transfer);
            });
          const canvasMetrics = hostMetrics
            ? { width: element.offsetWidth, height: element.offsetHeight, pixelRatio: devicePixelRatio }
            : undefined;
          const canvas = element.transferControlToOffscreen();
          return window.exchange({ canvas, detectRetina, canvasMetrics }, [canvas]);
        },
        realm,
        detectRetina,
        hostMetrics,
      );
      if (baseline && realm === "worker" && detectRetina !== false) {
        assert.deepEqual(result, { phase: "load", error: "devicePixelRatio is not defined", remaining: 0 });
      } else {
        const ratio = (realm === "page" || hostMetrics) && detectRetina !== false ? 2 : 1;
        assert.equal(result.error, undefined, result.phase);
        assert.equal(result.count, 5);
        assert.equal(result.width, 96 * ratio);
        assert.equal(result.height, 64 * ratio);
        assert.equal(result.ratio, ratio);
        assert.equal(result.ownsCanvas, true);
        assert.equal(result.startupRandomCalls, 25);
        assert.ok(result.red > 0, "red particles in the backing bitmap");
        const screenshot = await page.screenshot({ encoding: "base64" });
        const visibleRed = await page.evaluate(countScreenshotRed, screenshot);
        assert.ok(visibleRed > 0, "red particles on the page placeholder");
        Object.assign(result, {
          visibleRed,
          screenshotSha256: createHash("sha256").update(screenshot, "base64").digest("hex"),
        });
        if (realm === "worker") {
          const control = traces.find((trace) => trace.realm === "page" && trace.result.ratio === ratio);
          for (const [field, value] of Object.entries(result)) assert.deepEqual(value, control.result[field], field);
        }
        const refreshes = [];
        if (hostMetrics) {
          for (let i = 0; i < 2; i++) {
            const refreshed = await page.evaluate(() => window.exchange("refresh"));
            assert.deepEqual(refreshed, { width: 96 * ratio, height: 64 * ratio, ratio, sameSurface: true });
            refreshes.push(refreshed);
          }
          result.refreshes = refreshes;
          result.resizes = [];
          for (const width of [96, 96, 0, 120]) {
            const metrics = { width, height: 64, pixelRatio: 1.5 };
            const resized = await page.evaluate((metrics) => window.exchange(metrics), metrics);
            const effectiveScale = detectRetina === false ? 1 : metrics.pixelRatio;
            assert.deepEqual(resized, {
              width: width * effectiveScale,
              height: 64 * effectiveScale,
              ratio: effectiveScale,
              count: 5,
              playing: false,
              sameSurface: true,
            });
            result.resizes.push(resized);
          }
          assert.equal(await page.evaluate(() => window.exchange("present")), 5);
          const presented = await page.screenshot({ encoding: "base64" });
          result.visibleRedAfterResize = await page.evaluate(countScreenshotRed, presented);
          assert.ok(result.visibleRedAfterResize > 0, "red particles on the restored page placeholder");
        }
        const cleanup = await page.evaluate(() => window.exchange("destroy"));
        assert.equal(cleanup.remaining, 0);
        const started = ["containerInit", "particlesSetup", "containerStarted", "containerPlay", "containerPaused"];
        assert.deepEqual(cleanup.events, [
          "containerBuilt",
          ...started,
          ...refreshes.flatMap(() => ["containerStopped", ...started]),
          ...(hostMetrics && detectRetina !== false
            ? ["containerStopped", "containerInit", "particlesSetup", "containerStarted"]
            : []),
          ...(hostMetrics ? ["containerPlay", "containerPaused"] : []),
          "containerStopped",
          "containerDestroyed",
        ]);
        Object.assign(result, cleanup);
      }
      traces.push({ realm, detectRetina: detectRetina ?? "default", ...(hostMetrics && { hostMetrics }), result });
    } finally {
      await page.close();
    }
  }
  console.log(
    JSON.stringify(
      {
        browser: await browser.version(),
        capabilities,
        bundleSha256: createHash("sha256").update(source).digest("hex"),
        traces,
        ...(hostSource && {
          hostSha256: createHash("sha256").update(hostSource).digest("hex"),
          hostMetrics: await checkHostMetrics(browser, origin),
        }),
      },
      null,
      2,
    ),
  );
} finally {
  server.close();
  await browser.close();
}
