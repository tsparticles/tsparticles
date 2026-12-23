import { mkdtemp, readFile, readdir, rm } from "node:fs/promises";
import { expect, it, vi } from "vitest";
import { copyEmptyTemplateFiles } from "../src/template-utils.js";
import { createProjectTemplate } from "../src/create-project.js";
import { join } from "node:path";
import { tmpdir } from "node:os";

vi.mock(import("../src/template-utils.js"), async (importOriginal) => ({
  ...(await importOriginal()),
  runBuild: vi.fn(),
  runInstall: vi.fn(),
}));

it("copies the feature template from the ESM package into an external directory", async () => {
  const directory = await mkdtemp(join(tmpdir(), "tsparticles-template-"));

  try {
    await copyEmptyTemplateFiles(directory);

    const manifest = JSON.parse(
      await readFile(join(directory, "package.json"), "utf8"),
    );

    expect(manifest.name).toBe("@tsparticles/empty-template");
    expect(
      manifest.devDependencies["prettier-plugin-multiline-arrays"],
    ).toEqual(expect.any(String));
  } finally {
    await rm(directory, { force: true, recursive: true });
  }
});

it("generates a shape with type-only imports compatible with the feature lint configuration", async () => {
  const directory = await mkdtemp(join(tmpdir(), "tsparticles-shape-"));

  try {
    await createProjectTemplate({
      description: "Example shape",
      destination: directory,
      kind: "shape",
      name: "example",
      repositoryUrl: "",
    });

    const [entry, drawer] = await Promise.all([
      readFile(join(directory, "src/index.ts"), "utf8"),
      readFile(join(directory, "src/ShapeDrawer.ts"), "utf8"),
    ]);

    expect(entry).toContain(
      'import type { IEngine } from "@tsparticles/core";',
    );
    expect(drawer).toContain(
      'import type { IShapeDrawData, IShapeDrawer } from "@tsparticles/core";',
    );
  } finally {
    await rm(directory, { force: true, recursive: true });
  }
});

it("generates a path extension using core contracts and dependencies", async () => {
  const directory = await mkdtemp(join(tmpdir(), "tsparticles-path-"));

  try {
    await createProjectTemplate({
      description: "Example path",
      destination: directory,
      kind: "path",
      name: "example",
      repositoryUrl: "",
    });

    const [entry, lazyEntry, manifestText, distributionManifestText] =
        await Promise.all([
          readFile(join(directory, "src/index.ts"), "utf8"),
          readFile(join(directory, "src/index.lazy.ts"), "utf8"),
          readFile(join(directory, "package.json"), "utf8"),
          readFile(join(directory, "package.dist.json"), "utf8"),
        ]),
      manifest = JSON.parse(manifestText),
      distributionManifest = JSON.parse(distributionManifestText);

    expect(entry).toContain(
      'import { type IDelta, type IEngine, type IParticle, Vector } from "@tsparticles/core";',
    );
    expect(lazyEntry).toContain(
      'import type { IEngine } from "@tsparticles/core";',
    );
    expect(manifest.dependencies["@tsparticles/core"]).toEqual(
      expect.any(String),
    );
    expect(manifest.dependencies).not.toHaveProperty("@tsparticles/engine");
    expect(distributionManifest.dependencies["@tsparticles/core"]).toEqual(
      expect.any(String),
    );
    expect(distributionManifest.dependencies).not.toHaveProperty(
      "@tsparticles/engine",
    );
  } finally {
    await rm(directory, { force: true, recursive: true });
  }
});

it("generates a color manager scaffold with direct OKLCH extension points", async () => {
  const directory = await mkdtemp(join(tmpdir(), "tsparticles-color-manager-"));

  try {
    await createProjectTemplate({
      description: "Example color manager",
      destination: directory,
      kind: "plugin",
      name: "example",
      repositoryUrl: "",
      type: "color-manager",
    });

    const manager = await readFile(
        join(directory, "src/ColorManager.ts"),
        "utf8",
      ),
      [entry, lazyEntry, manifestText, distributionManifestText] =
        await Promise.all([
          readFile(join(directory, "src/index.ts"), "utf8"),
          readFile(join(directory, "src/index.lazy.ts"), "utf8"),
          readFile(join(directory, "package.json"), "utf8"),
          readFile(join(directory, "package.dist.json"), "utf8"),
        ]),
      manifest = JSON.parse(manifestText),
      distributionManifest = JSON.parse(distributionManifestText);

    expect(manager).toContain('from "@tsparticles/core"');
    expect(manager).toContain("IOklcha");
    expect(manager).toContain("handleColorOklch(_color: IColor)");
    expect(manager).toContain("handleRangeColorOklch(_color: IRangeColor)");
    expect(manager).toContain("parseStringOklch(_input: string)");
    expect(entry).toContain(
      'IColorManagerRegistrar, IEngine } from "@tsparticles/core"',
    );
    expect(lazyEntry).toContain(
      'import type { IEngine } from "@tsparticles/core";',
    );
    expect(manifest.dependencies["@tsparticles/core"]).toEqual(
      expect.any(String),
    );
    expect(manifest.dependencies).not.toHaveProperty("@tsparticles/engine");
    expect(distributionManifest.dependencies["@tsparticles/core"]).toEqual(
      expect.any(String),
    );
    expect(distributionManifest.dependencies).not.toHaveProperty(
      "@tsparticles/engine",
    );
  } finally {
    await rm(directory, { force: true, recursive: true });
  }
});

