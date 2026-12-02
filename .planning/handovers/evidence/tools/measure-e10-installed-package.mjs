import assert from "node:assert/strict";
import { mkdir, mkdtemp, readFile, writeFile, readdir, realpath } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { createRequire } from "node:module";
import { createHash } from "node:crypto";
import { gzipSync, brotliCompressSync, constants } from "node:zlib";
const root = process.cwd(),
  output = path.resolve(process.argv[2] ?? ".planning/handovers/evidence/e10");
await mkdir(output, { recursive: true });
const temporary = await realpath(await mkdtemp(path.join(tmpdir(), "v5-installed-")));
const packages = ["core", "engine"];
const archives = [];
for (const name of packages) {
  const dist = path.join(root, "foundation", name, "dist");
  const [packed] = Object.values(
    JSON.parse(
      execFileSync(
        "npm",
        [
          "pack",
          "--cache",
          path.join(temporary, "cache"),
          "--ignore-scripts",
          "--pack-destination",
          temporary,
          "--json",
        ],
        {
          cwd: dist,
          encoding: "utf8",
        },
      ),
    ),
  );
  assert.equal(packed.name, "@tsparticles/" + name);
  const manifest = JSON.parse(await readFile(path.join(dist, "package.json"), "utf8"));
  for (const field of ["jsdelivr", "unpkg"]) {
    assert(
      packed.files.some((file) => file.path === manifest[field]),
      `${packed.name} missing ${field} entry`,
    );
  }
  archives.push({ name, filename: packed.filename, integrity: packed.integrity });
}
await writeFile(
  path.join(temporary, "package.json"),
  JSON.stringify({ name: "v5-installed-factory", private: true, type: "module" }),
);
const install = execFileSync(
  "npm",
  [
    "install",
    "--offline",
    "--ignore-scripts",
    "--no-audit",
    "--no-fund",
    "--cache",
    path.join(temporary, "cache"),
    ...archives.map(({ filename }) => path.join(temporary, filename)),
  ],
  { cwd: temporary, encoding: "utf8" },
);
// Exercise each declared install hook explicitly on the isolated local packages.
for (const name of packages) {
  execFileSync("npm", ["--offline", "--cache", path.join(temporary, "cache"), "run", "install", "--if-present"], {
    cwd: path.join(temporary, "node_modules/@tsparticles", name),
  });
}
const probe = path.join(temporary, "probe.mjs");
await writeFile(
  probe,
  `import {createRequire} from 'node:module';
const require=createRequire(import.meta.url),specifier='@tsparticles/engine'+process.argv[3];
for (const name of ['window','document','tsParticles']) Object.defineProperty(globalThis,name,{configurable:true,get(){throw new Error('Unexpected ambient access: '+name)}});
const before=new Set(Object.keys(globalThis));
const mode=process.argv[2],resolved=mode==='require'?require.resolve(specifier):import.meta.resolve(specifier);
const engine=mode==='require'?require(specifier):await import(specifier);
if ('tsParticles' in engine || 'Engine' in engine) throw new Error('Unexpected singleton or runtime class export');
if ('colorMix' in engine || typeof engine.colorMixOklch !== 'function') throw new Error('Unexpected color mixer exports');
const first=engine.createEngine(),second=engine.createEngine();
if(first===second || first.pluginManager===second.pluginManager || first.items===second.items) throw new Error('Shared engine state');
if (!/^[0-9]+[.][0-9]+[.][0-9]+/.test(first.version)) throw new Error('Engine version was not resolved at build time');
await first.init();
console.log(JSON.stringify({mode,subpath:process.argv[3],resolved,singleton:!!engine.tsParticles,factory:typeof engine.createEngine,globals:Object.keys(globalThis).filter(x=>!before.has(x)),loaded:Object.keys(require.cache).filter(x=>x.endsWith('.js'))}));`,
);
const conditions = [];
for (const mode of ["import", "require", "browser"])
  for (const subpath of ["", "/lazy"]) {
    const row = JSON.parse(
      execFileSync(process.execPath, [...(mode === "browser" ? ["--conditions=browser"] : []), probe, mode, subpath], {
        encoding: "utf8",
      }),
    );
    assert(!row.singleton && row.factory === "function");
    assert.deepEqual(row.globals, []);
    assert(row.resolved.includes(temporary));
    conditions.push(row);
  }
const req = createRequire(path.join(root, "cli/utils/rollup-plugin/package.json"));
const terser = createRequire(req.resolve("@rollup/plugin-terser"))("terser");
const size = (data) => ({
  bytes: Buffer.byteLength(data),
  gzip: gzipSync(data, { level: 9 }).length,
  brotli: brotliCompressSync(data, { params: { [constants.BROTLI_PARAM_QUALITY]: 11 } }).length,
});
const engineRoot = await realpath(path.join(temporary, "node_modules/@tsparticles/engine"));
const modules = [];
for (const name of packages) {
  const cjs = path.join(temporary, "node_modules/@tsparticles", name, "cjs");
  const files = await readdir(cjs, { recursive: true });
  for (const file of files.filter((x) => x.endsWith(".js")).sort()) {
    const filename = path.join(cjs, file);
    const source = await readFile(filename, "utf8");
    const min = await terser.minify(source);
    assert(min.code);
    modules.push({ file: path.relative(engineRoot, filename), raw: size(source), min: size(min.code) });
  }
}
const total = (rows) =>
  rows.reduce(
    (sum, m) => {
      for (const k of ["bytes", "gzip", "brotli"]) {
        sum.raw[k] += m.raw[k];
        sum.min[k] += m.min[k];
      }
      return sum;
    },
    { raw: { bytes: 0, gzip: 0, brotli: 0 }, min: { bytes: 0, gzip: 0, brotli: 0 } },
  );
const acquisitions = conditions
  .filter((x) => x.mode === "require")
  .map((x) => {
    const loaded = x.loaded.map((f) => path.relative(engineRoot, f));
    const selected = modules.filter((m) => loaded.includes(m.file));
    assert.equal(loaded.length, selected.length);
    return { subpath: x.subpath, modules: loaded, ...total(selected) };
  });
for (const row of conditions) {
  row.resolved = row.resolved.replaceAll(temporary, "<temporary>");
  row.loaded = row.loaded.map((x) => path.relative(engineRoot, x));
}
await writeFile(
  path.join(output, "installed-package.json"),
  JSON.stringify(
    {
      revision: execFileSync("git", ["rev-parse", "HEAD"], { encoding: "utf8" }).trim(),
      archives,
      sha256: createHash("sha256")
        .update(await readFile(path.join(temporary, archives.find(({ name }) => name === "engine").filename)))
        .digest("hex"),
      install,
      conditions,
      cjs: {
        kind: "Per-file minification; unbundled CJS require/init and complete shipped CJS graph, not a browser tree-shaken consumer",
        compression: { gzip: 9, brotli: 11 },
        acquisitions,
        full: { modules: modules.length, ...total(modules) },
        modules,
      },
    },
    null,
    2,
  ) + "\n",
);
console.log(
  JSON.stringify({
    conditions: conditions.length,
    cjsAcquisitions: acquisitions.map((x) => ({ subpath: x.subpath, count: x.modules.length, raw: x.raw, min: x.min })),
    full: total(modules),
  }),
);
