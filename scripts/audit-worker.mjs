import { deriveGraph } from "./worker-entry-graph.mjs";
import { evaluateGate, normalizeFindings } from "./worker-waiver-gate.mjs";
// Compile the named Git tree, independently of local dist and tsconfig ambient types.
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, matchesGlob, resolve } from "node:path";
import ts from "typescript";
import { scanDomSymbols } from "./worker-dom-symbols.mjs";
import {
  canonicalServiceControls,
  checkWaiverControl,
  checkGolden,
  checkTableCells,
  controls,
} from "./worker-audit-golden.mjs";
import { checkLedger } from "./worker-ledger-check.mjs";
import { gunzipSync } from "node:zlib";
import prettier from "prettier";

const revision = process.argv[2] ?? "79acabd0a3";
const git = (...args) => execFileSync("git", args, { encoding: "utf8", maxBuffer: 64 * 1024 * 1024 });
const commit = git("rev-parse", "--verify", revision + "^{commit}").trim();
const isBaseline = commit === git("rev-parse", "79acabd0a3^{commit}").trim();
const controlsOnly = process.argv.includes("--baseline-controls");
if (controlsOnly && (!isBaseline || process.argv.includes("--gate") || process.argv.includes("--check")))
  throw Error("Baseline controls run separately from target gates");
if (!isBaseline) execFileSync(process.execPath, [process.argv[1], "79acabd0a3", "--baseline-controls"]);
const files = git("ls-tree", "-r", "--name-only", commit).trimEnd().split("\n");
const roots = files
  .filter(
    (p) =>
      /^(bundles|effects|foundation|interactions|palettes|paths|plugins|presets|shapes|updaters|utils)\/.+\/package\.json$/.test(
        p,
      ) && !p.startsWith("utils/tests/"),
  )
  .map((p) => p.slice(0, -13));
const temp = mkdtempSync(join(tmpdir(), "tsp-worker-audit-"));
const docs = ".planning/handovers";
const read = (p) => readFileSync(p, "utf8");
const check = process.argv.includes("--check");
const findings = [];
const rows = [];
const details = process.argv.find((a) => a.startsWith("--details="))?.slice(10);

