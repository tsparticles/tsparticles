import { describe, expect, it } from "vitest";
import { getPackageCatalogResource } from "./packageCatalog.js";

const MINIMUM_EXPECTED_PACKAGE_CATALOG_LENGTH = 1000;

describe("getPackageCatalogResource", () => {
  it("should generate markdown with all categories", () => {
    const result = getPackageCatalogResource();

    expect(typeof result).toBe("string");
    expect(result.length).toBeGreaterThan(
      MINIMUM_EXPECTED_PACKAGE_CATALOG_LENGTH,
    );
    expect(result).toContain("## Bundles");
    expect(result).toContain("## Plugins");
    expect(result).toContain("## Shapes");
  });

  it("should include package descriptions", () => {
    const result = getPackageCatalogResource();

    expect(result).toContain("@tsparticles/plugin-absorbers");
    expect(result).toContain("@tsparticles/shape-circle");
  });
});
