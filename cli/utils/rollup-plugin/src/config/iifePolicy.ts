import type { IifeBuildKind, IifePolicyData } from "../types";
import type { ParticlesBuildType } from "../buildMap";

const FIRST_INDEX = 0,
  INDEX_AFTER_FIRST = 1,
  internalRoot = "__tsParticlesInternals",
  toScopeSegment = (value: string): string => {
    const normalized = value
      .replaceAll(/([a-z\d])([A-Z])/g, "$1-$2")
      .replaceAll(/[._\s]+/g, "-")
      .toLowerCase();

    return normalized
      .split("-")
      .filter(Boolean)
      .map((segment, index) =>
        index === FIRST_INDEX ? segment : `${segment[FIRST_INDEX].toUpperCase()}${segment.slice(INDEX_AFTER_FIRST)}`,
      )
      .join("");
  },
  resolveBundleScope = (moduleName?: string): string => {
    if (!moduleName) {
      return "full";
    }

    return toScopeSegment(moduleName);
  },
  resolveKind = (scope: string): IifeBuildKind => {
    if (scope === "pjs") {
      return "pjs";
    }

    if (scope === "confetti") {
      return "confetti";
    }

    if (scope === "fireworks") {
      return "fireworks";
    }

    return "bundle";
  },
  buildTypePrefix: Record<Exclude<ParticlesBuildType, "bundle" | "engine" | "util">, string> = {
    effect: "effects",
    interaction: "interactions",
    interactionExternal: "interactions",
    interactionParticles: "interactions",
    palette: "palettes",
    path: "paths",
    plugin: "plugins",
    pluginEasing: "plugins",
    pluginEmittersShape: "plugins.emittersShapes",
    pluginExport: "plugins",
    preset: "presets",
    shape: "shapes",
    template: "utils",
    updater: "updaters",
  },
  /**
   * Qualifies a raw module-name leaf with a type-specific prefix so that
   * `getIifePolicyData` produces the same namespace as `getIifeGlobalForExternal`.
   * Without this, `interactionExternal "parallax"` would land on
   * `interactions.parallax` while the non-bundled consumer expects
   * `interactions.externalParallax`, causing a UMD global mismatch.
   */
  leafPrefixes: Partial<Record<ParticlesBuildType, string>> = {
    interactionExternal: "external-",
    interactionParticles: "particles-",
    pluginEasing: "easing-",
  },
  qualifyLeaf = (type: ParticlesBuildType, rawLeaf: string): string => {
    const prefix = leafPrefixes[type];

    return prefix ? `${prefix}${rawLeaf}` : rawLeaf;
  };

export const getIifePolicyData = (type: ParticlesBuildType, moduleName?: string): IifePolicyData => {
  if (type === "engine") {
    return {
      kind: "engine",
      scope: `${internalRoot}.engine`,
    };
  }

  if (type === "bundle") {
    const scope = resolveBundleScope(moduleName);

    return {
      kind: resolveKind(scope),
      scope: `${internalRoot}.bundles.${scope}`,
    };
  }

  if (type === "util") {
    // Util packages use the moduleName as-is (dots as separators), e.g. "canvas.utils" -> "__tsParticlesInternals.canvas.utils"
    // This must match the getIifeGlobalForExternal fallback for deps that reference these packages.
    return {
      kind: "package",
      scope: `${internalRoot}.${moduleName ?? "util"}`,
    };
  }

  const prefix = buildTypePrefix[type],
    rawLeaf = moduleName ?? "default",
    leaf = toScopeSegment(qualifyLeaf(type, rawLeaf));

  return {
    kind: "package",
    scope: `${internalRoot}.${prefix}.${leaf}`,
  };
};

