import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import puppeteer from "puppeteer";

const presets = [
  ["ambient", "loadAmbientPreset"],
  ["bigCircles", "loadBigCirclesPreset"],
  ["bubbles", "loadBubblesPreset"],
  ["confetti", "loadConfettiPreset"],
  ["confettiCannon", "loadConfettiCannonPreset"],
  ["confettiExplosions", "loadConfettiExplosionsPreset"],
  ["confettiFalling", "loadConfettiFallingPreset"],
  ["confettiParade", "loadConfettiParadePreset"],
  ["fire", "loadFirePreset"],
  ["firefly", "loadFireflyPreset"],
  ["fireworks", "loadFireworksPreset"],
  ["fountain", "loadFountainPreset"],
  ["hyperspace", "loadHyperspacePreset"],
  ["links", "loadLinksPreset"],
  ["matrix", "loadMatrixPreset"],
  ["meteors", "loadMeteorsPreset"],
  ["snow", "loadSnowPreset"],
  ["party", "loadPartyPreset"],
  ["seaAnemone", "loadSeaAnemonePreset"],
  ["squares", "loadSquaresPreset"],
  ["stars", "loadStarsPreset"],
  ["triangles", "loadTrianglesPreset"],
];
const browser = await puppeteer.launch({
  executablePath: process.env.PUPPETEER_EXECUTABLE_PATH,
  pipe: true,
});
const html = '<body style="margin:0"><canvas width="96" height="64" style="display:block;width:96px;height:64px"></canvas></body>';
const server = createServer(async (request, response) => {
  let file;
  const presetMatch = /^\/preset\/([^/]+)\.js$/.exec(request.url ?? "");
  if (presetMatch) {
    const preset = presetMatch[1];
    file = `presets/${preset}/dist/tsparticles.preset.${preset}.bundle.min.js`;
  } else if (request.url === "/all.js") {
    file = "bundles/all/dist/tsparticles.all.bundle.min.js";
  }
  if (file) {
    response.setHeader("Content-Type", "text/javascript");
    response.end(await readFile(file, "utf8"));
  } else {
    response.setHeader("Content-Type", "text/html");
    response.end(html);
  }
});

