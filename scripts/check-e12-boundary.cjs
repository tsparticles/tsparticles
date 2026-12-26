const fs = require("node:fs");
const path = require("node:path");

const repositoryRoot = path.resolve(__dirname, "..");
// The engine test suite intentionally imports and exercises the engine itself.
const intentionalEnginePackages = new Set(["utils/tests"]);
const packageRoots = ["palettes", "plugins", "shapes", "paths", "effects", "interactions", "updaters", "utils"];
const composerRoots = ["bundles", "wrappers", "demo", "presets", "templates", "websites"];
const composerPackages = new Set(["utils/tests", "cli/commands/create-utils/files/empty-project"]);
const engineIntegrationPackages = new Set(["foundation/worker"]);
const explicitPackages = [
  "foundation/core",
  "foundation/engine",
  "effects/filter",
  "effects/particles",
  "effects/trail",
  "plugins/emittersShapes/circle",
  "plugins/emittersShapes/canvas",
  "plugins/emittersShapes/polygon",
  "plugins/emittersShapes/path",
  "plugins/emittersShapes/square",
  "plugins/exports/image",
  "plugins/exports/json",
  "plugins/exports/video",
  "plugins/colors/hex",
  "plugins/colors/hsl",
  "plugins/colors/hsv",
  "plugins/colors/hwb",
  "plugins/colors/lab",
  "plugins/colors/lch",
  "plugins/colors/named",
  "plugins/colors/oklab",
  "plugins/colors/oklch",
  "plugins/colors/rgb",
  "plugins/responsive",
  "plugins/poisson",
  "plugins/motion",
  "plugins/manualParticles",
  "plugins/canvasMask",
  "plugins/blend",
  "plugins/sounds",
  "plugins/themes",
  "plugins/trail",
  "plugins/backgroundMask",
  "plugins/zoom",
  "plugins/interactivity",
  "plugins/infection",
  "plugins/move",
  "plugins/polygonMask",
  "plugins/absorbers",
  "plugins/emitters",
  "updaters/wobble",
  "updaters/opacity",
  "updaters/size",
  "updaters/rotate",
  "updaters/life",
  "updaters/tilt",
  "updaters/orbit",
  "updaters/roll",
  "updaters/twinkle",
  "updaters/outModes",
  "updaters/gradient",
  "updaters/destroy",
  "updaters/paint",
  "effects/bubble",
  "effects/shadow",
  "interactions/external/cannon",
  "interactions/external/connect",
  "interactions/external/grab",
  "interactions/external/trail",
  "interactions/light",
  "interactions/particles/links",
  "interactions/particles/collisions",
  "interactions/external/pause",
  "interactions/external/pop",
  "interactions/external/remove",
  "interactions/external/push",
  "interactions/external/parallax",
  "interactions/external/drag",
  "interactions/external/slow",
  "interactions/external/particle",
  "interactions/external/attract",
  "interactions/external/bounce",
  "interactions/external/destroy",
  "interactions/external/repulse",
  "interactions/external/bubble",
  "interactions/particles/attract",
  "interactions/particles/repulse",
  "utils/animationUtils",
  "utils/canvasUtils",
  "utils/fractalNoise",
  "utils/noiseField",
  "utils/pathUtils",
  "utils/perlinNoise",
  "utils/simplexNoise",
];
const sourceRoots = ["cli/commands/create/files/create-plugin/src", "cli/commands/create/files/create-shape/src"];
const sourceExtensions = new Set([".cjs", ".js", ".mjs", ".ts"]);
const violations = [];
const lockfilePath = path.join(repositoryRoot, "pnpm-lock.yaml");
const lockfileLines = fs.existsSync(lockfilePath) ? fs.readFileSync(lockfilePath, "utf8").split(/\r?\n/) : [];

function readJson(filePath) {
  try {
    return JSON.parse(fs.readFileSync(filePath, "utf8"));
  } catch (error) {
    violations.push(`${path.relative(repositoryRoot, filePath)}: invalid JSON (${error.message})`);

    return undefined;
  }
}

function scanSource(directory) {
  if (!fs.existsSync(directory)) {
    return false;
  }

  let usesCore = false;

  for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
    const filePath = path.join(directory, entry.name);

    if (entry.isDirectory()) {
      if (entry.name !== "dist" && entry.name !== "node_modules") {
        usesCore = scanSource(filePath) || usesCore;
      }

      continue;
    }

    if (
      sourceExtensions.has(path.extname(entry.name)) &&
      fs.readFileSync(filePath, "utf8").includes("@tsparticles/engine")
    ) {
      violations.push(`${path.relative(repositoryRoot, filePath)}: imports @tsparticles/engine`);
    }

    if (sourceExtensions.has(path.extname(entry.name)) && fs.readFileSync(filePath, "utf8").includes("@tsparticles/core")) {
      usesCore = true;
    }
  }

  return usesCore;
}

