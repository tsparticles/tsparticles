import { execFileSync } from "node:child_process";
import { readFileSync, realpathSync } from "node:fs";
import { dirname, join, relative } from "node:path";

function table(directory, file, prepared) {
  const text = prepared?.get(join(directory, file)) ?? readFileSync(join(directory, file), "utf8");
  const block = text.split("<!-- worker-audit:start -->")[1]?.split("<!-- worker-audit:end -->")[0];
  if (!block) throw Error("Missing inventory in " + file);
  return block.split("\n");
}
function compare(label, expected, actual) {
  const missing = [...expected].filter((x) => !actual.has(x));
  const extra = [...actual].filter((x) => !expected.has(x));
  if (missing.length || extra.length) throw Error(label + ": " + JSON.stringify({ missing, extra }));
}
export function checkLedger(directory, temp, files, prepared) {
  const all = new Set(),
    workspace = new Set();
  function add(root, project) {
    if (all.has(root)) throw Error("Duplicate ledger path: " + root);
    all.add(root);
    if (project) workspace.add(root);
  }
  let family;
  for (const line of table(directory, "WORKER-PACKAGE-AUDIT.md", prepared)) {
    if (line.startsWith("## ")) family = line.split(" ")[1].toLowerCase();
    if (!line.startsWith("| ") || /^\| (Directory|---)/.test(line)) continue;
    for (const item of line.split("|")[1].trim().split(", ")) {
      const match = /^(\S+) \([^)]+\)$/.exec(item);
      if (!family || !match) throw Error("Malformed runtime key: " + item);
      add(join(family, match[1]), true);
    }
  }
  for (const line of table(directory, "WORKER-WORKSPACE-LEDGER.md", prepared)) {
    if (!line.startsWith("| ") || /^\| (Directory|---)/.test(line)) continue;
    const [, group, membership, dirs] = line.split("|").map((x) => x.trim());
    if (!["workspace", "nested"].includes(membership)) throw Error("Invalid membership: " + line);
    for (const dir of dirs.split(", "))
      add(group === "root" && dir === "." ? "." : join(group, dir), membership === "workspace");
  }
  compare("Git manifests", new Set(files.filter((f) => /(^|\/)package\.json$/.test(f)).map(dirname)), all);
  const projects = JSON.parse(
    execFileSync("pnpm", ["-r", "list", "--depth", "-1", "--json"], {
      cwd: temp,
      encoding: "utf8",
      maxBuffer: 16 * 1024 * 1024,
    }),
  );
  compare(
    "pnpm projects",
    new Set(projects.map((p) => relative(realpathSync(temp), realpathSync(p.path)) || ".")),
    workspace,
  );
  return { gitManifests: all.size, pnpmProjects: workspace.size, missing: 0, extra: 0 };
}
