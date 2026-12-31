import { validateResult } from "./worker-owner-result.mjs";

export function findingId(f) {
  return JSON.stringify([f.package, f.file, f.line, f.column, f.pass, f.class, f.symbol, f.code ?? null]);
}
export function normalizeFindings(rows, findings, helpers) {
  const roots = new Set(rows.map((r) => r.root));
  return [...findings, ...helpers].map((e) => {
    const pkg = e.root ?? e.file.split("/src/")[0];
    if (!roots.has(pkg)) throw Error("Unknown finding root: " + e.file);
    return {
      package: pkg,
      symbol: e.name,
      pass: e.declarations ? "DOM" : "worker-only",
      class: { unguarded: "U", guarded: "G", type: "T", direct: "H", propagated: "P", other: "other" }[e.label],
      file: e.file,
      line: e.line,
      column: e.column,
      code: e.code,
    };
  });
}
export function evaluateGate(records, waivers, members, revision, readFixture) {
  const graph = new Set(members),
    all = new Set(records.map(findingId)),
    seen = new Set(),
    confirmed = new Set();
  const inside = records.filter((f) => graph.has(f.package));
  const summary = {
    inGraph: inside.length,
    confirmed: 0,
    proposed: 0,
    unwaived: 0,
    stale: 0,
    outsideGraph: records.length - inside.length,
  };
  const invalidEvidence = [];
  for (const w of waivers) {
    const id = findingId(w);
    if (
      ![w.package, w.file, w.symbol].every((x) => typeof x === "string" && x.trim()) ||
      !Number.isInteger(w.line) ||
      w.line < 1 ||
      !Number.isInteger(w.column) ||
      w.column < 1 ||
      (w.pass === "DOM"
        ? !["H", "P"].includes(w.class)
        : w.pass !== "worker-only" || !["U", "G", "T"].includes(w.class))
    )
      throw Error("Invalid finding key " + id);
    if (seen.has(id)) throw Error("Duplicate waiver " + id);
    seen.add(id);
    if (
      !["U", "G", "T", "H", "P"].includes(w.class) ||
      !["host-assisted", "main-thread-by-design"].includes(w.state) ||
      !["proposed", "confirmed"].includes(w.status) ||
      ![w.reference, w.owner, w.reason].every((x) => typeof x === "string" && x.trim())
    )
      throw Error("Invalid waiver " + id);
    const inGraph = graph.has(w.package);
    if (!all.has(id)) {
      if (inGraph) summary.stale++;
      continue;
    }
    if (w.status === "proposed") {
      if (inGraph) summary.proposed++;
      continue;
    }
    try {
      if (!w.fixtureId) throw Error("missing fixtureId");
      const evidence = validateResult(readFixture(w.fixtureId));
      if (
        !evidence.executed ||
        evidence.fixtureId !== w.fixtureId ||
        evidence.revision !== revision ||
        !evidence.findingIds?.includes(id) ||
        !evidence.results.every((r) => r.pass)
      )
        throw Error("fixture did not prove this finding");
    } catch (error) {
      invalidEvidence.push({ id, inGraph, reason: String(error) });
      continue;
    }
    confirmed.add(id);
  }
  summary.confirmed = inside.filter((f) => confirmed.has(findingId(f))).length;
  summary.unwaived = summary.inGraph - summary.confirmed;
  const proposals = new Set(waivers.filter((w) => w.status === "proposed").map(findingId));
  const dispositions = records.map((f) => {
    const id = findingId(f);
    return {
      id,
      inGraph: graph.has(f.package),
      status: confirmed.has(id) ? "confirmed" : proposals.has(id) ? "proposed" : "unwaived",
    };
  });
  return { summary, invalidEvidence, dispositions, failed: !!(summary.unwaived || summary.stale || summary.proposed) };
}
