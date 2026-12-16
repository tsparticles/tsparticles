import puppeteer from "puppeteer";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";

const output = path.resolve(process.argv[2] ?? ".planning/handovers/evidence/e13/connect-baseline"),
  bundlePath = path.resolve(
    process.argv.find((arg) => arg.startsWith("--bundle="))?.slice(9) ??
      "bundles/all/dist/tsparticles.all.bundle.min.js",
  ),
  repetitions = Number(process.argv.find((arg) => arg.startsWith("--repetitions="))?.split("=")[1] ?? 3),
  warmupTicks = Number(process.argv.find((arg) => arg.startsWith("--warmup-ticks="))?.split("=")[1] ?? 10),
  measuredTicks = Number(process.argv.find((arg) => arg.startsWith("--measured-ticks="))?.split("=")[1] ?? 30),
  bundle = await readFile(bundlePath),
  hash = createHash("sha256").update(bundle).digest("hex");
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
    '<html><body style="margin:0"><div id="e13-connect" style="width:800px;height:600px"></div></body></html>',
  );
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.addScriptTag({ content: bundle.toString("utf8") });
  const samples = await page.evaluate(
    async ({ repetitions, warmupTicks, measuredTicks }) => {
      const engine = globalThis.tsParticles.createEngine();
      await globalThis.loadAll(engine);
      const result = [];
      for (const count of [100, 500, 1000]) {
        for (const radius of [100, 250]) {
          for (let repetition = 0; repetition < repetitions; repetition++) {
            let seed = 271828182;
            engine.setRandom(() => {
              seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
              return seed / 4294967296;
            });
            const container = await engine.load({
              id: "e13-connect",
              options: {
                autoPlay: false,
                fullScreen: false,
                detectRetina: false,
                particles: {
                  number: { value: count, density: { enable: false } },
                  size: { value: 2 },
                  move: { enable: false },
                  color: { value: "#336699" },
                },
                interactivity: {
                  events: { onHover: { enable: true, mode: "connect" } },
                  modes: { connect: { distance: 80, radius, links: { opacity: 0.4 } } },
                },
              },
            });
            if (!container || container.particles.count !== count)
              throw new Error(`particle count ${container?.particles.count} != ${count}`);
            const manager = container.interactionManager;
            if (!manager) throw new Error("interaction manager missing");
            manager.interactivityData.mouse.inside = true;
            manager.interactivityData.mouse.position = { x: 400, y: 300 };
            manager.interactivityData.status = "pointermove";
            container.canvas.render.drawParticles({ value: 1000 / 60, factor: 1 });
            const candidates = container.particles.grid.queryCircle({ x: 400, y: 300 }, radius).length;
            const samplesMs = [];
            for (let tick = 0; tick < warmupTicks + measuredTicks; tick++) {
              const before = performance.now();
              manager.externalInteract({ value: 1000 / 60, factor: 1 });
              const elapsed = performance.now() - before;
              if (tick >= warmupTicks) samplesMs.push(elapsed);
            }
            samplesMs.sort((a, b) => a - b);
            result.push({
              count,
              radius,
              repetition,
              candidates,
              medianMs: samplesMs[Math.floor((samplesMs.length - 1) * 0.5)],
              p95Ms: samplesMs[Math.floor((samplesMs.length - 1) * 0.95)],
              minMs: samplesMs[0],
              maxMs: samplesMs.at(-1),
            });
            container.destroy();
          }
        }
      }
      return result;
    },
    { repetitions, warmupTicks, measuredTicks },
  );
  await writeFile(
    path.join(output, "connect.json"),
    JSON.stringify(
      {
        purpose: "E13 O2 connect interaction profile",
        bundlePath: path.relative(process.cwd(), bundlePath),
        bundleBytes: bundle.length,
        bundleSha256: hash,
        measuredAt: new Date().toISOString(),
        revision: execFileSync("git", ["rev-parse", "HEAD"], { encoding: "utf8" }).trim(),
        browser: await browser.version(),
        environment: {
          node: process.version,
          pnpm: execFileSync("pnpm", ["--version"], { encoding: "utf8" }).trim(),
          system: execFileSync("uname", ["-srm"], { encoding: "utf8" }).trim(),
          architecture: process.arch,
        },
        viewport: { width: 800, height: 600, devicePixelRatio: 1 },
        seed: 271828182,
        warmupTicks,
        measuredTicks,
        repetitions,
        errors,
        limitations: [
          "Fixed-position headless Chrome; performance.now around externalInteract including canvas draw dispatch",
          "Candidate count is raw grid query count; Connect applies its enabled predicate separately",
        ],
        samples,
      },
      null,
      2,
    ) + "\n",
  );
  console.log(JSON.stringify({ samples: samples.length, errors }));
} finally {
  await browser.close();
}
