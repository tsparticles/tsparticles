// Use separate programs: loading DOM and WebWorker declarations into one global scope merges incompatible interfaces.
import { basename, join } from "node:path";
import ts from "typescript";

export function scanDomSymbols(temp, packages, options) {
  const sources = packages.flatMap((p) => p.source.map((f) => join(temp, f)));
  const program = ts.createProgram(sources, { ...options, lib: ["lib.es2022.d.ts", "lib.dom.d.ts"] });
  const checker = program.getTypeChecker();
  // A program with no roots does not load its default libraries.
  const workerPath = join(ts.getDefaultLibFilePath(options), "../lib.webworker.d.ts");
  const workerProgram = ts.createProgram([workerPath], options);
  const qualifiers = (symbol, checker) => checker.getFullyQualifiedName(symbol);
  const workerSymbols = new Set(),
    sharedNames = new Set();
  const workerChecker = workerProgram.getTypeChecker();
  function index(node) {
    const symbol = (node.name && workerChecker.getSymbolAtLocation(node.name)) ?? node.symbol;
    if (symbol) {
      workerSymbols.add(qualifiers(symbol, workerChecker));
      if (!ts.isParameter(node) && !ts.isTypeParameterDeclaration(node)) sharedNames.add(symbol.getName());
    }
    ts.forEachChild(node, index);
  }
  for (const sf of workerProgram.getSourceFiles())
    if (workerProgram.isSourceFileDefaultLibrary(sf) || sf.fileName === workerPath) index(sf);
  const terminal = (key) => key.split(".").at(-1);
  const visible = (key) => !sharedNames.has(terminal(key));
  const symbolCache = new Map();
  function origins(symbol) {
    if (!symbol) return [];
    if (symbol.flags & ts.SymbolFlags.Alias) symbol = checker.getAliasedSymbol(symbol);
    if (!symbolCache.has(symbol)) {
      const list = [];
      for (const decl of symbol.declarations ?? []) {
        const file = decl.getSourceFile();
        if (basename(file.fileName) !== "lib.dom.d.ts") continue;
        const actual = (decl.name && checker.getSymbolAtLocation(decl.name)) || symbol;
        const key = qualifiers(actual, checker);
        if (!workerSymbols.has(key)) list.push(key);
      }
      symbolCache.set(symbol, [...new Set(list)].sort());
    }
    return symbolCache.get(symbol);
  }

  function references(node) {
    if (
      ts.isIdentifier(node) ||
      (node.parent && ts.isElementAccessExpression(node.parent) && node.parent.argumentExpression === node)
    ) {
      const found = new Set(origins(checker.getSymbolAtLocation(node)));
      const access = node.parent;
      let names = [];
      if (ts.isPropertyAccessExpression(access) && access.name === node) names = [node.text];
      if (ts.isElementAccessExpression(access) && access.argumentExpression === node) {
        const keyType = checker.getTypeAtLocation(node);
        names = (keyType.isUnion() ? keyType.types : [keyType]).filter((t) => t.isStringLiteral()).map((t) => t.value);
      }
      if (names.length) {
        const receiver = checker.getNonNullableType(checker.getTypeAtLocation(access.expression));
        for (const type of receiver.isUnion() ? receiver.types : [receiver]) {
          for (const name of names) {
            for (const key of origins(type.getProperty(name))) found.add(key);
          }
        }
      }
      return [...found];
    }
    return [];
  }
  // Propagate DOM terminals over statically resolved calls, including recursion.
  // Stop at callback boundaries: a callback is a separate body and is scanned at its own source sites.
  const bodies = new Map(),
    pending = [];
  function implementation(decl) {
    if (!decl || decl.getSourceFile().isDeclarationFile) return;
    if (decl.body) return decl;
    const siblings = ts.isConstructorDeclaration(decl)
      ? decl.parent.members.filter(ts.isConstructorDeclaration)
      : decl.symbol?.declarations;
    return siblings?.find((candidate) => candidate.body && !candidate.getSourceFile().isDeclarationFile);
  }
  function bodyFor(decl) {
    if (!decl?.body || decl.getSourceFile().isDeclarationFile) return;
    if (bodies.has(decl)) return bodies.get(decl);
    const entry = { keys: new Set(), callers: new Set() };
    bodies.set(decl, entry);
    function scan(node) {
      if (ts.isFunctionLike(node)) return;
      for (const key of references(node)) entry.keys.add(key);
      if (ts.isCallExpression(node) || ts.isNewExpression(node)) {
        const dependency = bodyFor(implementation(checker.getResolvedSignature(node)?.declaration));
        dependency?.callers.add(entry);
      }
      ts.forEachChild(node, scan);
    }
    scan(decl.body);
    pending.push(entry);
    return entry;
  }
  for (const path of sources) {
    function discover(node) {
      if (ts.isFunctionLike(node)) bodyFor(node);
      ts.forEachChild(node, discover);
    }
    discover(program.getSourceFile(path));
  }
  for (let i = 0; i < pending.length; ++i) {
    const { keys, callers } = pending[i];
    for (const caller of callers) {
      const before = caller.keys.size;
      for (const key of keys) caller.keys.add(key);
      if (caller.keys.size !== before) pending.push(caller);
    }
  }

  const findings = [];
  for (const pkg of packages) {
    for (const file of pkg.source) {
      const sf = program.getSourceFile(join(temp, file));
      const spots = new Map();
      function record(token, names, label) {
        if (!names.length) return;
        const pos = token.getStart(sf);
        const id = pos + ":" + label;
        if (!spots.has(id)) spots.set(id, { pos, label, token, keys: new Set() });
        for (const name of names) spots.get(id).keys.add(name);
      }
      function walk(node) {
        record(node, references(node), "direct");
        if (ts.isCallExpression(node) || ts.isNewExpression(node)) {
          const callee = node.expression;
          const token = ts.isPropertyAccessExpression(callee) ? callee.name : callee;
          const decl = checker.getResolvedSignature(node)?.declaration;
          if (decl) {
            record(token, origins(decl.symbol ?? (decl.name && checker.getSymbolAtLocation(decl.name))), "direct");
            record(token, [...(bodies.get(implementation(decl))?.keys ?? [])], "propagated");
          }
        }
        ts.forEachChild(node, walk);
      }
      walk(sf);
      for (const { pos, label, token, keys } of spots.values()) {
        const { line, character } = sf.getLineAndCharacterOfPosition(pos);
        findings.push({
          root: pkg.root,
          file,
          line: line + 1,
          column: character + 1,
          label,
          owner: ts.findAncestor(token, ts.isFunctionLike)?.name?.getText(sf),
          display: [...keys].filter(visible).map(terminal).sort(),
          ...(ts.isCallExpression(token.parent) && token.parent.arguments.includes(token)
            ? { argumentOf: token.parent.expression.getText(sf) }
            : {}),
          name:
            token.text ??
            (ts.isElementAccessExpression(token) && ts.isStringLiteralLike(token.argumentExpression)
              ? token.argumentExpression.text
              : "anonymous@" + file.split("/").at(-1) + ":" + (line + 1) + ":" + (character + 1)),
          declarations: [...keys].sort(),
        });
      }
    }
  }
  return findings;
}
