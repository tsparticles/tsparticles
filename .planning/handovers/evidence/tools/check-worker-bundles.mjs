import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFile, stat } from "node:fs/promises";
import { createServer } from "node:http";
import puppeteer from "puppeteer";

const bundles = [
  ["basic", "tsparticles.basic.bundle.min.js", "loadBasic"],
  ["slim", "tsparticles.slim.bundle.min.js", "loadSlim"],
  ["full", "tsparticles.bundle.min.js", "loadFull"],
  ["all", "tsparticles.all.bundle.min.js", "loadAll"],
];
const browser = await puppeteer.launch({
  executablePath: process.env.PUPPETEER_EXECUTABLE_PATH,
  pipe: true,
});
const html = '<body style="margin:0"><canvas width="96" height="64" style="display:block;width:96px;height:64px"></canvas></body>';
const traces = [];

const server = createServer(async (request, response) => {
  const workerMatch = /^\/worker\/([^/]+)\.js$/.exec(request.url ?? "");
  if (workerMatch) {
    const bundle = bundles.find(([name]) => name === workerMatch[1]);
    if (!bundle) {
      response.writeHead(404);
      response.end();
      return;
    }
    response.setHeader("Content-Type", "text/javascript");
    response.end(`importScripts(${JSON.stringify(`http://127.0.0.1:${server.address().port}/bundle/${bundle[0]}.js`)});
let engine, container, messages = 0;
self.onmessage = async event => {
  messages++;
  if (event.data.type !== "load") return;
  try {
    engine = tsParticles.createEngine();
    await ${bundle[2]}(engine);
    let seed = 123456789;
    engine.setRandom(() => { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed / 4294967296; });
    container = await engine.load({
      id: "worker-${bundle[0]}",
      element: event.data.canvas,
      canvasMetrics: { width: 96, height: 64, pixelRatio: 2 },
      options: {
        fullScreen: { enable: false },
        detectRetina: false,
        particles: {
          number: { value: 5, density: { enable: false } },
          move: { enable: false },
          shape: { type: "circle" },
          size: { value: 5 },
          paint: { fill: { color: "#ff0000" } },
        },
      },
    });
    for (let i = 0; i < 3; i++) await new Promise(requestAnimationFrame);
    container.pause();
    const surface = container.canvas.renderCanvas;
    const image = surface.getContext("2d").getImageData(0, 0, surface.width, surface.height);
    let red = 0;
    for (let i = 0; i < image.data.length; i += 4) {
      if (image.data[i] > 200 && image.data[i + 1] < 50 && image.data[i + 2] < 50) red++;
    }
    const digest = await crypto.subtle.digest("SHA-256", image.data);
    const sha = Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2, "0")).join("");
    container.destroy();
    self.postMessage({ count: 5, red, sha, width: surface.width, height: surface.height, remaining: engine.items.length, messages, ownsCanvas: true });
  } catch (error) {
    self.postMessage({ error: error instanceof Error ? error.message : String(error), remaining: engine?.items.length ?? -1, messages });
  }
};`);
    return;
  }
  const match = /^\/bundle\/([^/]+)\.js$/.exec(request.url ?? "");
  if (match) {
    const bundle = bundles.find(([name]) => name === match[1]);
    if (!bundle) {
      response.writeHead(404);
      response.end();
      return;
    }
    response.setHeader("Content-Type", "text/javascript");
    response.end(await readFile(`bundles/${bundle[0]}/dist/${bundle[1]}`, "utf8"));
    return;
  }
  response.setHeader("Content-Type", "text/html");
  response.end(html);
});

try {
  await new Promise((resolve, reject) => server.once("error", reject).listen(0, "127.0.0.1", resolve));
  const origin = `http://127.0.0.1:${server.address().port}`;

  for (const [name, _filename, loaderName] of bundles) {
    const page = await browser.newPage();
    await page.setViewport({ width: 96, height: 64, deviceScaleFactor: 2 });
    await page.goto(origin);
    const result = await page.evaluate(
      async (name, loaderName, origin) => {
        const canvas = document.querySelector("canvas");
        const surface = canvas.transferControlToOffscreen();
        const worker = new Worker(`${origin}/worker/${name}.js`, { type: "classic" });
        const reply = new Promise((resolve, reject) => {
          const timer = setTimeout(() => reject(new Error("worker reply timeout")), 8000);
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
      loaderName,
      origin,
    );
    assert.equal(result.error, undefined, `${name} worker`);
    assert.equal(result.count, 5);
    assert.equal(result.remaining, 0);
    assert.equal(result.ownsCanvas, true);
    assert.equal(result.width, 96);
    assert.equal(result.height, 64);
    assert.ok(result.red > 0);
    const filename = bundles.find(([bundleName]) => bundleName === name)[1];
    const bundleSource = await readFile(`bundles/${name}/dist/${filename}`, "utf8");
    const bundleStat = await stat(`bundles/${name}/dist/${filename}`);
    traces.push({
      name,
      bundleSha256: createHash("sha256").update(bundleSource).digest("hex"),
      rawBytes: bundleStat.size,
      result,
    });
    await page.close();
  }

  console.log(
    JSON.stringify(
      {
        browser: await browser.version(),
        revision: (await import("node:child_process")).execFileSync("git", ["rev-parse", "HEAD"], { encoding: "utf8" }).trim(),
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
