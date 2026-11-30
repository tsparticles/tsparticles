import { describe, expect, it } from "vitest";

import {
  extractKeywords,
  generateCode,
  generateHtml,
  generateInstallCommand,
  generateOptions,
  matchBundle,
} from "./generateCode.js";

const LARGE_COUNT_DIGITS = 400,
  LONG_WHITESPACE_LENGTH = 10000,
  LONG_WHITESPACE = " ".repeat(LONG_WHITESPACE_LENGTH),
  REPEATED_EVENT_CONTEXT_PREFIX_COUNT = 24000,
  EVENT_CONTEXT_PARSER_TIMEOUT_MS = 2000,
  REPEATED_YEAR_CONTEXT_COUNT = 10000,
  YEAR_CONTEXT_SCANNER_TIMEOUT_MS = 2000,
  DEFAULT_FIREWORKS_SPLIT_COUNT = 50,
  MAX_FIREWORKS_SPLIT_COUNT = 500,
  DEFAULT_CONFETTI_PARTICLE_COUNT = 120,
  EXPLICIT_FIREWORKS_SPLIT_COUNT = 200,
  EXPLICIT_FIREWORKS_SPLIT_COUNT_20 = 20,
  EXPLICIT_FIREWORKS_SPLIT_COUNT_75 = 75,
  EXPLICIT_FIREWORKS_SPLIT_COUNT_100 = 100,
  EXPLICIT_FIREWORKS_SPLIT_COUNT_300 = 300,
  EXPLICIT_CONFETTI_PARTICLE_COUNT = 240,
  REQUESTED_PARTICLE_COUNT_1000 = 1000,
  REQUESTED_PARTICLE_COUNT_2000 = 2000,
  CENTER_PERCENT = 50;

describe("extractKeywords", () => {
  it("extracts normalized lowercase tokens", () => {
    expect(extractKeywords("Simple Circles Moving")).toEqual([
      "simple",
      "circles",
      "moving",
    ]);
  });

  it("drops stopwords and dedupes", () => {
    expect(extractKeywords("the red and the blue circle")).toEqual([
      "red",
      "blue",
      "circle",
    ]);
  });

  it("handles Italian text", () => {
    expect(extractKeywords("coriandoli colorati che cadono")).toEqual([
      "coriandoli",
      "colorati",
      "cadono",
    ]);
  });
});

describe("matchBundle", () => {
  const cases: [string, string, string?][] = [
    ["confetti falling", "@tsparticles/confetti"],
    ["coriandoli colorati", "@tsparticles/confetti"],
    ["fireworks display", "@tsparticles/fireworks"],
    ["fuochi d'artificio", "@tsparticles/fireworks"],
    ["ribbon effect", "@tsparticles/ribbons"],
    ["snow falling gently", "@tsparticles/basic", "@tsparticles/preset-snow"],
    ["fire flames", "@tsparticles/basic", "@tsparticles/preset-fire"],
    ["matrix rain code", "@tsparticles/basic", "@tsparticles/preset-matrix"],
    ["stars in the sky", "@tsparticles/basic", "@tsparticles/preset-stars"],
    ["interactive links between particles", "@tsparticles/slim"],
    ["emitters shooting particles", "tsparticles"],
    ["simple circles moving", "@tsparticles/basic"],
    ["particle animation", "@tsparticles/slim"],
  ];

  for (const [description, bundle, presetPackage] of cases) {
    it(`selects ${bundle} for "${description}"`, () => {
      const match = matchBundle(
        extractKeywords(description),
        description.toLowerCase(),
      );

      expect(match.bundleName).toBe(bundle);
      if (presetPackage) {
        expect(match.presetPackage).toBe(presetPackage);
        expect(match.isPreset).toBe(true);
      } else {
        expect(match.isPreset).toBeUndefined();
      }
    });
  }

  it("never forces a preset when advanced features are requested", () => {
    const match = matchBundle(
      extractKeywords(
        "interactive stars in the background with links on hover",
      ),
      "interactive stars in the background with links on hover".toLowerCase(),
    );

    expect(match.bundleName).toBe("@tsparticles/slim");
  });

  it("first match wins for conflicting effect keywords", () => {
    const match = matchBundle(
      extractKeywords("confetti and fireworks together"),
      "confetti and fireworks together".toLowerCase(),
    );

    expect(match.bundleName).toBe("@tsparticles/confetti");
    expect(match.isAutoInitialized).toBe(true);
  });
});