function checkPackage(packageDirectory) {
  const packagePath = path.join(repositoryRoot, packageDirectory);
  const manifests = new Map();

  for (const manifestName of ["package.json", "package.dist.json"]) {
    const manifestPath = path.join(packagePath, manifestName);

    if (!fs.existsSync(manifestPath)) {
      continue;
    }

    const manifest = readJson(manifestPath);

    if (!manifest) {
      continue;
    }

    manifests.set(manifestName, manifest);

    for (const dependencyGroup of ["dependencies", "devDependencies", "peerDependencies", "optionalDependencies"]) {
      if (manifest[dependencyGroup]?.["@tsparticles/engine"]) {
        violations.push(`${path.relative(repositoryRoot, manifestPath)}: direct engine dependency in ${dependencyGroup}`);
      }
    }
  }

  let usesCore = false,
    sourceUsesCore = false;

  for (const sourceDirectory of ["src", "test", "tests"]) {
    const directoryUsesCore = scanSource(path.join(packagePath, sourceDirectory));

    usesCore = directoryUsesCore || usesCore;

    if (sourceDirectory === "src") {
      sourceUsesCore = directoryUsesCore;
    }
  }

  if (usesCore) {
    const requiredManifestNames = sourceUsesCore ? ["package.json", "package.dist.json"] : ["package.json"];

    for (const manifestName of requiredManifestNames) {
      const manifest = manifests.get(manifestName);

      if (!manifest) {
        continue;
      }

      const hasCoreDependency = ["dependencies", "devDependencies", "peerDependencies", "optionalDependencies"].some(
        dependencyGroup => manifest[dependencyGroup]?.["@tsparticles/core"],
      );

      if (!hasCoreDependency) {
        violations.push(`${path.relative(repositoryRoot, path.join(packagePath, manifestName))}: imports core without declaring it`);
      }
    }

    const importerHeader = `  ${packageDirectory}:`,
      importerStart = lockfileLines.indexOf(importerHeader);

    if (importerStart < 0) {
      violations.push(`${packageDirectory}: core import has no pnpm lockfile importer`);
    } else {
      let importerEnd = importerStart + 1;

      while (importerEnd < lockfileLines.length && !/^  [^ ]/.test(lockfileLines[importerEnd])) {
        importerEnd++;
      }

      let importerGroup = "";
      const importerGroups = new Set();

      for (const line of lockfileLines.slice(importerStart + 1, importerEnd)) {
        const group = line.match(/^    (dependencies|devDependencies|optionalDependencies):$/);

        if (group) {
          importerGroup = group[1];
        }

        if (/^      '?@tsparticles\/core'?:$/.test(line)) {
          importerGroups.add(importerGroup);
        }
      }

      const expectedImporterGroups = new Set(
        ["dependencies", "devDependencies", "optionalDependencies"].filter(group =>
          manifests.get("package.json")?.[group]?.["@tsparticles/core"],
        ),
      );

      if (
        [...expectedImporterGroups].some(group => !importerGroups.has(group)) ||
        [...importerGroups].some(group => !expectedImporterGroups.has(group))
      ) {
        violations.push(`${packageDirectory}: core import is missing from its pnpm lockfile importer`);
      }
    }
  }
}

function collectPackages(directory, collected = []) {
  if (!fs.existsSync(directory)) {
    return collected;
  }

  const absoluteDirectory = path.join(repositoryRoot, directory);

  if (fs.existsSync(path.join(absoluteDirectory, "package.json"))) {
    collected.push(directory);

    return collected;
  }

  for (const entry of fs.readdirSync(absoluteDirectory, { withFileTypes: true })) {
    if (entry.isDirectory() && entry.name !== "dist" && entry.name !== "node_modules") {
      collectPackages(path.join(directory, entry.name), collected);
    }
  }

  return collected;
}

