import { scanDomSymbols } from "./worker-dom-symbols.mjs";
import { deriveGraph } from "./worker-entry-graph.mjs";
import { validateResult } from "./worker-owner-result.mjs";
import { evaluateGate, findingId } from "./worker-waiver-gate.mjs";
import assert from "node:assert/strict";
import { mkdtempSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import { checkGolden, checkTableCells } from "./worker-audit-golden.mjs";
import { checkLedger } from "./worker-ledger-check.mjs";

test("the emitted golden column identifies a missing helper", () => {
  const dir = ".planning/handovers";
  const { findings, helpers } = JSON.parse(readFileSync(join(dir, "evidence/worker-audit/diagnostics.json")));
  const markdown = readFileSync(join(dir, "WORKER-PACKAGE-AUDIT.md"), "utf8");
  checkGolden(markdown, [...findings, ...helpers]);
  const missing = markdown.replace(/^\| motion \(plugin-motion\).*$/m, (line) =>
    line.replace("safeMatchMedia", "omitted"),
  );
  assert.throws(() => checkGolden(missing, [...findings, ...helpers]), /plugins\/motion safeMatchMedia DOM P/);
});

test("a clean package fails when either pass acquires a finding", () => {
  const dir = ".planning/handovers";
  const { findings, helpers } = JSON.parse(readFileSync(join(dir, "evidence/worker-audit/diagnostics.json")));
  const markdown = readFileSync(join(dir, "WORKER-PACKAGE-AUDIT.md"), "utf8");
  for (const diagnostic of [{}, { declarations: ["Document"] }]) {
    const extra = { file: "shapes/circle/src/CircleDrawer.ts", name: "Document", ...diagnostic };
    assert.throws(() => checkGolden(markdown, [...findings, ...helpers, extra]), /shapes\/circle .* clean/);
  }
});
test("reject empty or missing cells and identify the row and column", () => {
  assert.throws(() => checkTableCells("audit", "| a | b |\n| light |  |"), /empty column 2 in row .*light/);
  assert.throws(() => checkTableCells("audit", "| a | b |\n| text |"), /column 2 in row .*text/);
});

test("reconciliation rejects equal-sized swapped sets, membership drift and duplicates", (t) => {
  const dir = mkdtempSync(join(tmpdir(), "worker-ledger-test-"));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const files = ["package.json", "shapes/a/package.json", "sites/b/package.json", "sites/c/package.json"];
  for (const [i, file] of files.entries()) {
    const path = join(dir, file);
    mkdirSync(join(path, ".."), { recursive: true });
    writeFileSync(path, JSON.stringify({ name: "fixture-" + i, version: "1.0.0", private: true }));
  }
  writeFileSync(join(dir, "pnpm-workspace.yaml"), "packages:\n  - shapes/*\n  - sites/b\n");
  function table(file, body) {
    writeFileSync(join(dir, file), "<!-- worker-audit:start -->\n" + body + "\n<!-- worker-audit:end -->");
  }
  table("WORKER-PACKAGE-AUDIT.md", "## Shapes (1)\n| a (shape-a) | — | | — |");
  const baseline = "| root | workspace | . |\n| sites | workspace | b |\n| sites | nested | c |";
  const check = (rows) => {
    table("WORKER-WORKSPACE-LEDGER.md", rows);
    return checkLedger(dir, dir, files);
  };
  assert.equal(check(baseline).pnpmProjects, 3);
  assert.throws(
    () => check(baseline.replace("nested | c", "nested | d")),
    /Git manifests: .*"missing":\["sites\/c"\],"extra":\["sites\/d"\]/,
  );
  assert.throws(
    () => check(baseline.replace("workspace | b", "nested | b").replace("nested | c", "workspace | c")),
    /pnpm projects: .*"missing":\["sites\/b"\],"extra":\["sites\/c"\]/,
  );
  assert.throws(() => check(baseline + "\n| shapes | workspace | a |"), /Duplicate ledger path: shapes\/a/);
});

test("owner result schema rejects missing metadata and unsupported execution claims", () => {
  const valid = {
    fixtureId: "unit-only",
    revision: "a".repeat(40),
    findingIds: [],
    browser: "synthetic",
    version: "test",
    os: "test",
    runner: "schema unit test",
    hardware: { model: "synthetic", cpu: "synthetic", gpu: "synthetic", memory: "synthetic" },
    executed: false,
    results: [],
  };
  validateResult(valid);
  for (const key of Object.keys(valid)) {
    const copy = { ...valid };
    delete copy[key];
    assert.throws(() => validateResult(copy), new RegExp("missing " + key));
  }
  assert.throws(() => validateResult({ ...valid, executed: true }), /invalid length/);
  assert.throws(() => validateResult({ ...valid, results: [{ kind: "synthetic", pass: true }] }), /invalid length/);
});
test("gate fails proposed and stale entries; only a matching executed, passing receipt closes a finding", () => {
  const f = {
    package: "test/scene",
    symbol: "document",
    pass: "DOM",
    class: "H",
    file: "test/scene/src/index.ts",
    line: 1,
    column: 2,
  };
  const rev = "1".repeat(40);
  const w = {
    ...f,
    state: "host-assisted",
    reference: "BRIDGE §6",
    owner: "fixture",
    reason: "unit control",
    status: "confirmed",
    fixtureId: "synthetic-only",
  };
  const evidence = {
    fixtureId: w.fixtureId,
    browser: "synthetic",
    os: "test",
    version: "test",
    runner: "in-memory unit test",
    hardware: { model: "test", cpu: "test", gpu: "test", memory: "test" },
    executed: true,
    revision: rev,
    findingIds: [findingId(f)],
    results: [{ kind: "synthetic", pass: true }],
  };
  const run = (records, waivers, receipt = evidence) => evaluateGate(records, waivers, [f.package], rev, () => receipt);
  assert.equal(run([f], [w]).failed, false);
  assert.equal(run([f], [{ ...w, status: "proposed" }]).summary.unwaived, 1);
  assert.equal(run([], [w]).summary.stale, 1);
  assert.equal(run([{ ...f, package: "outside" }], []).failed, false);
  for (const patch of [
    { executed: false, results: [] },
    { fixtureId: "wrong" },
    { revision: "2".repeat(40) },
    { findingIds: [] },
    { results: [{ kind: "synthetic", pass: false }] },
  ])
    assert.equal(run([f], [w], { ...evidence, ...patch }).failed, true);
});

test("DOM propagation follows source overload implementations and literal-union index keys", (t) => {
  const temp = mkdtempSync(join(tmpdir(), "worker-dom-test-"));
  t.after(() => rmSync(temp, { recursive: true, force: true }));
  writeFileSync(
    join(temp, "fixture.ts"),
    `
    declare const element: Element, flag: boolean, unknownKey: string;
    function inspect(n: number): void;
    function inspect(n: string): void;
    function inspect(n: number | string) { element[flag ? "querySelectorAll" : "getBoundingClientRect"]; }
    function middle() { inspect(1); }
    function caller() { middle(); }
    function other() { element[unknownKey]; }
    declare function ambientOnly(): void;
    function unrelated() { ambientOnly(); }
  `,
  );
  const findings = scanDomSymbols(temp, [{ root: "fixture", source: ["fixture.ts"] }], {
    types: [],
    lib: ["lib.es2022.d.ts", "lib.webworker.d.ts"],
  });
  for (const [owner, label] of [
    ["inspect", "direct"],
    ["middle", "propagated"],
    ["caller", "propagated"],
  ]) {
    const site = findings.find((f) => f.owner === owner && f.label === label);
    for (const member of ["querySelectorAll", "getBoundingClientRect"])
      assert.ok(
        site?.declarations.some((d) => d.endsWith("." + member)),
        owner + ": " + member,
      );
  }
  assert.ok(!findings.some((f) => ["other", "unrelated"].includes(f.owner)));
});

test("profile discovery requires a loader-body registration and resolves imported callees by binding", (t) => {
  const temp = mkdtempSync(join(tmpdir(), "worker-graph-test-"));
  t.after(() => rmSync(temp, { recursive: true, force: true }));
  const files = {
    "bundles/eager": `import { loadThing, loadThing as run } from "one"; import * as api from "two";
      export function loadEager() { api.register(); run(); api.loadThing(); ({loadThing(){}}).loadThing(); }
      function shadow(loadThing: () => void) { loadThing(); }`,
    "bundles/lazy": `export function loadLazy() { return () => register(); } register();`,
    "plugins/one": "export function loadThing() {}",
    "plugins/two": "export function register() {}",
  };
  const packages = Object.entries(files).map(([root, code]) => {
    const file = root + "/src/index.ts";
    mkdirSync(join(temp, root, "src"), { recursive: true });
    writeFileSync(join(temp, file), code);
    return { root, dist: { name: root.split("/")[1] }, source: [file] };
  });
  const graph = deriveGraph(
    temp,
    packages,
    packages.map(({ root }) => ({ root, h: "", p: "" })),
  );
  assert.deepEqual(graph.profiles, ["bundles/eager"]);
  assert.deepEqual(
    graph.packages["bundles/eager"].calls.map((c) => c.dependency),
    ["plugins/two", "plugins/one", "plugins/two", undefined, undefined],
  );
});