describe("generateOptions", () => {
  it("produces the confetti template", () => {
    const match = matchBundle(extractKeywords("confetti"), "confetti"),
      options = generateOptions(match, extractKeywords("confetti"), "confetti");

    expect(options).toMatchObject({
      count: 120,
      spread: 100,
      gravity: 1.2,
      ticks: 200,
    });
    expect(options.origin).toEqual({ y: 0.7 });
    expect(Array.isArray(options.colors)).toBe(true);
  });

  it("produces the fireworks template", () => {
    const match = matchBundle(extractKeywords("fireworks"), "fireworks"),
      options = generateOptions(
        match,
        extractKeywords("fireworks"),
        "fireworks",
      );

    expect(options).toMatchObject({ splitCount: 50, speed: 30, gravity: 30 });
    expect(options).not.toHaveProperty("particleCount");
    expect(options).not.toHaveProperty("spread");
  });

  it("returns independent copies of specialized templates", () => {
    const match = matchBundle(extractKeywords("confetti"), "confetti"),
      keywords = extractKeywords("confetti"),
      first = generateOptions(match, keywords, "confetti"),
      firstColors = first.colors as string[],
      firstOrigin = first.origin as Record<string, number>;

    firstColors[0] = "#000000";
    firstOrigin.y = 0.5;

    const second = generateOptions(match, keywords, "confetti");

    expect(second.colors).toEqual([
      "#26ccff",
      "#a25afd",
      "#ff5e7e",
      "#88ff5a",
      "#fcff42",
      "#ffa62d",
      "#ff36ff",
    ]);
    expect(second.origin).toEqual({ y: 0.7 });
  });

  it("applies fireworks count overrides to splitCount", () => {
    const result = generateCode({ description: "200 fireworks" });

    expect(result.options).toHaveProperty(
      "splitCount",
      EXPLICIT_FIREWORKS_SPLIT_COUNT,
    );
  });

  it.each([
    ["fireworks for 2026", DEFAULT_FIREWORKS_SPLIT_COUNT, false],
    ["fireworks for 2026 sparks", DEFAULT_FIREWORKS_SPLIT_COUNT, false],
    ["fireworks in 2026 sparks", DEFAULT_FIREWORKS_SPLIT_COUNT, false],
    ["fireworks for 1900 sparks", DEFAULT_FIREWORKS_SPLIT_COUNT, false],
    ["fireworks for 2100 sparks", DEFAULT_FIREWORKS_SPLIT_COUNT, false],
    [
      "fireworks for Christmas 2026 sparks",
      DEFAULT_FIREWORKS_SPLIT_COUNT,
      true,
    ],
    [
      "fireworks for the spring gala 2026 sparks",
      DEFAULT_FIREWORKS_SPLIT_COUNT,
      true,
    ],
    [
      "fireworks for the spring gala: 2026 sparks",
      DEFAULT_FIREWORKS_SPLIT_COUNT,
      true,
    ],
    [
      "fireworks for the spring gala 2026 sparks and 2027 sparks",
      DEFAULT_FIREWORKS_SPLIT_COUNT,
      true,
    ],
    ["2000 fireworks", DEFAULT_FIREWORKS_SPLIT_COUNT, true],
    [
      "fireworks with 2026 written in the sky",
      DEFAULT_FIREWORKS_SPLIT_COUNT,
      true,
    ],
    [
      "fireworks with 2100 written in the sky",
      DEFAULT_FIREWORKS_SPLIT_COUNT,
      true,
    ],
    [
      "fireworks with 2100 written in the sky, split count: 75",
      EXPLICIT_FIREWORKS_SPLIT_COUNT_75,
      false,
    ],
  ] as const)(
    "handles year-like fireworks values in %s",
    (description, splitCount, clarificationExpected) => {
      const result = generateCode({ description });

      expect(result.options).toHaveProperty("splitCount", splitCount);
      expect(
        result.notes.some((note) =>
          note.includes("Please clarify with a labeled count"),
        ),
      ).toBe(clarificationExpected);
      expect(
        result.notes.some((note) => note.includes("exceeds the maximum")),
      ).toBe(false);
    },
  );

  it.each([
    ["count: 2100 fireworks", MAX_FIREWORKS_SPLIT_COUNT, true],
    ["fireworks 2026", DEFAULT_FIREWORKS_SPLIT_COUNT, false],
    ["fireworks split count: 200", EXPLICIT_FIREWORKS_SPLIT_COUNT, false],
    ["fireworks count=200", EXPLICIT_FIREWORKS_SPLIT_COUNT, false],
    [
      "count 4 fireworks, split count: 20",
      EXPLICIT_FIREWORKS_SPLIT_COUNT_20,
      false,
    ],
    ["10 fireworks with 50 sparks each", DEFAULT_FIREWORKS_SPLIT_COUNT, false],
    [
      "count 4 fireworks with 200 sparks",
      EXPLICIT_FIREWORKS_SPLIT_COUNT,
      false,
    ],
    [
      "count 4 fireworks with 200 sparks, split count: 300",
      EXPLICIT_FIREWORKS_SPLIT_COUNT_300,
      false,
    ],
    ["fireworks with 120", DEFAULT_CONFETTI_PARTICLE_COUNT, false],
    ["fireworks with 2026 sparks", MAX_FIREWORKS_SPLIT_COUNT, true],
    ["fireworks using 600", MAX_FIREWORKS_SPLIT_COUNT, true],
    ["fireworks for exactly 2000 sparks", MAX_FIREWORKS_SPLIT_COUNT, true],
    ["fireworks for precisely 2026 sparks", MAX_FIREWORKS_SPLIT_COUNT, true],
    ["fireworks for 1000 sparks", MAX_FIREWORKS_SPLIT_COUNT, true],
    ["fireworks for 1000\nsparks", MAX_FIREWORKS_SPLIT_COUNT, true],
    [
      "fireworks for the spring gala 1000 sparks",
      MAX_FIREWORKS_SPLIT_COUNT,
      true,
    ],
    ["fireworks for 2026 sparks each", MAX_FIREWORKS_SPLIT_COUNT, true],
    ["fireworks 2000 sparks per firework", MAX_FIREWORKS_SPLIT_COUNT, true],
    ["fireworks for 2000 sparks per firework", MAX_FIREWORKS_SPLIT_COUNT, true],
  ] as const)(
    "resolves fireworks split counts in %s",
    (description, splitCount, capExpected) => {
      const result = generateCode({ description });

      expect(result.options).toHaveProperty("splitCount", splitCount);
      expect(
        result.notes.some((note) =>
          note.includes("Please clarify with a labeled count"),
        ),
      ).toBe(false);
      expect(
        result.notes.some((note) => note.includes("exceeds the maximum")),
      ).toBe(capExpected);
    },
  );

  it("normalizes comma-grouped spark counts before applying the splitCount cap", () => {
    const result = generateCode({
      description: "fireworks for exactly 2,000 sparks",
    });

    expect(result.options).toHaveProperty(
      "splitCount",
      MAX_FIREWORKS_SPLIT_COUNT,
    );
    expect(result.notes).toContain(
      "Requested fireworks splitCount of 2000 exceeds the maximum of 500; using 500.",
    );
    expect(
      result.notes.some((note) =>
        note.includes("Please clarify with a labeled count"),
      ),
    ).toBe(false);
  });

  it("asks for clarification when a new year is associated with a bare spark heading", () => {
    const result = generateCode({
      description: "fireworks for the new year 2026 sparks",
    });

    expect(result.options).toHaveProperty(
      "splitCount",
      DEFAULT_FIREWORKS_SPLIT_COUNT,
    );
    expect(
      result.notes.some((note) =>
        note.includes("Please clarify with a labeled count"),
      ),
    ).toBe(true);
    expect(
      result.notes.some((note) => note.includes("exceeds the maximum")),
    ).toBe(false);
  });

  it("recognizes a colon after the year label before a bare spark count", () => {
    const result = generateCode({
      description: "fireworks for the new year: 2026 sparks",
    });

    expect(result.options).toHaveProperty(
      "splitCount",
      DEFAULT_FIREWORKS_SPLIT_COUNT,
    );
    expect(
      result.notes.some((note) =>
        note.includes("Please clarify with a labeled count"),
      ),
    ).toBe(true);
  });

  it("recognizes year of before a bare spark count", () => {
    const result = generateCode({
      description: "fireworks for the year of 2026 sparks",
    });

    expect(result.options).toHaveProperty(
      "splitCount",
      DEFAULT_FIREWORKS_SPLIT_COUNT,
    );
    expect(
      result.notes.some((note) =>
        note.includes("Please clarify with a labeled count"),
      ),
    ).toBe(false);
  });

  it("asks for clarification when an event year precedes a newline spark heading without a count", () => {
    const result = generateCode({
      description: "fireworks for the new year 2026\nsparks",
    });

    expect(result.options).toHaveProperty(
      "splitCount",
      DEFAULT_FIREWORKS_SPLIT_COUNT,
    );
    expect(
      result.notes.some((note) =>
        note.includes("Please clarify with a labeled count"),
      ),
    ).toBe(true);
    expect(
      result.notes.some((note) => note.includes("exceeds the maximum")),
    ).toBe(false);
  });

  it("uses a count following a newline spark heading instead of a preceding year", () => {
    const result = generateCode({
      description: "fireworks for the new year 2026\nsparks\n1000",
    });

    expect(result.options).toHaveProperty(
      "splitCount",
      MAX_FIREWORKS_SPLIT_COUNT,
    );
    expect(result.notes).toContain(
      "Requested fireworks splitCount of 1000 exceeds the maximum of 500; using 500.",
    );
    expect(
      result.notes.some((note) =>
        note.includes("Please clarify with a labeled count"),
      ),
    ).toBe(false);
  });

  it("parses a count after a colon and newline in a spark heading", () => {
    const result = generateCode({
      description: "fireworks for the new year 2026\nsparks:\n100",
    });

    expect(result.options).toHaveProperty(
      "splitCount",
      EXPLICIT_FIREWORKS_SPLIT_COUNT_100,
    );
    expect(
      result.notes.some((note) =>
        note.includes("Please clarify with a labeled count"),
      ),
    ).toBe(false);
  });

  it.each([
    "fireworks for 2026 sparks per burst",
    "fireworks for 2026 sparks per explosion",
    "fireworks for Christmas 2026 sparks per burst",
    "fireworks for the spring gala 2026 sparks per burst",
    "fireworks for the new year 2026 particles per burst",
    `fireworks for the${LONG_WHITESPACE}new${LONG_WHITESPACE}year${LONG_WHITESPACE}2026${LONG_WHITESPACE}particles${LONG_WHITESPACE}per${LONG_WHITESPACE}burst`,
  ])(
    "uses an explicit particle count instead of treating the year-like value as ambiguous in %s",
    (description) => {
      const result = generateCode({ description });

      expect(result.options).toHaveProperty(
        "splitCount",
        MAX_FIREWORKS_SPLIT_COUNT,
      );
      expect(result.notes).toContain(
        "Requested fireworks splitCount of 2026 exceeds the maximum of 500; using 500.",
      );
      expect(
        result.notes.some((note) =>
          note.includes("Please clarify with a labeled count"),
        ),
      ).toBe(false);
    },
  );

  it(
    "parses repeated event-context prefixes without rescanning the description",
    () => {
      const description = `fireworks ${"in ".repeat(REPEATED_EVENT_CONTEXT_PREFIX_COUNT)}sparks`,
        result = generateCode({ description });

      expect(result.options).toHaveProperty(
        "splitCount",
        DEFAULT_FIREWORKS_SPLIT_COUNT,
      );
      expect(
        result.notes.some((note) =>
          note.includes("Please clarify with a labeled count"),
        ),
      ).toBe(false);
    },
    EVENT_CONTEXT_PARSER_TIMEOUT_MS,
  );

  it("uses a later bare spark count after an ambiguous year value", () => {
    const result = generateCode({
      description: "fireworks for the new year 2026 sparks and 120 sparks",
    });

    expect(result.options).toHaveProperty(
      "splitCount",
      DEFAULT_CONFETTI_PARTICLE_COUNT,
    );
    expect(
      result.notes.some((note) =>
        note.includes("Please clarify with a labeled count"),
      ),
    ).toBe(false);
  });

  it("uses a later bare fireworks count after an ambiguous year value", () => {
    const result = generateCode({
      description: "new year 2026 sparks and 120 fireworks",
    });

    expect(result.options).toHaveProperty(
      "splitCount",
      DEFAULT_CONFETTI_PARTICLE_COUNT,
    );
    expect(
      result.notes.some((note) =>
        note.includes("Please clarify with a labeled count"),
      ),
    ).toBe(false);
  });

  it("uses an unambiguous bare fireworks count after an ambiguous fireworks value", () => {
    const result = generateCode({
      description: "new year 2026 sparks, 2026 fireworks, and 120 fireworks",
    });

    expect(result.options).toHaveProperty(
      "splitCount",
      DEFAULT_CONFETTI_PARTICLE_COUNT,
    );
    expect(
      result.notes.some((note) =>
        note.includes("Please clarify with a labeled count"),
      ),
    ).toBe(false);
  });

  it("uses a later withCount after an ambiguous year value", () => {
    const result = generateCode({
      description:
        "fireworks for the new year 2026 sparks and fireworks with 120 sparks",
    });

    expect(result.options).toHaveProperty(
      "splitCount",
      DEFAULT_CONFETTI_PARTICLE_COUNT,
    );
    expect(
      result.notes.some((note) =>
        note.includes("Please clarify with a labeled count"),
      ),
    ).toBe(false);
  });

  it("uses an explicit spark count before an ambiguous year value", () => {
    const result = generateCode({
      description: "fireworks with 120 sparks, for the new year 2026 sparks",
    });

    expect(result.options).toHaveProperty(
      "splitCount",
      DEFAULT_CONFETTI_PARTICLE_COUNT,
    );
    expect(
      result.notes.some((note) =>
        note.includes("Please clarify with a labeled count"),
      ),
    ).toBe(false);
  });

  it("uses a bare fireworks count instead of an ambiguous withCount", () => {
    const result = generateCode({
      description: "200 fireworks, fireworks with 2026",
    });

    expect(result.options).toHaveProperty(
      "splitCount",
      EXPLICIT_FIREWORKS_SPLIT_COUNT,
    );
    expect(
      result.notes.some((note) =>
        note.includes("Please clarify with a labeled count"),
      ),
    ).toBe(false);
  });

  it("uses the bare fireworks count instead of a with-value for a non-particle option", () => {
    const result = generateCode({ description: "100 fireworks with 3 colors" });

    expect(result.options).toHaveProperty(
      "splitCount",
      EXPLICIT_FIREWORKS_SPLIT_COUNT_100,
    );
    expect(
      result.notes.some((note) =>
        note.includes("Please clarify with a labeled count"),
      ),
    ).toBe(false);
  });

  it("does not treat a non-particle with-value as a fireworks split count", () => {
    const result = generateCode({ description: "fireworks with 3 colors" });

    expect(result.options).toHaveProperty(
      "splitCount",
      DEFAULT_FIREWORKS_SPLIT_COUNT,
    );
    expect(
      result.notes.some((note) => note.includes("exceeds the maximum")),
    ).toBe(false);
  });

  it("preserves explicit particle-count parsing when the number follows with", () => {
    const result = generateCode({ description: "fireworks with 2026 sparks" });

    expect(result.options).toHaveProperty(
      "splitCount",
      MAX_FIREWORKS_SPLIT_COUNT,
    );
    expect(
      result.notes.some((note) =>
        note.includes("Please clarify with a labeled count"),
      ),
    ).toBe(false);
  });

  it("prioritizes a spark count over a generic count but keeps split count labels highest", () => {
    const sparkCountResult = generateCode({
        description: "count 4 fireworks with 200 sparks",
      }),
      splitCountResult = generateCode({
        description: "count 4 fireworks with 200 sparks, split count: 300",
      });

    expect(sparkCountResult.options).toHaveProperty(
      "splitCount",
      EXPLICIT_FIREWORKS_SPLIT_COUNT,
    );
    expect(splitCountResult.options).toHaveProperty(
      "splitCount",
      EXPLICIT_FIREWORKS_SPLIT_COUNT_300,
    );
  });

  it("parses labeled counts after long whitespace without stalling", () => {
    const result = generateCode({
        description: `fireworks${" ".repeat(LONG_WHITESPACE_LENGTH)}split count: 200`,
      }),
      malformedResult = generateCode({
        description: `fireworks count${" ".repeat(LONG_WHITESPACE_LENGTH)}not-a-number`,
      });

    expect(result.options).toHaveProperty(
      "splitCount",
      EXPLICIT_FIREWORKS_SPLIT_COUNT,
    );
    expect(malformedResult.options).toHaveProperty(
      "splitCount",
      DEFAULT_FIREWORKS_SPLIT_COUNT,
    );
  });

  it("caps excessive fireworks splitCount requests and reports the cap", () => {
    const result = generateCode({ description: "fireworks split count: 1000" });

    expect(result.options).toHaveProperty(
      "splitCount",
      MAX_FIREWORKS_SPLIT_COUNT,
    );
    expect(result.notes).toContain(
      "Requested fireworks splitCount of 1000 exceeds the maximum of 500; using 500.",
    );
  });

  it.each([
    "2,000 fireworks",
    "fireworks split count: 2,000",
    "fireworks count: 2,000",
    "fireworks\nsparks: 2,000",
    "fireworks with 2,000 sparks",
  ])("normalizes grouped fireworks counts in %s", (description) => {
    const result = generateCode({ description });

    expect(result.options).toHaveProperty(
      "splitCount",
      MAX_FIREWORKS_SPLIT_COUNT,
    );
    expect(result.notes).toContain(
      `Requested fireworks splitCount of ${description === "fireworks count: 2,000" || description === "fireworks split count: 2,000" ? "2,000" : "2000"} exceeds the maximum of 500; using 500.`,
    );
    expect(
      result.notes.some((note) =>
        note.includes("Please clarify with a labeled count"),
      ),
    ).toBe(false);
  });

  it.each(["10 fireworks, 1000 sparks each", "fireworks 1000 particles"])(
    "caps explicit fireworks particle counts in %s",
    (description) => {
      const result = generateCode({ description });

      expect(result.options).toHaveProperty(
        "splitCount",
        MAX_FIREWORKS_SPLIT_COUNT,
      );
      expect(result.notes).toContain(
        "Requested fireworks splitCount of 1000 exceeds the maximum of 500; using 500.",
      );
    },
  );

  it("captures full fireworks counts before applying the cap", () => {
    const result = generateCode({ description: "10000 fireworks" });

    expect(result.options).toHaveProperty(
      "splitCount",
      MAX_FIREWORKS_SPLIT_COUNT,
    );
    expect(result.notes).toContain(
      "Requested fireworks splitCount of 10000 exceeds the maximum of 500; using 500.",
    );
  });

  it("preserves the original text for imprecise and infinite requested counts", () => {
    const impreciseCount = "9007199254740993",
      infiniteCount = "9".repeat(LARGE_COUNT_DIGITS),
      impreciseResult = generateCode({
        description: `${impreciseCount} fireworks`,
      }),
      infiniteResult = generateCode({
        description: `${infiniteCount} fireworks`,
      });

    expect(impreciseResult.notes).toContain(
      `Requested fireworks splitCount of ${impreciseCount} exceeds the maximum of 500; using 500.`,
    );
    expect(infiniteResult.notes).toContain(
      `Requested fireworks splitCount of ${infiniteCount} exceeds the maximum of 500; using 500.`,
    );
    expect(infiniteResult.notes.some((note) => note.includes("Infinity"))).toBe(
      false,
    );
  });

  it("preserves count overrides above the fireworks cap for other bundles", () => {
    const result = generateCode({ description: "1000 ribbons" }),
      groupedResult = generateCode({ description: "2,000 ribbons" });

    expect(result.options).toHaveProperty(
      "count",
      REQUESTED_PARTICLE_COUNT_1000,
    );
    expect(groupedResult.options).toHaveProperty(
      "count",
      REQUESTED_PARTICLE_COUNT_2000,
    );
    expect(
      result.notes.some((note) => note.includes("exceeds the maximum")),
    ).toBe(false);
  });

  it("keeps the default count and asks for clarification for a year-like confetti value", () => {
    const result = generateCode({ description: "confetti for 2026 party" });

    expect(result.options).toHaveProperty(
      "count",
      DEFAULT_CONFETTI_PARTICLE_COUNT,
    );
    expect(result.notes).toContain(
      'The value "2026" could be a year or a requested particle count. Please clarify with a labeled count, such as "count: 2026".',
    );
  });

  it("keeps the default count and asks for clarification when a year label precedes the effect noun", () => {
    const result = generateCode({ description: "new year 2026 confetti" });

    expect(result.options).toHaveProperty(
      "count",
      DEFAULT_CONFETTI_PARTICLE_COUNT,
    );
    expect(
      result.notes.some((note) =>
        note.includes("could be a year or a requested particle count"),
      ),
    ).toBe(true);
  });

  it("keeps an explicitly requested confetti count when a year is also mentioned", () => {
    const result = generateCode({
      description: "confetti for 2026 party with count: 240",
    });

    expect(result.options).toHaveProperty(
      "count",
      EXPLICIT_CONFETTI_PARTICLE_COUNT,
    );
    expect(
      result.notes.some((note) =>
        note.includes("could be a year or a requested particle count"),
      ),
    ).toBe(false);
  });

  it("prioritizes an explicitly labeled count over an earlier unlabeled number", () => {
    const result = generateCode({
      description: "confetti 80 particles, count: 240",
    });

    expect(result.options).toHaveProperty(
      "count",
      EXPLICIT_CONFETTI_PARTICLE_COUNT,
    );
  });

  it("uses supported ribbon options and count overrides", () => {
    const result = generateCode({ description: "200 ribbons" });

    expect(result.options).toMatchObject({
      count: EXPLICIT_FIREWORKS_SPLIT_COUNT,
      positionX: CENTER_PERCENT,
    });
    expect(result.options).not.toHaveProperty("spread");
    expect(result.options).not.toHaveProperty("gravity");
  });

  it("produces a generic template with core sections", () => {
    const match = matchBundle(
        extractKeywords("particle animation"),
        "particle animation",
      ),
      options = generateOptions(
        match,
        extractKeywords("particle animation"),
        "particle animation",
      );

    expect(options.particles).toMatchObject({
      number: expect.any(Object) as Record<string, unknown>,
      color: { value: "#ffffff" },
      shape: { type: "circle" },
      opacity: expect.any(Object) as Record<string, unknown>,
      size: expect.any(Object) as Record<string, unknown>,
      move: expect.any(Object) as Record<string, unknown>,
    });
    expect(options.background).toEqual({ color: "#000000" });
  });

  it.each([
    "particle animation count: 9007199254740993",
    "particle animation 9007199254740993",
  ])("keeps the generic default for unsafe counts in %s", (description) => {
    const lower = description.toLowerCase(),
      keywords = extractKeywords(lower),
      match = matchBundle(keywords, lower),
      options = generateOptions(match, keywords, lower);

    expect(options).toMatchObject({ particles: { number: { value: 80 } } });
  });

  it(
    "scans repeated year-reference candidates without rescanning description prefixes",
    () => {
      const description = `particle animation ${"for 2026 ".repeat(REPEATED_YEAR_CONTEXT_COUNT)}and 7`,
        lower = description.toLowerCase(),
        keywords = extractKeywords(lower),
        match = matchBundle(keywords, lower),
        options = generateOptions(match, keywords, lower);

      expect(options).toMatchObject({ particles: { number: { value: 7 } } });
    },
    YEAR_CONTEXT_SCANNER_TIMEOUT_MS,
  );

  it("applies color keyword overrides", () => {
    const result = generateCode({ description: "red particles floating" });

    expect((result.options.particles as Record<string, unknown>).paint).toEqual(
      {
        color: { value: "#ff0000" },
      },
    );
  });

  it("applies color keyword override to paint.color", () => {
    const result = generateCode({ description: "red particles floating" });

    expect(
      (result.options.particles as { paint: { color: { value: string } } })
        .paint.color,
    ).toEqual({
      value: "#ff0000",
    });
  });

  it("applies count and speed overrides", () => {
    const result = generateCode({ description: "200 slow particles moving" });

    expect(
      (result.options.particles as Record<string, unknown>).number,
    ).toEqual({
      value: EXPLICIT_FIREWORKS_SPLIT_COUNT,
      density: { enable: true },
    });

    expect(
      (
        (result.options.particles as Record<string, unknown>).move as Record<
          string,
          unknown
        >
      ).speed,
    ).toBe(1);
  });

  it("maps triangle descriptions to the polygon shape", () => {
    const plural = generateCode({ description: "triangles floating" }),
      singular = generateCode({ description: "a floating triangle" });

    expect((plural.options.particles as Record<string, unknown>).shape).toEqual(
      { type: "polygon" },
    );
    expect(
      (singular.options.particles as Record<string, unknown>).shape,
    ).toEqual({ type: "polygon" });
  });

  it("adds links and interactivity for interactive link descriptions", () => {
    const result = generateCode({
        description: "interactive stars in the background with links on hover",
        framework: "react",
        typescript: true,
      }),
      particles = result.options.particles as Record<string, unknown>;

    expect(particles.shape).toEqual({ type: "star" });
    expect(particles.links).toMatchObject({ enable: true, distance: 150 });
    const interactivity = result.options.interactivity as Record<
      string,
      unknown
    >;

    expect(
      (
        (interactivity.events as Record<string, unknown>).onHover as Record<
          string,
          unknown
        >
      ).mode,
    ).toBe("grab");
  });

  it("uses preset options for preset bundles", () => {
    const result = generateCode({ description: "snow falling" });

    expect(result.options).toEqual({ preset: "snow" });
  });
});

