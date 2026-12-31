import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";

const consumer = mkdtempSync(join(tmpdir(), "tsparticles-host-"));
try {
  for (const name of ["core", "engine", "worker", "basic", "slim", "full", "all", "confetti", "fireworks", "particles", "ribbons"]) {
    const packageDirectory =
      name === "core" || name === "engine" || name === "worker"
        ? join("foundation", name)
        : join("bundles", name);
    const packageName =
      name === "full" ? "tsparticles" : `@tsparticles/${name}`;
    const packed = JSON.parse(
      execFileSync(
        "npm",
        ["pack", "--ignore-scripts", "--json", "--pack-destination", consumer, "--cache", join(consumer, "cache")],
        {
          cwd: resolve(packageDirectory, "dist"),
          encoding: "utf8",
        },
      ),
    );
    const [archive] = Object.values(packed);
    const destination = join(
      consumer,
      "node_modules",
      ...packageName.split("/"),
    );
    mkdirSync(destination, { recursive: true });
    execFileSync("tar", ["-xzf", join(consumer, archive.filename), "--strip-components=1", "-C", destination]);
  }
  for (const [mode, load] of [
    ["module", 'const { observeCanvasMetrics } = await import("@tsparticles/worker/host");'],
    ["commonjs", 'const { observeCanvasMetrics } = require("@tsparticles/worker/host");'],
  ]) {
    execFileSync(
      process.execPath,
      [
        "--input-type=" + mode,
        "-e",
        load + ' if (typeof observeCanvasMetrics !== "function") throw Error("missing host export");',
      ],
      { cwd: consumer, stdio: "inherit" },
    );
  }
  execFileSync(
    process.execPath,
    [
      "--input-type=module",
      "-e",
      'const { installWorkerRuntime } = await import("@tsparticles/worker/worker"); if (typeof installWorkerRuntime !== "function") throw Error("missing worker export");',
    ],
    { cwd: consumer, stdio: "inherit" },
  );
  const fixture = join(consumer, "consumer.mts");
  writeFileSync(
    fixture,
    `import { observeCanvasMetrics } from "@tsparticles/worker/host";
import type { ICanvasMetrics } from "@tsparticles/engine";
import type { WorkerHostClient, WorkerRuntimeProfile } from "@tsparticles/worker/worker";
declare const canvas: HTMLCanvasElement;
declare function send(metrics: ICanvasMetrics): void;
const sub = observeCanvasMetrics(canvas, { enable: true, delay: 0.1 }, send);
send(sub.initialMetrics);
sub.disconnect();
declare const host: WorkerHostClient;
declare const profile: WorkerRuntimeProfile;
void host;
void profile;
`,
  );
  execFileSync(
    "pnpm",
    ["exec", "tsc", "--ignoreConfig", "--noEmit", "--strict", "--skipLibCheck", "--module", "NodeNext", fixture],
    { stdio: "inherit" },
  );
  const workerFixture = join(consumer, "worker-consumer.mts");
  writeFileSync(
    workerFixture,
    `import type { WorkerHostClient, WorkerRuntimeProfile } from "@tsparticles/worker/worker";
declare const host: WorkerHostClient;
declare const profile: WorkerRuntimeProfile;
void host;
void profile;
`,
  );
  execFileSync(
    "pnpm",
    ["exec", "tsc", "--ignoreConfig", "--noEmit", "--strict", "--skipLibCheck", "--lib", "ES2022,WebWorker", "--module", "NodeNext", workerFixture],
    { stdio: "inherit" },
  );
  const basicPackage = JSON.parse(readFileSync(resolve("bundles/basic/package.dist.json"), "utf8"));
  if (!basicPackage.exports["./worker-profile"] || !basicPackage.exports["./worker"]) {
    throw Error("Basic worker export maps are incomplete");
  }
  for (const name of ["slim", "full", "all", "confetti", "fireworks", "particles", "ribbons"]) {
    const bundlePackage = JSON.parse(readFileSync(resolve("bundles", name, "package.dist.json"), "utf8"));
    if (!bundlePackage.exports["./worker-profile"] || !bundlePackage.exports["./worker"]) {
      throw Error(`${name} worker export maps are incomplete`);
    }
  }
  console.log("Packed worker host/runtime passed ESM, CommonJS, SSR import and TypeScript consumer checks.");
} finally {
  rmSync(consumer, { recursive: true, force: true });
}
