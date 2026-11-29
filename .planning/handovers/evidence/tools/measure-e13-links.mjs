import puppeteer from "puppeteer";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";

const output = path.resolve(process.argv[2] ?? ".planning/handovers/evidence/e13"),
  bundlePath = path.resolve(
    process.argv.find((arg) => arg.startsWith("--bundle="))?.slice("--bundle=".length) ??
      "bundles/all/dist/tsparticles.all.bundle.min.js",
  ),
  repetitions = Number(
    process.argv.find((arg) => arg.startsWith("--repetitions="))?.slice("--repetitions=".length) ?? 9,
  ),
  warmupTicks = Number(
    process.argv.find((arg) => arg.startsWith("--warmup-ticks="))?.slice("--warmup-ticks=".length) ?? 30,
  ),
  measuredTicks = Number(
    process.argv.find((arg) => arg.startsWith("--measured-ticks="))?.slice("--measured-ticks=".length) ?? 60,
  ),
  selectedCase = process.argv.find((arg) => arg.startsWith("--case="))?.slice("--case=".length),
  profileCpu = process.argv.includes("--profile-cpu"),
  profileHeap = process.argv.includes("--profile-heap"),
  bundleBytes = await readFile(bundlePath),
  bundleSha256 = createHash("sha256").update(bundleBytes).digest("hex");

if (!Number.isInteger(repetitions) || repetitions < 1) throw new Error("--repetitions must be a positive integer");
await mkdir(output, { recursive: true });
const browser = await puppeteer.launch({
  executablePath: "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  headless: true,
  pipe: true,
  protocolTimeout: 600_000,
});