describe("framework codegen", () => {
  it("generates copy-pasteable confetti code for any framework", () => {
    const result = generateCode({
      description: "confetti",
      framework: "react",
    });

    expect(result.code).toContain(
      'import { createConfetti } from "@tsparticles/confetti"',
    );
    expect(result.code).toContain("await confetti(");
    expect(result.installPackages).toEqual([
      "@tsparticles/confetti",
      "@tsparticles/engine",
    ]);

    expect(result.notes[0]).toContain("explicitly supplied engine");
  });

  it("generates React code with the React wrapper", () => {
    const result = generateCode({
      description: "particle animation",
      framework: "react",
    });

    expect(result.code).toContain(
      'import Particles, { ParticlesProvider } from "@tsparticles/react"',
    );
    expect(result.code).toContain(
      "<ParticlesProvider engine={engine} init={init}>",
    );
    expect(result.code).toContain("export function ParticlesBackground()");
    expect(result.installPackages).toContain("@tsparticles/react");
    expect(result.installPackages).toContain("@tsparticles/engine");
  });

  it("generates Vue 3 code with the vue-particles component", () => {
    const result = generateCode({
      description: "particle animation",
      framework: "vue3",
    });

    expect(result.code).toContain("<vue-particles");
    expect(result.code).toContain('from "@tsparticles/vue3"');
    expect(result.installPackages).toContain("@tsparticles/vue3");
    expect(result.installPackages).toContain("@tsparticles/engine");
  });

  it("generates Svelte code with the Svelte wrapper", () => {
    const result = generateCode({
      description: "particle animation",
      framework: "svelte",
    });

    expect(result.code).toContain('from "@tsparticles/svelte"');
    expect(result.code).toContain("initParticlesEngine");
    expect(result.installPackages).toContain("@tsparticles/svelte");
    expect(result.installPackages).toContain("@tsparticles/engine");
  });

  it.each([false, true])(
    "generates a standalone Angular component with its module (typescript: %s)",
    (typescript) => {
      const result = generateCode({
        description: "particle animation",
        framework: "angular",
        typescript,
      });

      expect(result.code).toContain("@Component");
      expect(result.code).toContain("<ngx-particles");
      expect(result.code).toContain("standalone: true");
      expect(result.code).toContain("imports: [NgxParticlesModule]");
      expect(result.code).toContain(
        'import { NgParticlesService, NgxParticlesModule } from "@tsparticles/angular"',
      );
      expect(result.installPackages).toContain("@tsparticles/angular");
      expect(result.installPackages).toContain("@tsparticles/engine");
    },
  );

  it("emits TypeScript annotations when typescript: true", () => {
    const ts = generateCode({
      description: "particle animation",
      framework: "react",
      typescript: true,
    });

    expect(ts.code).toContain(
      'import type { Engine } from "@tsparticles/engine"',
    );
    expect(ts.code).toContain("(engine: Engine)");

    const js = generateCode({
      description: "particle animation",
      framework: "react",
      typescript: false,
    });

    expect(js.code).not.toContain("import type");
    expect(js.code).toContain("(engine)");
  });

  it("emits plain JavaScript Angular without type-only syntax", () => {
    const js = generateCode({
      description: "particle animation",
      framework: "angular",
      typescript: false,
    });

    expect(js.code).not.toContain("implements OnInit");
    expect(js.code).not.toContain("ISourceOptions");
    expect(js.code).toBeTruthy();
  });

  it("emits plain JavaScript Vue without TypeScript-only syntax", () => {
    const js = generateCode({
      description: "particle animation",
      framework: "vue3",
      typescript: false,
    });

    expect(js.code).toContain("function particlesLoaded(container) {");
    expect(js.code).not.toContain("container?: Container");
    expect(js.code).not.toContain(": void");
  });

  it("emits TypeScript Vue output with typed particlesLoaded", () => {
    const ts = generateCode({
      description: "particle animation",
      framework: "vue3",
      typescript: true,
    });

    expect(ts.code).toContain(
      'import type { Container, ISourceOptions } from "@tsparticles/engine"',
    );
    expect(ts.code).toContain("container?: Container");
  });

  it("emits TypeScript vanilla output when typescript: true", () => {
    const ts = generateCode({
      description: "particle animation",
      framework: "vanilla",
      typescript: true,
    });

    expect(ts.code).toContain(
      'import type { ISourceOptions } from "@tsparticles/engine"',
    );
    expect(ts.code).toContain("const options: ISourceOptions =");

    const js = generateCode({
      description: "particle animation",
      framework: "vanilla",
      typescript: false,
    });

    expect(js.code).not.toContain("import type");
  });

  it("emits TypeScript Svelte output when typescript: true", () => {
    const ts = generateCode({
      description: "particle animation",
      framework: "svelte",
      typescript: true,
    });

    expect(ts.code).toContain('<script lang="ts">');
    expect(ts.code).toContain(
      'import type { Engine, ISourceOptions } from "@tsparticles/engine"',
    );
    expect(ts.code).toContain("(engine: Engine)");

    const js = generateCode({
      description: "particle animation",
      framework: "svelte",
      typescript: false,
    });

    expect(js.code).toContain("<script>");
    expect(js.code).not.toContain("(engine: Engine)");
  });

  it("loads the preset loader for preset bundles in React", () => {
    const result = generateCode({
      description: "snow falling",
      framework: "react",
    });

    expect(result.code).toContain("loadSnowPreset");
    expect(result.code).toContain('from "@tsparticles/preset-snow"');
  });

  it("emits loader imports and calls for suggested packages outside the selected bundle", () => {
    const result = generateCode({
      description: "triangles floating",
      typescript: true,
    });

    expect(result.bundle).toBe("@tsparticles/basic");
    expect(result.installPackages).toContain("@tsparticles/shape-polygon");
    expect(result.code).toContain(
      'import { loadPolygonShape } from "@tsparticles/shape-polygon";',
    );
    expect(result.code).toContain("await loadPolygonShape(tsParticles);");
    expect(result.code).toContain(
      'import { loadBasic } from "@tsparticles/basic";',
    );
    expect(result.code).toContain("await loadBasic(tsParticles);");
  });

  it("emits extra loader imports and calls for every framework", () => {
    const engineVar = (framework: string): string =>
      framework === "vanilla" ? "tsParticles" : "engine";

    for (const framework of [
      "vanilla",
      "react",
      "vue3",
      "svelte",
      "angular",
    ] as const) {
      const result = generateCode({
        description: "triangles floating",
        framework,
      });

      expect(result.installPackages).toContain("@tsparticles/shape-polygon");
      expect(result.code).toContain(
        'import { loadPolygonShape } from "@tsparticles/shape-polygon"',
      );
      expect(result.code).toContain(
        `loadPolygonShape(${engineVar(framework)})`,
      );
    }
  });
});

