/**
 * Checks whether a key should be rejected during object traversal.
 * @param key - The key to validate.
 * @returns `true` if the key is forbidden.
 */
export function isForbiddenKey(key: string): boolean {
  return key === "__proto__" || key === "constructor" || key === "prototype";
}