const buildScopedPath = (prefix: string, rawLeaf: string): string => {
    const leaf = toScopeSegment(rawLeaf);

    return `${internalRoot}.${prefix}.${leaf}`;
  },
  bundleLeafGlobals = new Map(
    ["all", "basic", "confetti", "fireworks", "pjs", "slim"].map(leaf => [
      leaf,
      `${internalRoot}.bundles.${leaf}`,
    ]),
  ),
  scopedPrefixRules: {
    prefix: string;
    scope: string;
    transform?: (segment: string) => string;
  }[] = [
    {
      // @tsparticles/plugin-export-image -> __tsParticlesInternals.plugins.image
      prefix: "plugin-export-",
      scope: "plugins",
    },
    {
      prefix: "plugin-emitters-shape-",
      scope: "plugins.emittersShapes",
    },
    {
      prefix: "plugin-",
      scope: "plugins",
    },
    {
      prefix: "interaction-external-",
      scope: "interactions",
      transform: segment => `external-${segment}`,
    },
    {
      prefix: "interaction-particles-",
      scope: "interactions",
      transform: segment => `particles-${segment}`,
    },
    {
      prefix: "interaction-",
      scope: "interactions",
    },
    {
      prefix: "effect-",
      scope: "effects",
    },
    {
      prefix: "path-",
      scope: "paths",
    },
    {
      prefix: "shape-",
      scope: "shapes",
    },
    {
      prefix: "updater-",
      scope: "updaters",
    },
    {
      prefix: "palette-",
      scope: "palettes",
    },
    {
      prefix: "preset-",
      scope: "presets",
    },
  ],
  getScopedGlobalFromPrefix = (leaf: string): string | undefined => {
    for (const rule of scopedPrefixRules) {
      if (!leaf.startsWith(rule.prefix)) {
        continue;
      }

      const segment = leaf.slice(rule.prefix.length);

      return buildScopedPath(rule.scope, rule.transform ? rule.transform(segment) : segment);
    }

    return undefined;
  },
  getScopedGlobalForLeaf = (leaf: string): string => {
    const directLeafMap = new Map([
        ["engine", `${internalRoot}.engine`],
        ["plugin-emitters/plugin", `${internalRoot}.plugins.emitters`],
        ["shape-cards/suits", `${internalRoot}.shapes.cards`],
        // Util packages: not "path plugins" but helper utilities; map to their actual scope
        ["path-utils", `${internalRoot}.path.utils`],
        ["animation-utils", `${internalRoot}.animation.utils`],
        ["canvas-utils", `${internalRoot}.canvas.utils`],
        // Historical package name mismatch: @tsparticles/path-zig-zag exposes paths.zigzag.
        ["path-zig-zag", `${internalRoot}.paths.zigzag`],
        // Historical package name mismatch: @tsparticles/plugin-poisson-disc exposes plugins.poisson.
        ["plugin-poisson-disc", `${internalRoot}.plugins.poisson`],
        ...bundleLeafGlobals,
      ]),
      bundleLeaf = directLeafMap.get(leaf);

    if (bundleLeaf) {
      return bundleLeaf;
    }

    const scopedLeaf = getScopedGlobalFromPrefix(leaf);

    if (scopedLeaf) {
      return scopedLeaf;
    }

    return `${internalRoot}.${leaf.split("-").map(toScopeSegment).join(".")}`;
  };

export const getIifeGlobalForExternal = (id: string): string | undefined => {
  if (id === "tsparticles") {
    return `${internalRoot}.bundles.full`;
  }

  if (id.startsWith("tsparticles-")) {
    return buildScopedPath("bundles", id.slice("tsparticles-".length));
  }

  if (!id.startsWith("@tsparticles/")) {
    return undefined;
  }

  const packagePath = id.slice("@tsparticles/".length),
    pathSeparator = packagePath.indexOf("/"),
    packageName = pathSeparator === -1 ? packagePath : packagePath.slice(0, pathSeparator);

  // IIFE outputs are emitted per package, so package subpath imports share the package namespace.
  return getScopedGlobalForLeaf(packageName);
};

export const getIifeGlobalsBootstrap = (scope: string, imports: readonly string[]): string => {
  const paths = new Set<string>(),
    namespaces = [
      `${internalRoot}.engine`,
      scope,
      ...imports.map(getIifeGlobalForExternal),
    ];

  // Allocate the actual dependency objects before the IIFE captures them. A later script
  // fills the same objects, so script ordering never requires a proxy in the runtime path.
  for (const namespace of namespaces) {
    if (!namespace) {
      continue;
    }

    let currentPath = "g";

    for (const segment of namespace.split(".")) {
      currentPath += `.${segment}`;
      paths.add(currentPath);
    }
  }

  const bootstrap = [...paths].map(path => `${path}=${path}||{};`).join("");

  return `(function(g){${bootstrap}})(typeof globalThis!=="undefined"?globalThis:typeof window!=="undefined"?window:this);\n`;
};
