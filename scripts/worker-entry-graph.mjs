import { readFileSync } from "node:fs";
import { join } from "node:path";
import ts from "typescript";

const mapping = JSON.parse(readFileSync(new URL("./worker-service-map.json", import.meta.url)));
export function deriveGraph(temp, packages, rows) {
  const program = ts.createProgram(
    packages.flatMap((p) => p.source.map((f) => join(temp, f))),
    {
      noLib: true,
      noResolve: true,
      types: [],
    },
  );
  const checker = program.getTypeChecker();
  const names = new Map(packages.map((p) => [p.dist.name, p.root]));
  const graph = {},
    profiles = [];
  for (const { root, dist, source } of packages) {
    const deps = [
      ...new Set(
        Object.keys({ ...dist.dependencies, ...dist.peerDependencies, ...dist.optionalDependencies })
          .map((n) => names.get(n))
          .filter(Boolean),
      ),
    ].sort();
    const calls = [];
    for (const file of source.filter((f) => !f.endsWith(".d.ts"))) {
      const sf = program.getSourceFile(join(temp, file));
      const imports = new Map();
      const eagerRegistrations = new Set();
      for (const s of sf.statements)
        if (ts.isImportDeclaration(s) && s.importClause && !s.importClause.isTypeOnly) {
          const bindings = s.importClause.namedBindings;
          const bind = (id, name) =>
            imports.set(checker.getSymbolAtLocation(id), { from: s.moduleSpecifier.text, name });
          if (s.importClause.name) bind(s.importClause.name);
          if (bindings && ts.isNamespaceImport(bindings)) bind(bindings.name);
          if (bindings && ts.isNamedImports(bindings))
            for (const e of bindings.elements) if (!e.isTypeOnly) bind(e.name, (e.propertyName ?? e.name).text);
        }
      function visit(n) {
        if (ts.isCallExpression(n)) {
          const callee = n.expression;
          const member = ts.isPropertyAccessExpression(callee);
          let receiver = member ? callee.expression : callee;
          while (ts.isPropertyAccessExpression(receiver)) receiver = receiver.expression;
          const binding = ts.isIdentifier(receiver) ? imports.get(checker.getSymbolAtLocation(receiver)) : undefined;
          const id = member ? callee.name.text : ts.isIdentifier(callee) ? (binding?.name ?? callee.text) : "";
          if (/^(load[A-Z]|ensure[A-Z]|addInteractor$|addPlugin$|register$)/.test(id)) {
            const spec = binding?.from;
            if (id === "register") {
              const loader = ts.findAncestor(n, ts.isFunctionLike);
              if (loader?.body && ts.findAncestor(n, (ancestor) => ancestor === loader.body))
                eagerRegistrations.add(loader);
            }
            calls.push({
              file,
              line: sf.getLineAndCharacterOfPosition(n.getStart(sf)).line + 1,
              call: id,
              from: spec,
              dependency:
                spec && names.get(spec.startsWith("@") ? spec.split("/").slice(0, 2).join("/") : spec.split("/")[0]),
              parallel: !!ts.findAncestor(
                n,
                (p) => ts.isCallExpression(p) && p.expression.getText(sf) === "Promise.all",
              ),
            });
          }
        }
        ts.forEachChild(n, visit);
      }
      visit(sf);
      if (
        root.startsWith("bundles/") &&
        file === root + "/src/index.ts" &&
        sf.statements.some(
          (s) =>
            ts.isFunctionDeclaration(s) &&
            s.modifiers?.some((m) => m.kind === ts.SyntaxKind.ExportKeyword) &&
            /^load[A-Z]/.test(s.name?.text) &&
            eagerRegistrations.has(s),
        )
      )
        profiles.push(root);
    }
    const row = rows.find((r) => r.root === root);
    const symbols = new Set([row.h, row.p].flatMap((x) => x.split(",")));
    const ownServices = Object.entries(mapping[root] ?? {})
      .filter(([, keys]) => keys.some((k) => symbols.has(k)))
      .map(([k]) => k);
    graph[root] = { deps, calls, ownServices };
  }
  const shippedProfiles = packages
    .filter((p) =>
      Object.keys(p.dist.exports ?? {}).some((key) => key === "./worker-profile" || key.endsWith("/worker-profile")),
    )
    .map((p) => p.root);
  if (shippedProfiles.length) profiles.splice(0, profiles.length, ...shippedProfiles);
  if (!profiles.length) throw Error("No bundle registration profiles discovered");
  function reachable(roots, includeCalls = true) {
    const seen = new Set(),
      pending = [...roots];
    while (pending.length) {
      const root = pending.pop();
      if (seen.has(root)) continue;
      seen.add(root);
      pending.push(
        ...graph[root].deps,
        ...(includeCalls ? graph[root].calls.map((c) => c.dependency).filter(Boolean) : []),
      );
    }
    return seen;
  }
  for (const [root, g] of Object.entries(graph)) {
    const deps = reachable(g.deps, false);
    deps.delete(root);
    g.requires = [...new Set([...deps].flatMap((d) => graph[d].ownServices))].sort();
  }
  return {
    basis: shippedProfiles.length
      ? "published worker-profile export owners"
      : "projected from exported eager bundle registration functions; no published worker-profile entry",
    directConsumersOfFindings: Object.fromEntries(
      rows
        .filter((r) => r.h || r.p)
        .map((r) => [r.root, Object.keys(graph).filter((k) => graph[k].deps.includes(r.root))]),
    ),
    profiles: profiles.sort(),
    byProfile: Object.fromEntries(profiles.map((r) => [r, [...reachable([r])].sort()])),
    members: [...reachable(profiles)].sort(),
    packages: graph,
  };
}