describe("generateHtml and generateInstallCommand", () => {
  it("returns a container div for vanilla", () => {
    expect(
      generateHtml(
        "vanilla",
        matchBundle(extractKeywords("confetti"), "confetti"),
      ),
    ).toBe('<div id="tsparticles"></div>');
  });

  it("returns empty HTML for framework components", () => {
    const match = matchBundle(extractKeywords("confetti"), "confetti");

    expect(generateHtml("react", match)).toBe("");
  });

  it("builds a valid npm install command", () => {
    expect(generateInstallCommand(["@tsparticles/confetti"])).toBe(
      "npm install @tsparticles/confetti",
    );
    expect(
      generateInstallCommand([
        "@tsparticles/basic",
        "@tsparticles/preset-snow",
      ]),
    ).toBe("npm install @tsparticles/basic @tsparticles/preset-snow");
  });
});

describe("generateCode integration", () => {
  it("matches the plan's React interactive stars example", () => {
    const result = generateCode({
      description: "interactive stars in the background with links on hover",
      framework: "react",
      typescript: true,
    });

    expect(result.bundle).toBe("@tsparticles/slim");
    expect(result.loadFunction).toBe("loadSlim");
    expect(result.installPackages).toEqual([
      "@tsparticles/slim",
      "@tsparticles/engine",
      "@tsparticles/react",
    ]);
    expect(result.installCommand).toBe(
      "npm install @tsparticles/slim @tsparticles/engine @tsparticles/react",
    );
    expect(result.html).toBe("");
    expect(result.code).toContain("ParticlesBackground");
  });

  it("matches the plan's snow preset example packages", () => {
    const result = generateCode({ description: "snow falling gently" });

    expect(result.bundle).toBe("@tsparticles/basic");
    expect(result.loadFunction).toBe("loadBasic");
    expect(result.isAutoInitialized).toBeUndefined();
    expect(result.installPackages).toEqual([
      "@tsparticles/basic",
      "@tsparticles/engine",
      "@tsparticles/preset-snow",
    ]);
    expect(result.installCommand).toContain("@tsparticles/preset-snow");
    expect(result.html).toBe('<div id="tsparticles"></div>');
  });

  it("matches the plan's confetti example", () => {
    const result = generateCode({
      description: "confetti colorati che cadono dallo schermo",
    });

    expect(result.bundle).toBe("@tsparticles/confetti");
    expect(result.loadFunction).toBe("confetti");
    expect(result.isAutoInitialized).toBe(true);
    expect(result.installPackages).toEqual([
      "@tsparticles/confetti",
      "@tsparticles/engine",
    ]);
    expect(result.installCommand).toBe(
      "npm install @tsparticles/confetti @tsparticles/engine",
    );
    expect(result.code).toContain("await confetti(");
    expect(
      result.notes.some((n) => n.includes("explicitly supplied engine")),
    ).toBe(true);
  });

  it("does not crash on a whitespace-only description and falls back to slim", () => {
    const result = generateCode({ description: "   " });

    expect(result.bundle).toBe("@tsparticles/slim");

    expect(result.code.length).toBeGreaterThan(0);
    expect(
      result.notes.some((n) => n.includes("try being more specific")),
    ).toBe(true);
  });

  it("handles mixed language descriptions", () => {
    const result = generateCode({ description: "confetti italiani colorati" });

    expect(result.bundle).toBe("@tsparticles/confetti");
  });

  it("adds a note when the description conflicts across multiple effects", () => {
    const result = generateCode({
      description: "confetti and fireworks together",
    });

    expect(result.bundle).toBe("@tsparticles/confetti");
    expect(result.notes.some((n) => n.includes("@tsparticles/all"))).toBe(true);
  });

  it("produces valid code for every framework without throwing", () => {
    for (const framework of [
      "vanilla",
      "react",
      "vue3",
      "svelte",
      "angular",
    ] as const) {
      for (const typescript of [true, false]) {
        const result = generateCode({
          description: "white particles floating",
          framework,
          typescript,
        });

        expect(result.framework).toBe(framework);

        expect(result.code.length).toBeGreaterThan(0);

        expect(result.installPackages.length).toBeGreaterThan(0);
      }
    }
  });

  it("uses a framework wrapper package only for non-auto-initialized bundles", () => {
    const generic = generateCode({
      description: "particle animation",
      framework: "angular",
    });

    expect(generic.installPackages).toContain("@tsparticles/angular");

    const specialized = generateCode({
      description: "fireworks",
      framework: "angular",
    });

    expect(specialized.installPackages).toEqual([
      "@tsparticles/fireworks",
      "@tsparticles/engine",
    ]);
  });
});