// Does the truth value of this expression guarantee that the global exists?
function proves(node, name, truth, checker, depth = 0) {
  if (depth > 12) return false;
  if (ts.isCallExpression(node) && ts.isIdentifier(node.expression) && !node.arguments.length) {
    const declaration = checker.getSymbolAtLocation(node.expression)?.valueDeclaration;
    if (
      declaration &&
      ts.isFunctionDeclaration(declaration) &&
      !declaration.parameters.length &&
      declaration.body?.statements.length === 1
    ) {
      const ret = declaration.body.statements[0];
      if (ts.isReturnStatement(ret) && ret.expression) return proves(ret.expression, name, truth, checker, depth + 1);
    }
  }
  if (ts.isParenthesizedExpression(node)) return proves(node.expression, name, truth, checker, depth + 1);
  if (ts.isPrefixUnaryExpression(node) && node.operator === ts.SyntaxKind.ExclamationToken)
    return proves(node.operand, name, !truth, checker, depth + 1);
  if (!ts.isBinaryExpression(node)) return false;
  const {
    left,
    right,
    operatorToken: { kind },
  } = node;
  if (kind === ts.SyntaxKind.AmpersandAmpersandToken || kind === ts.SyntaxKind.BarBarToken) {
    const a = proves(left, name, truth, checker, depth + 1),
      b = proves(right, name, truth, checker, depth + 1);
    return (kind === ts.SyntaxKind.AmpersandAmpersandToken) === truth ? a || b : a && b;
  }
  const eq = [ts.SyntaxKind.EqualsEqualsEqualsToken, ts.SyntaxKind.EqualsEqualsToken].includes(kind);
  if (!eq && ![ts.SyntaxKind.ExclamationEqualsEqualsToken, ts.SyntaxKind.ExclamationEqualsToken].includes(kind))
    return false;
  const operand = ts.isTypeOfExpression(left) ? left : right,
    value = operand === left ? right : left;
  if (!ts.isTypeOfExpression(operand) || operand.expression.getText() !== name || !ts.isStringLiteral(value))
    return false;
  return value.text === "undefined" ? eq !== truth : eq === truth;
}
function exits(node) {
  if (ts.isBlock(node)) return !!node.statements.length && exits(node.statements.at(-1));
  return ts.isReturnStatement(node) || ts.isThrowStatement(node);
}
function classification(token, name, checker) {
  for (let n = token; n.parent; n = n.parent) {
    const p = n.parent;
    if (ts.isTypeNode(p)) return "type";
    if (ts.isTypeOfExpression(p) && p.expression === token) return "guarded";
    if (ts.isFunctionLike(p)) break;
    if (ts.isIfStatement(p) || ts.isConditionalExpression(p)) {
      if (n === (p.thenStatement ?? p.whenTrue) && proves(p.expression ?? p.condition, name, true, checker))
        return "guarded";
      if (n === (p.elseStatement ?? p.whenFalse) && proves(p.expression ?? p.condition, name, false, checker))
        return "guarded";
    }
    if (ts.isBinaryExpression(p) && n === p.right) {
      const k = p.operatorToken.kind;
      if (
        (k === ts.SyntaxKind.AmpersandAmpersandToken || k === ts.SyntaxKind.BarBarToken) &&
        proves(p.left, name, k === ts.SyntaxKind.AmpersandAmpersandToken, checker)
      )
        return "guarded";
    }
    if (ts.isBlock(p)) {
      for (const s of p.statements) {
        if (s === n) break;
        if (ts.isIfStatement(s) && exits(s.thenStatement) && proves(s.expression, name, false, checker))
          return "guarded";
      }
    }
  }
  return "unguarded";
}
const prepared = new Map();
async function generated(file, table) {
  checkTableCells(file, table);
  const path = join(docs, file),
    old = read(path);
  const begin = "<!-- worker-audit:start -->",
    end = "<!-- worker-audit:end -->";
  const first = old.indexOf(begin),
    last = old.indexOf(end);
  if (first < 0 || last < first) throw Error("Missing generation markers: " + path);
  if (check) checkTableCells(file, old.slice(first + begin.length, last));
  const next = await prettier.format(old.slice(0, first) + begin + "\n\n" + table.trim() + "\n\n" + old.slice(last), {
    parser: "markdown",
  });
  if (check && next !== old) throw Error("Stale generated table: " + path);
  prepared.set(path, next);
}
async function audit() {
  const archive = join(temp, "source.tar");
  execFileSync("git", [
    "archive",
    "-o",
    archive,
    commit,
    ...new Set([
      ...roots.map((r) => r.split("/")[0]),
      "pnpm-workspace.yaml",
      ...files.filter((f) => /(^|\/)package\.json$/.test(f) && !roots.some((r) => f.startsWith(r + "/"))),
    ]),
  ]);
  execFileSync("tar", ["-xf", archive, "-C", temp]);
  const paths = {},
    packages = [];
  for (const root of roots) {
    const manifest = JSON.parse(read(join(temp, root, "package.json")));
    const dist = files.includes(root + "/package.dist.json")
      ? JSON.parse(read(join(temp, root, "package.dist.json")))
      : manifest;
    const source = files.filter(
      (f) =>
        f.startsWith(root + "/src/") &&
        /\.tsx?$/.test(f) &&
        !/(?:\.test|\.spec)\.tsx?$/.test(f) &&
        !f.includes("/__tests__/"),
    );
    if (!source.length) throw Error("Missing production sources: " + root);
    for (const [sub, entry] of Object.entries(dist.exports ?? {})) {
      const target = entry.types ?? entry.import ?? entry;
      if (typeof target !== "string" || !/(\.d\.ts|\.js)$/.test(target)) continue;
      const src = root + "/src/" + target.replace(/^\.\/(types|esm|browser)\//, "").replace(/(?:\.d\.ts|\.js)$/, ".ts");
      if (files.includes(src)) paths[manifest.name + (sub === "." ? "" : sub.slice(1))] = [join(temp, src)];
    }
    paths[manifest.name] ??= [join(temp, root, "src/index.ts")];
    packages.push({ root, source, dist });
  }
  const options = {
    lib: ["lib.es2022.d.ts", "lib.webworker.d.ts"],
    types: [],
    strict: true,
    noEmit: true,
    skipLibCheck: false,
    module: ts.ModuleKind.ESNext,
    moduleResolution: ts.ModuleResolutionKind.Bundler,
    target: ts.ScriptTarget.ES2022,
    resolveJsonModule: true,
    paths,
  };
  const helpers = scanDomSymbols(temp, packages, options);
  const byPackage = Map.groupBy(helpers, (e) => e.root);
  const host = ts.createCompilerHost(options, true),
    base = host.getSourceFile.bind(host),
    cache = new Map();
  host.getSourceFile = (path, ...args) => {
    if (!cache.has(path)) cache.set(path, base(path, ...args));
    return cache.get(path);
  };
  const dom = ts.createSourceFile(
    "dom.d.ts",
    read(join(ts.getDefaultLibFilePath(options), "../lib.dom.d.ts")),
    ts.ScriptTarget.Latest,
    true,
  );
  const domNames = new Set();
  for (const st of dom.statements) {
    if (st.name) domNames.add(st.name.getText());
    if (ts.isVariableStatement(st)) for (const d of st.declarationList.declarations) domNames.add(d.name.getText());
  }
  for (const { root, source, dist } of packages) {
    const program = ts.createProgram(
      source.map((p) => join(temp, p)),
      options,
      host,
    );
    if (program.getSourceFiles().some((s) => /\/lib\.dom(?:\.|\/)/.test(s.fileName)))
      throw Error("DOM library leaked into " + root);
    const setupErrors = [...program.getOptionsDiagnostics(), ...program.getGlobalDiagnostics()];
    if (setupErrors.length)
      throw Error(root + ": " + setupErrors.map((d) => ts.flattenDiagnosticMessageText(d.messageText, " ")).join("\n"));
    const own = [];
    for (const p of source) {
      const sf = program.getSourceFile(join(temp, p));
      for (const d of [...program.getSyntacticDiagnostics(sf), ...program.getSemanticDiagnostics(sf)]) {
        const token = ts.getTokenAtPosition(sf, d.start ?? 0),
          name = token.getText(sf);
        const pos = sf.getLineAndCharacterOfPosition(d.start ?? 0);
        const label = domNames.has(name) ? classification(token, name, program.getTypeChecker()) : "other";
        const entry = {
          file: p,
          line: pos.line + 1,
          column: pos.character + 1,
          code: d.code,
          label,
          name,
          message: ts.flattenDiagnosticMessageText(d.messageText, " "),
        };
        own.push(entry);
        findings.push(entry);
      }
    }
    const summary = [];
    for (const [key, short] of [
      ["unguarded", "U"],
      ["guarded", "G"],
      ["type", "T"],
    ]) {
      const names = [...new Set(own.filter((e) => e.label === key).map((e) => e.name))].sort();
      if (names.length) summary.push(short + "=" + names.join(","));
    }
    const other = own.filter((e) => e.label === "other");
    if (other.length) summary.push("other=" + other.length);
    const entry = read(join(temp, root, "src/index.ts"));
    const alias = entry.match(/\b(?:presetNames?|paletteName)\s*=\s*(\[[^\]]+\]|"[^"]+")/);
    const ids = alias ? [...alias[1].matchAll(/"([^"]+)"/g)].map((m) => m[1]).join(",") : "";
    const extras = Object.keys(dist.exports ?? {}).filter((k) => ![".", "./lazy", "./package.json"].includes(k));
    const imports = root.startsWith("presets/")
      ? [
          ...new Set(
            [...entry.matchAll(/import (?!type\b)[^;]+?from "(@tsparticles\/[^"]+|tsparticles)"/g)].map((m) => m[1]),
          ),
        ].sort()
      : [];
    const records = byPackage.get(root) ?? [];
    const direct = records.filter((e) => e.label === "direct" && e.display.length);
    const via = records.filter((e) => e.label === "propagated" && e.display.length);
    rows.push({
      root,
      name: dist.name,
      summary: summary.join("; ") || "—",
      h: [...new Set(direct.flatMap((e) => e.display))].sort().join(","),
      p: [...new Set(via.map((e) => e.name))].sort().join(","),
      before: own.length,
      hSites: direct.length,
      pSites: via.length,
      meta: [ids, ...extras, ...imports].filter(Boolean).join(",") || "—",
    });
  }
  const control = findings.find(
    (e) => e.file.endsWith("/Retina.ts") && e.name === "devicePixelRatio" && e.label === "unguarded",
  );
  const graph = deriveGraph(temp, packages, rows);
  checkWaiverControl();
  for (const row of rows) row.requires = graph.packages[row.root].requires.join(",");
  const groups = Map.groupBy(rows, (r) => r.root.split("/")[0]);
  const sections = [];
  for (const [group, items] of groups) {
    sections.push(
      "## " + group[0].toUpperCase() + group.slice(1) + " (" + items.length + ")",
      "",
      "<!-- prettier-ignore -->",
      "| Directory (published name; @tsparticles/ omitted) under `" +
        group +
        "/` | Compiler triage | H (DOM-only) | P (propagated) | R (requires) | Registered IDs / extra exports / direct preset imports |",
      "| --- | --- | --- | --- | --- | --- |",
    );
    // Collapse identical test families, retaining one explicit key for every package.
    const buckets = Map.groupBy(items, (r) =>
      group === "palettes" ? r.root.split("/")[1] + ":" + r.summary + ":" + r.h + ":" + r.p + ":" + r.requires : r.root,
    );
    for (const batch of buckets.values()) {
      const labels = batch.map((r) => {
        const dir = r.root.slice(group.length + 1),
          name = r.name.replace(/^@tsparticles\//, "");
        return dir + " (" + name + ")";
      });
      const meta = batch.length === 1 ? batch[0].meta : batch.map((r) => r.meta).join(", ");
      sections.push(
        "| " +
          labels.join(", ") +
          " | " +
          batch[0].summary +
          " | " +
          (batch[0].h ? "H=" + batch[0].h : "—") +
          " | " +
          (batch[0].p ? "P=" + batch[0].p : "—") +
          " | " +
          (batch[0].requires ? "R=" + batch[0].requires : "—") +
          " | " +
          meta +
          " |",
      );
    }
    sections.push("");
  }
  const generatedAudit = sections.join("\n");
  checkTableCells("WORKER-PACKAGE-AUDIT.md", generatedAudit);
  if (isBaseline) canonicalServiceControls(generatedAudit);
  if (isBaseline) checkGolden(generatedAudit, [...findings, ...helpers]);
  if (controlsOnly) return;
  const records = normalizeFindings(rows, findings, helpers);
  const waivers = JSON.parse(read("scripts/worker-audit-waivers.json"));
  const gate = evaluateGate(records, waivers, graph.members, commit, (id) =>
    JSON.parse(read(join(docs, "evidence/worker-audit/owner-results", encodeURIComponent(id) + ".json"))),
  );

  if (check) {
    const saved =
      read(join(docs, "WORKER-PACKAGE-AUDIT.md"))
        .split("<!-- worker-audit:start -->")[1]
        ?.split("<!-- worker-audit:end -->")[0] ?? "";
    checkTableCells("WORKER-PACKAGE-AUDIT.md", saved);
    if (isBaseline) canonicalServiceControls(saved);
    if (isBaseline) checkGolden(saved, [...findings, ...helpers]);
  }
  await generated("WORKER-PACKAGE-AUDIT.md", sections.join("\n"));
  const remaining = files.filter((f) => /(^|\/)package\.json$/.test(f) && !roots.includes(f.slice(0, -13)));
  const globs = [
    ...git("show", commit + ":pnpm-workspace.yaml")
      .split("allowBuilds:")[0]
      .matchAll(/^  - (\S+)$/gm),
  ].map((m) => m[1]);
  if (!globs.length) throw Error("Missing workspace globs");
  const membership = (f) =>
    f === "package.json" || globs.some((g) => matchesGlob(f.slice(0, -13), g)) ? "workspace" : "nested";
  if (roots.some((r) => membership(r + "/package.json") !== "workspace")) throw Error("Unexpected nested runtime root");
  const byGroup = Map.groupBy(remaining, (f) => membership(f) + ":" + f.split("/")[0]);
  await generated(
    "WORKER-WORKSPACE-LEDGER.md",
    [
      "<!-- prettier-ignore -->",
      "| Directory | Membership | Remaining manifest directories (relative to directory) |",
      "| --- | --- | --- |",
      ...[...byGroup].map(([key, fs]) => {
        const [membership, group] = key.split(":");
        return (
          "| " +
          (group === "package.json" ? "root" : group) +
          " | " +
          membership +
          " | " +
          fs.map((f) => (f === "package.json" ? "." : f.slice(group.length + 1, -13) || ".")).join(", ") +
          " |"
        );
      }),
    ].join("\n"),
  );
  // One receipt per suite and owner run; result kinds distinguish aliases, branches and races.
  const suiteIds = [
    ...roots,
    ...remaining.map((f) => (f === "package.json" ? "workspace-root" : f.slice(0, -13))),
    "SVG-1",
    "E7",
    "layout-Retina",
    "input-F1-F5",
    "bridge-C1-H1",
    "bridge-races",
    "bridge-traces",
    "source-forms",
    "fallback-preflight",
    "ownership-12.3",
    "topology-9",
    "installed-profiles",
    "combined-E3",
    "configs-catalog",
  ];
  const slots = suiteIds.sort().map((suite) => ({
    suite,
    status: "awaiting owner run",
    expected: "owner-results/" + encodeURIComponent(suite) + "%40<RUN>.json",
  }));
  const slotPath = join(docs, "evidence/worker-audit/owner-slots.json");
  const slotsJson = JSON.stringify(slots, null, 2) + "\n";
  if (check && read(slotPath) !== slotsJson) throw Error("Stale owner evidence slots");
  prepared.set(slotPath, slotsJson);
  const reconciliation = checkLedger(docs, temp, files, prepared);
  const previous = JSON.parse(gunzipSync(readFileSync(join(docs, "evidence/worker-audit/pass2-diagnostics.json.gz"))));
  const historical = Map.groupBy(previous.helpers, (e) => e.root);
  const comparable = previous.commit === commit && previous.typescript === ts.version;
  const counts = rows.map((r) => {
    const past = comparable ? previous.counts.find((c) => c.root === r.root) : undefined;
    const old = past?.added;
    if (comparable && old === undefined) throw Error("Missing historical count: " + r.root);
    return {
      root: r.root,
      worker: r.before,
      previousH: old,
      previousHNames: comparable ? new Set((historical.get(r.root) ?? []).map((e) => e.name)).size : undefined,
      previousP: past?.pSites ?? null,
      previousPNames: past?.pNames ?? null,
      hSites: r.hSites,
      pSites: r.pSites,
      hNames: r.h ? r.h.split(",").length : 0,
      pNames: r.p ? r.p.split(",").length : 0,
    };
  });
  const grouped = Map.groupBy(counts, (r) =>
    [
      r.worker,
      r.previousH === undefined ? "—" : r.previousHNames + "/" + r.previousH,
      r.previousP === null || r.previousPNames === null ? "—" : r.previousPNames + "/" + r.previousP,
      r.hNames + "/" + r.hSites,
      r.pNames + "/" + r.pSites,
    ].join(" | "),
  );
  await generated(
    "CHANGES.md",
    [
      "<!-- prettier-ignore -->",
      "| Worker TS | Previous mixed H | Previous P | Current H | Current P | Runtime package directories |",
      "| --- | --- | --- | --- | --- | --- |",
      ...[...grouped].map(([key, group]) => "| " + key + " | " + group.map((r) => r.root).join(", ") + " |"),
    ].join("\n"),
  );
  if (process.argv.includes("--gate") && gate.failed) process.exitCode = 1;
  if (details)
    prepared.set(
      resolve(details),
      JSON.stringify(
        {
          commit,
          typescript: ts.version,
          reconciliation,
          counts,
          graph,
          waiverFindings: gate.dispositions,
          waiverGate: gate.summary,
          invalidWaiverEvidence: gate.invalidEvidence,
          findings,
          helpers,
        },
        null,
        2,
      ) + "\n",
    );
  if (check && details && read(resolve(details)) !== prepared.get(resolve(details)))
    throw Error("Stale diagnostics: " + details);
  if (!check) for (const [path, content] of prepared) writeFileSync(path, content);
  console.log(
    JSON.stringify(
      {
        commit,
        typescript: ts.version,
        packages: rows.length,
        manifests: remaining.length + rows.length,
        diagnostics: findings.length,
        hSites: counts.reduce((sum, r) => sum + r.hSites, 0),
        pSites: counts.reduce((sum, r) => sum + r.pSites, 0),
        controlsPassed: controls.length + 7,
        profileRoots: graph.profiles,
        graphPackages: graph.members.length,
        waiverGate: gate.summary,
        invalidWaiverEvidence: gate.invalidEvidence,
        reconciliation,
        control,
      },
      null,
      2,
    ),
  );
}
try {
  await audit();
} finally {
  rmSync(temp, { recursive: true, force: true });
}