try {
  const page = await browser.newPage();
  await page.setViewport({ width: 800, height: 600, deviceScaleFactor: 1 });
  await page.setContent(
    '<html><body style="margin:0"><div id="e13-links" style="width:800px;height:600px"></div></body></html>',
  );
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.addScriptTag({ content: bundleBytes.toString("utf8") });
  const cdp = await page.createCDPSession();
  if (profileCpu) {
    await cdp.send("Profiler.enable");
    await cdp.send("Profiler.setSamplingInterval", { interval: 1000 });
    await cdp.send("Profiler.start");
  }
  if (profileHeap) {
    await cdp.send("HeapProfiler.enable");
    await cdp.send("HeapProfiler.startSampling", { samplingInterval: 16384 });
  }
  const results = await page.evaluate(
    async ({ repetitions, warmupTicks, measuredTicks, selectedCase }) => {
      const engine = globalThis.tsParticles.createEngine();
      await globalThis.loadAll(engine);
      const samples = [],
        summarize = (values) => {
          const sorted = [...values].sort((a, b) => a - b);
          return {
            samples: sorted.length,
            median: sorted[Math.floor((sorted.length - 1) * 0.5)],
            p95: sorted[Math.floor((sorted.length - 1) * 0.95)],
            min: sorted[0],
            max: sorted.at(-1),
          };
        };

      for (const count of [100, 500, 1000]) {
        if (selectedCase && Number(selectedCase.split(":")[0]) !== count) continue;
        for (const triangles of [false, true]) {
          if (selectedCase && (selectedCase.split(":")[1] === "true") !== triangles) continue;
          for (let repetition = 0; repetition < repetitions; repetition++) {
            let seed = 123456789,
              randomCalls = 0;
            const rng = () => {
              randomCalls++;
              seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
              return seed / 4294967296;
            };
            engine.setRandom(rng);
            const options = {
              autoPlay: false,
              fullScreen: false,
              detectRetina: false,
              particles: {
                number: { value: count, density: { enable: false } },
                shape: { type: "circle" },
                size: { value: 3 },
                move: { enable: false },
                links: {
                  enable: true,
                  distance: 80,
                  frequency: 1,
                  triangles: { enable: triangles, frequency: 1, opacity: 0.3 },
                },
              },
            };
            const started = performance.now(),
              container = await engine.load({ id: "e13-links", options });
            if (!container) throw new Error("No E13 container");
            const initializationMs = performance.now() - started;
            if (container.particles.count !== count)
              throw new Error(`Count mismatch: ${container.particles.count} != ${count}`);
            const delta = { value: 1000 / 60, factor: 1 },
              update = [],
              draw = [];
            const originalUpdate = container.particles.update.bind(container.particles);
            let lastUpdate = 0;
            container.particles.update = (value) => {
              const before = performance.now();
              originalUpdate(value);
              lastUpdate = performance.now() - before;
            };
            for (let tick = 0; tick < warmupTicks + measuredTicks; tick++) {
              const before = performance.now();
              container.canvas.render.drawParticles(delta);
              const elapsed = performance.now() - before;
              if (tick >= warmupTicks) {
                update.push(lastUpdate);
                draw.push(elapsed - lastUpdate);
              }
            }
            const edgeKeys = new Set();
            for (let index = 0; index < count; index++) {
              const particle = container.particles.get(index);
              for (const link of particle?.links ?? []) {
                const a = Math.min(particle.id, link.destination.id),
                  b = Math.max(particle.id, link.destination.id);
                edgeKeys.add(`${a}_${b}`);
              }
            }
            const edgeCount = edgeKeys.size,
              beforeChurn = performance.now();
            container.particles.removeQuantity(Math.floor(count / 5));
            container.particles.push(Math.floor(count / 5));
            const churnMs = performance.now() - beforeChurn,
              teardownStarted = performance.now();
            container.destroy();
            samples.push({
              count,
              triangles,
              repetition,
              initializationMs,
              updateMs: summarize(update),
              drawMs: summarize(draw),
              edgeCount,
              churnMs,
              teardownMs: performance.now() - teardownStarted,
              randomCalls,
              remainingContainers: engine.items.length,
            });
          }
        }
      }

      return { samples };
    },
    { repetitions, warmupTicks, measuredTicks, selectedCase },
  );
  const cpuProfile = profileCpu ? (await cdp.send("Profiler.stop")).profile : undefined;
  if (cpuProfile)
    await writeFile(path.join(output, "links-cpu-profile.json"), JSON.stringify(cpuProfile, null, 2) + "\n");
  const heapProfile = profileHeap ? (await cdp.send("HeapProfiler.stopSampling")).profile : undefined;
  if (heapProfile)
    await writeFile(path.join(output, "links-heap-profile.json"), JSON.stringify(heapProfile, null, 2) + "\n");
  await writeFile(
    path.join(output, "links-baseline.json"),
    JSON.stringify(
      {
        purpose: "E13 O1 baseline profile; measurements precede runtime modifications",
        workingTree: true,
        bundle: { bundlePath: path.relative(process.cwd(), bundlePath), bundleSha256 },
        measuredAt: new Date().toISOString(),
        revision: execFileSync("git", ["rev-parse", "HEAD"], { encoding: "utf8" }).trim(),
        browser: await browser.version(),
        environment: {
          node: process.version,
          pnpm: execFileSync("pnpm", ["--version"], { encoding: "utf8" }).trim(),
          system: execFileSync("uname", ["-srm"], { encoding: "utf8" }).trim(),
          architecture: process.arch,
          bundler: "Rollup",
          minifier: "Terser",
        },
        viewport: { width: 800, height: 600, devicePixelRatio: 1 },
        seed: 123456789,
        warmupTicks,
        measuredTicks,
        repetitions,
        selectedCase,
        cpuProfilePath: cpuProfile ? "links-cpu-profile.json" : undefined,
        heapProfilePath: heapProfile ? "links-heap-profile.json" : undefined,
        previousAttempt:
          "9 repetitions with 30 warm-up and 60 measured ticks exceeded Puppeteer's default 180 s protocol timeout before results were returned; rerun uses a 600 s protocol timeout and reduced sampling.",
        errors,
        limitations: [
          "Fixed-position headless Chrome profile; no GPU completion, heap allocation profile, or visual diff",
          "Triangle draw cost is combined in drawMs; edgeCount is counted from the live link graph after warm-up",
          "Churn measures remove/push latency only; long-duration emitter ID reuse and retained maps need a separate pass",
        ],
        ...results,
      },
      null,
      2,
    ) + "\n",
  );
  console.log(JSON.stringify({ samples: results.samples.length, errors }));
} finally {
  await browser.close();
}