function scanWorkspaceManifests(directory, directPackages = new Set()) {
  if (!fs.existsSync(directory)) {
    return directPackages;
  }

  for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
    if (entry.isDirectory()) {
      if (![".git", ".nx", ".cache", "dist", "node_modules"].includes(entry.name)) {
        scanWorkspaceManifests(path.join(directory, entry.name), directPackages);
      }

      continue;
    }

    if (entry.name !== "package.json" && entry.name !== "package.dist.json") {
      continue;
    }

    const manifestPath = path.join(directory, entry.name);
    const manifest = readJson(manifestPath);

    if (!manifest) {
      continue;
    }

    const hasDirectEngineDependency = ["dependencies", "devDependencies", "peerDependencies", "optionalDependencies"].some(
      dependencyGroup => manifest[dependencyGroup]?.["@tsparticles/engine"],
    );

    if (!hasDirectEngineDependency) {
      continue;
    }

    const packageDirectory = path.relative(repositoryRoot, directory);

    directPackages.add(packageDirectory);

    const isComposer = composerPackages.has(packageDirectory) || composerRoots.some(root => packageDirectory.startsWith(`${root}/`));

    if (!isComposer && !engineIntegrationPackages.has(packageDirectory)) {
      violations.push(`${path.relative(repositoryRoot, manifestPath)}: direct engine dependency outside an approved composer/integration/test package`);
    }
  }

  return directPackages;
}

for (const root of packageRoots) {
  for (const packageDirectory of collectPackages(root)) {
    if (intentionalEnginePackages.has(packageDirectory)) {
      continue;
    }

    checkPackage(packageDirectory);
  }
}

for (const packageDirectory of collectPackages("presets")) {
  const packagePath = path.join(repositoryRoot, packageDirectory);
  const workspaceManifest = readJson(path.join(packagePath, "package.json"));
  const distributionManifest = readJson(path.join(packagePath, "package.dist.json"));
  const bundlePath = path.join(packagePath, "src", "bundle.ts");
  const bundleSource = fs.existsSync(bundlePath) ? fs.readFileSync(bundlePath, "utf8") : "";

  if (
    !workspaceManifest?.dependencies?.["@tsparticles/engine"] ||
    !distributionManifest?.dependencies?.["@tsparticles/engine"] ||
    !bundleSource.includes('import { createEngine } from "@tsparticles/engine";')
  ) {
    violations.push(`${packageDirectory}: integrated preset bundles must directly depend on engine and create it`);
  }
}

for (const packageDirectory of explicitPackages) {
  checkPackage(packageDirectory);
}

for (const sourceDirectory of sourceRoots) {
  scanSource(path.join(repositoryRoot, sourceDirectory));
}

const directEnginePackages = scanWorkspaceManifests(repositoryRoot);

const projectGeneratorPath = path.join(repositoryRoot, "cli/commands/create-utils/src/create-project.ts");
const projectGenerator = fs.readFileSync(projectGeneratorPath, "utf8");
const presetConfigStart = projectGenerator.indexOf("function createPresetConfig");
const presetConfigEnd = projectGenerator.indexOf("function createShapeConfig", presetConfigStart);

if (presetConfigStart < 0 || presetConfigEnd < 0) {
  violations.push("cli/commands/create-utils/src/create-project.ts: cannot locate the preset generator boundary");
} else {
  const presetConfig = projectGenerator.slice(presetConfigStart, presetConfigEnd);

  if (!presetConfig.includes("@tsparticles/engine") || presetConfig.includes("engineIndependent: true") || !presetConfig.includes("getBundleFile(loadFunction, true)")) {
    violations.push("cli/commands/create-utils/src/create-project.ts: generated integrated presets must depend on engine");
  }
}

const presetScaffold = path.join(repositoryRoot, "cli/commands/create/files/create-preset/src");

for (const sourceName of ["bundle.ts", "index.ts", "index.lazy.ts", "options.ts"]) {
  const sourcePath = path.join(presetScaffold, sourceName);
  const source = fs.existsSync(sourcePath) ? fs.readFileSync(sourcePath, "utf8") : "";

  if (!source.includes("@tsparticles/engine")) {
    violations.push(`cli/commands/create/files/create-preset/src/${sourceName}: integrated preset scaffold must use engine directly`);
  }
}

if (violations.length) {
  const uniqueViolations = [...new Set(violations)];

  process.stderr.write(`E12 engine boundary failed with ${uniqueViolations.length} violation(s):\n`);
  process.stderr.write(`${uniqueViolations.map(violation => `- ${violation}`).join("\n")}\n`);
  process.exitCode = 1;
} else {
  process.stdout.write(`E12 engine boundary passed; ${directEnginePackages.size} direct engine packages are classified as composer/app/integration/test consumers.\n`);
}