it.each([
  ["generic", "Plugin.ts"],
  ["export", "ExportPlugin.ts"],
] as const)(
  "generates an engine-independent %s plugin scaffold",
  async (type, sourceFile) => {
    const directory = await mkdtemp(
      join(tmpdir(), `tsparticles-${type}-plugin-`),
    );

    try {
      await createProjectTemplate({
        description: `Example ${type} plugin`,
        destination: directory,
        kind: "plugin",
        name: "example",
        repositoryUrl: "",
        type,
      });

      const [
          entry,
          lazyEntry,
          pluginSource,
          manifestText,
          distributionManifestText,
        ] = await Promise.all([
          readFile(join(directory, "src/index.ts"), "utf8"),
          readFile(join(directory, "src/index.lazy.ts"), "utf8"),
          readFile(join(directory, `src/${sourceFile}`), "utf8"),
          readFile(join(directory, "package.json"), "utf8"),
          readFile(join(directory, "package.dist.json"), "utf8"),
        ]),
        manifest = JSON.parse(manifestText),
        distributionManifest = JSON.parse(distributionManifestText);

      expect(entry).toContain(
        'import type { IEngine } from "@tsparticles/core";',
      );
      expect(lazyEntry).toContain(
        'import type { IEngine } from "@tsparticles/core";',
      );
      expect(pluginSource).toContain('from "@tsparticles/core"');
      expect(manifest.dependencies["@tsparticles/core"]).toEqual(
        expect.any(String),
      );
      expect(manifest.dependencies).not.toHaveProperty("@tsparticles/engine");
      expect(distributionManifest.dependencies["@tsparticles/core"]).toEqual(
        expect.any(String),
      );
      expect(distributionManifest.dependencies).not.toHaveProperty(
        "@tsparticles/engine",
      );
    } finally {
      await rm(directory, { force: true, recursive: true });
    }
  },
);

it.each([
  { kind: "effect" },
  { kind: "interaction", type: "external" },
  { kind: "interaction", type: "generic" },
  { kind: "interaction", type: "particles" },
  { kind: "palette" },
  { kind: "plugin", type: "easing" },
  { kind: "plugin", type: "emitters-shape" },
  { kind: "shape" },
  { kind: "updater" },
] as const)(
  "keeps generated %s extensions on the core boundary",
  async (options) => {
    const directory = await mkdtemp(
      join(tmpdir(), "tsparticles-core-extension-"),
    );

    try {
      await createProjectTemplate({
        description: "Example extension",
        destination: directory,
        kind: options.kind,
        name: "example",
        repositoryUrl: "",
        ...(options.type ? { type: options.type } : {}),
      });

      const manifest = JSON.parse(
          await readFile(join(directory, "package.json"), "utf8"),
        ),
        distributionManifest = JSON.parse(
          await readFile(join(directory, "package.dist.json"), "utf8"),
        );

      expect(manifest.dependencies["@tsparticles/core"]).toEqual(
        expect.any(String),
      );
      expect(manifest.dependencies).not.toHaveProperty("@tsparticles/engine");
      expect(distributionManifest.dependencies["@tsparticles/core"]).toEqual(
        expect.any(String),
      );
      expect(distributionManifest.dependencies).not.toHaveProperty(
        "@tsparticles/engine",
      );

      const scanSource = async (sourceDirectory: string): Promise<string[]> => {
          const entries = await readdir(sourceDirectory, {
              withFileTypes: true,
            }),
            nested = await Promise.all(
              entries.map(async (entry) => {
                const entryPath = join(sourceDirectory, entry.name);

                return entry.isDirectory()
                  ? scanSource(entryPath)
                  : [await readFile(entryPath, "utf8")];
              }),
            );

          return nested.flat();
        },
        sourceFiles = await scanSource(join(directory, "src"));

      expect(
        sourceFiles.some((source) => source.includes("@tsparticles/engine")),
      ).toBe(false);
    } finally {
      await rm(directory, { force: true, recursive: true });
    }
  },
);