try {
  await new Promise((resolve, reject) => server.once("error", reject).listen(0, "127.0.0.1", resolve));
  const origin = `http://127.0.0.1:${server.address().port}`;
  const traces = [];

  for (const [preset, loaderName] of presets) {
    const page = await browser.newPage();
    await page.setViewport({ width: 96, height: 64, deviceScaleFactor: 2 });
    await page.goto(origin);
    const result = await page.evaluate(
      async (preset, loaderName, origin) => {
        const canvas = document.querySelector("canvas");
        const surface = canvas.transferControlToOffscreen();
        const workerSource = `
importScripts(${JSON.stringify(`${origin}/all.js`)});
importScripts(${JSON.stringify(`${origin}/preset/${preset}.js`)});
let engine, container;
self.onmessage = async event => {
  if (event.data.type !== "load") return;
  try {
    engine = tsParticles.createEngine();
    await loadAll(engine);
    await ${loaderName}(engine);
    container = await engine.load({
      id: "preset-${preset}",
      element: event.data.canvas,
      canvasMetrics: { width: 96, height: 64, pixelRatio: 2 },
      options: {
        fullScreen: { enable: false },
        detectRetina: false,
        preset: ${JSON.stringify(preset)},
        particles: { number: { value: 5, density: { enable: false } } },
      },
    });
    const registered = engine.pluginManager.getPreset(${JSON.stringify(preset)}) !== undefined;
    const unknown = engine.pluginManager.getPreset("worker-unknown-preset");
    for (let i = 0; i < 3; i++) await new Promise(requestAnimationFrame);
    container.pause();
    const particleCount = container.particles.count;
    const bitmap = container.canvas.renderCanvas.getContext("2d").getImageData(
      0,
      0,
      container.canvas.renderCanvas.width,
      container.canvas.renderCanvas.height,
    );
    container.destroy();
    self.postMessage({
      count: particleCount,
      registered,
      unknownRegistered: unknown !== undefined,
      width: container.canvas.renderCanvas.width,
      height: container.canvas.renderCanvas.height,
      remaining: engine.items.length,
      bitmapBytes: bitmap.data.byteLength,
    });
  } catch (error) {
    self.postMessage({
      error: error instanceof Error ? error.message : String(error),
      remaining: engine?.items.length ?? -1,
    });
  }
};`;
        const worker = new Worker(URL.createObjectURL(new Blob([workerSource], { type: "text/javascript" })), {
          type: "classic",
        });
        const reply = new Promise((resolve, reject) => {
          const timer = setTimeout(() => reject(new Error("preset worker reply timeout")), 8000);
          worker.onmessage = event => {
            clearTimeout(timer);
            resolve(event.data);
          };
          worker.onerror = event => {
            clearTimeout(timer);
            reject(new Error(event.message));
          };
        });
        worker.postMessage({ type: "load", canvas: surface }, [surface]);
        const result = await reply;
        worker.terminate();
        return result;
      },
      preset,
      loaderName,
      origin,
    );

    assert.equal(result.error, undefined, `${preset} preset worker`);
    assert.equal(result.registered, true);
    assert.equal(result.unknownRegistered, false);
    assert.equal(result.remaining, 0);
    assert.equal(result.width, 96);
    assert.equal(result.height, 64);
    assert.ok(result.count > 0);
    traces.push({ preset, result });
    await page.close();
  }

  const combinations = [
    [
      "infection-interactivity",
      {
        infection: { enable: true, infections: 3, cure: false },
        interactivity: {
          events: { onClick: { enable: true, mode: "push" } },
          modes: { push: { quantity: 4 } },
        },
        particles: { number: { value: 5, density: { enable: false } } },
      },
    ],
    [
      "motion-confetti",
      {
        preset: "confetti",
        motion: { disable: true },
        particles: { number: { value: 5, density: { enable: false } } },
      },
    ],
    [
      "polygon-click",
      {
        polygon: { enable: true, type: "inside", draw: { enable: false } },
        interactivity: {
          events: { onClick: { enable: true, mode: "push" } },
          modes: { push: { quantity: 4 } },
        },
        particles: {
          number: { value: 5, density: { enable: false } },
          shape: { type: "polygon" },
        },
      },
    ],
  ];

  for (const [name, combinationOptions] of combinations) {
    const page = await browser.newPage();
    await page.setViewport({ width: 96, height: 64, deviceScaleFactor: 2 });
    await page.goto(origin);
    const result = await page.evaluate(
      async (name, combinationOptions, origin) => {
        const canvas = document.querySelector("canvas");
        const surface = canvas.transferControlToOffscreen();
        const workerSource = `
importScripts(${JSON.stringify(`${origin}/all.js`)});
importScripts(${JSON.stringify(`${origin}/preset/confetti.js`)});
let engine, container;
self.onmessage = async event => {
  if (event.data.type !== "load") return;
  try {
    engine = tsParticles.createEngine();
    await loadAll(engine);
    await loadConfettiPreset(engine);
    container = await engine.load({
      id: "combination-${name}",
      element: event.data.canvas,
      canvasMetrics: { width: 96, height: 64, pixelRatio: 2 },
      options: ${JSON.stringify({
        fullScreen: { enable: false },
        detectRetina: false,
        ...combinationOptions,
      })},
    });
    for (let i = 0; i < 3; i++) await new Promise(requestAnimationFrame);
    container.pause();
    const particleCount = container.particles.count;
    const bitmap = container.canvas.renderCanvas.getContext("2d").getImageData(
      0,
      0,
      container.canvas.renderCanvas.width,
      container.canvas.renderCanvas.height,
    );
    container.destroy();
    self.postMessage({
      count: particleCount,
      width: container.canvas.renderCanvas.width,
      height: container.canvas.renderCanvas.height,
      remaining: engine.items.length,
      bitmapBytes: bitmap.data.byteLength,
    });
  } catch (error) {
    self.postMessage({
      error: error instanceof Error ? error.message : String(error),
      remaining: engine?.items.length ?? -1,
    });
  }
};`;
        const worker = new Worker(URL.createObjectURL(new Blob([workerSource], { type: "text/javascript" })), {
          type: "classic",
        });
        const reply = new Promise((resolve, reject) => {
          const timer = setTimeout(() => reject(new Error("combination worker reply timeout")), 8000);
          worker.onmessage = event => {
            clearTimeout(timer);
            resolve(event.data);
          };
          worker.onerror = event => {
            clearTimeout(timer);
            reject(new Error(event.message));
          };
        });
        worker.postMessage({ type: "load", canvas: surface }, [surface]);
        const result = await reply;
        worker.terminate();
        return result;
      },
      name,
      combinationOptions,
      origin,
    );

    assert.equal(result.error, undefined, `${name} combination worker`);
    assert.equal(result.remaining, 0);
    assert.equal(result.width, 96);
    assert.equal(result.height, 64);
    assert.ok(result.count > 0);
    traces.push({ combination: name, result });
    await page.close();
  }

  console.log(
    JSON.stringify(
      {
        browser: await browser.version(),
        revision: execFileSync("git", ["rev-parse", "HEAD"], { encoding: "utf8" }).trim(),
        traces,
      },
      null,
      2,
    ),
  );
} finally {
  server.close();
  await browser.close();
}
