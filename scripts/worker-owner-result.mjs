import { readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

const schema = JSON.parse(
  readFileSync(new URL("../.planning/handovers/evidence/worker-audit/owner-result.schema.json", import.meta.url)),
);
export function validateResult(value) {
  function check(v, s, path) {
    const type = Array.isArray(v) ? "array" : v === null ? "null" : typeof v;
    if (s.type && s.type !== type) throw Error(path + " must be " + s.type);
    if (s.pattern && !new RegExp(s.pattern).test(v)) throw Error(path + " invalid");
    for (const k of s.required ?? []) if (!Object.hasOwn(v, k)) throw Error(path + " missing " + k);
    for (const [k, child] of Object.entries(s.properties ?? {}))
      if (Object.hasOwn(v, k)) check(v[k], child, path + "." + k);
    if (s.items) v.forEach((item, i) => check(item, s.items, path + "[" + i + "]"));
    if (v?.length < s.minItems || v?.length > s.maxItems) throw Error(path + " invalid length");
  }
  check(value, schema, "result");
  check(value, value.executed === schema.if.properties.executed.const ? schema.then : schema.else, "result");
  return value;
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  if (process.argv.length < 3) throw Error("Supply owner result JSON paths");
  for (const path of process.argv.slice(2)) {
    validateResult(JSON.parse(readFileSync(path)));
    console.log("Valid: " + path);
  }
}
