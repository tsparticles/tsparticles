import { evaluateGate } from "./worker-waiver-gate.mjs";
// Controls pinned to 79acabd0a3: [package directory, symbol, compiler pass, expected class, optional source constraints].
export const controls = [
  [
    "foundation/engine",
    "devicePixelRatio",
    "worker-only",
    "U",
    { file: "/Retina.ts", line: 28, column: 46, code: 2304 },
  ],
  ["foundation/core", "Document", "worker-only", "T", { file: "/Environment.ts", line: 2 }],
  ["foundation/core", "document", "worker-only", "U", { file: "/Environment.ts", line: 3 }],
  ["foundation/core", "matchMedia", "worker-only", "G", { file: "/Environment.ts", line: 8 }],
  ["foundation/core", "matchMedia", "worker-only", "G", { file: "/Environment.ts", line: 12 }],
  ["foundation/engine", "matchMedia", "worker-only", "G", { file: "/Utils.ts", line: 50 }],
  ["plugins/emitters", "getElementById", "DOM", "H"],
  ["plugins/emitters", "getBoundingClientRect", "DOM", "H"],
  ["plugins/emitters", "safeDocument", "DOM", "P"],
  ["shapes/text", "loadFont", "DOM", "P"],
  ["plugins/motion", "safeMatchMedia", "DOM", "P"],
  ["plugins/themes", "safeMatchMedia", "DOM", "P"],
  ["interactions/external/bounce", "querySelectorAll", "DOM", "H"],
  ["plugins/zoom", "getBoundingClientRect", "DOM", "H"],
  [
    "plugins/interactivity",
    "addEventListener",
    "DOM",
    "shared spelling",
    { file: "/InteractivityEventListeners.ts", line: 35, owner: "manageListener" },
  ],
  [
    "plugins/interactivity",
    "document",
    "DOM",
    "H",
    { file: "/InteractivityEventListeners.ts", line: 245, argumentOf: "manageListener" },
  ],
  ["shapes/image", "Image", "worker-only", "U"],
  ["*", "AbortController", "DOM", "shared constructor"],
  ["*", "OffscreenCanvas", "DOM", "shared constructor"],
  ...["shapes/circle", "plugins/colors/hex"].flatMap((root) =>
    ["worker-only", "DOM"].map((pass) => [root, "*", pass, "clean"]),
  ),
];
export function checkGolden(markdown, findings) {
  const labels = { U: "unguarded", G: "guarded", T: "type", H: "direct", P: "propagated" };
  for (const [root, symbol, pass, expected, location = {}] of controls) {
    const [family, ...parts] = root.split("/");
    const section = markdown.split(/^## /m).find((s) => s.toLowerCase().startsWith(family + " ("));
    const row = section?.split("\n").find((s) => s.startsWith("| " + parts.join("/") + " ("));
    const fail = () => {
      throw Error("Failed control: " + [root, symbol, pass, expected].join(" "));
    };
    if (!row && root !== "*") fail();
    const cells = (row ?? "").split("|").map((s) => s.trim());
    const own = findings.filter(
      (e) => (root === "*" || e.file.startsWith(root + "/")) && (pass === "DOM") === !!e.declarations,
    );
    const list = (i, tag) => (cells[i]?.split("; ").find((s) => s.startsWith(tag + "=")) ?? "").slice(2).split(",");
    if (expected === "clean") {
      if (own.length || (pass === "DOM" ? cells[3] !== "—" || cells[4] !== "—" : cells[2] !== "—")) fail();
      continue;
    }
    if (expected === "shared constructor") {
      if (own.some((e) => e.declarations.includes(symbol + ".__new"))) fail();
      continue;
    }
    const matches = own.filter((e) =>
      Object.entries(location).every(([k, v]) => (k === "file" ? e.file.endsWith(v) : e[k] === v)),
    );
    if (expected === "shared spelling") {
      if (
        list(3, "H").includes(symbol) ||
        !matches.some(
          (e) =>
            e.label === "direct" &&
            e.name === symbol &&
            !e.display.length &&
            e.declarations.includes("HTMLElement.addEventListener"),
        )
      )
        fail();
    } else if (
      !list(expected === "H" ? 3 : expected === "P" ? 4 : 2, expected).includes(symbol) ||
      !matches.some(
        (e) => e.label === labels[expected] && (expected === "H" ? e.display.includes(symbol) : e.name === symbol),
      )
    )
      fail();
  }
}
export function checkTableCells(file, table) {
  let width;
  for (const row of table.split("\n")) {
    if (!row.startsWith("|")) {
      width = undefined;
      continue;
    }
    const cells = row.slice(1).replace(/\|$/, "").split("|");
    width ??= cells.length;
    if (cells.length !== width)
      throw Error(file + ": unexpected column " + (Math.min(width, cells.length) + 1) + " in row " + row);
    const empty = cells.findIndex((s) => !s.trim());
    if (empty >= 0) throw Error(file + ": empty column " + (empty + 1) + " in row " + row);
  }
}

export function canonicalServiceControls(markdown) {
  for (const [directory, name, required] of [
    ["external/attract", "interaction-external-attract", true],
    ["external/grab", "interaction-external-grab", true],
    ["light", "interaction-light", true],
    ["infection", "plugin-infection", true],
    ["circle", "shape-circle", false],
    ["colors/hex", "plugin-hex-color", false],
  ]) {
    const row = markdown.split("\n").find((s) => s.startsWith("| " + directory + " (" + name + ") |"));
    const cell = row?.split("|")[5]?.trim();
    if (required ? !cell?.replace(/^R=/, "").split(",").includes("input") : cell !== "—")
      throw Error("Failed R control: " + name);
  }
}
export function checkWaiverControl() {
  const f = {
    package: "test/scene",
    file: "test/scene/src/index.ts",
    line: 1,
    column: 1,
    symbol: "document",
    pass: "DOM",
    class: "H",
  };
  let fixtureRead = false;
  const result = evaluateGate(
    [f],
    [{ ...f, state: "host-assisted", reference: "BRIDGE §6", owner: "fixture", reason: "control", status: "proposed" }],
    [f.package],
    "test",
    () => {
      fixtureRead = true;
    },
  );
  if (fixtureRead) throw Error("Proposed waiver read a fixture");
  if (!result.failed || result.summary.unwaived !== 1 || result.summary.proposed !== 1)
    throw Error("Failed proposed waiver control");
}
