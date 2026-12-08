// Written integration contract for the candidate browser build. The owner supplies a production host adapter.
// runCase must use a fresh page/session and count actual engine creations, canvas transfer calls,
// surface posts, routing events and remaining leases. Inject failures at the named boundary.
// "csp" must use a served CSP header. Use a throwaway surface for all capability probes.
export const fallbackTriggers = [
  "no-worker",
  "no-module-worker",
  "dynamic-import",
  "worker-script",
  "csp",
  "handshake",
  "no-offscreen",
  "no-transfer-method",
  "worker-2d",
  "no-scheduler",
  "no-message-port",
  "profile",
  "provider",
  "function-option",
  "dom-node-option",
];
// publishJson serves JSON over HTTP; registerPreset installs the named preset in the local
// loader and worker profile metadata. withLocalOnlyOption adds a real supported callback/node
// branch without changing the configured particle count. runCase adds the actual canvas.
async function sourceParams(adapter, spec, marker) {
  const options = { worker: true, particles: { number: { value: marker } } };
  const decoy = { worker: false, particles: { number: { value: 1 } } };
  switch (spec.source) {
    case "array":
      return { options: [decoy, options], index: 1 };
    case "url":
      return { url: await adapter.publishJson(options) };
    case "url-array":
      return { url: [await adapter.publishJson(decoy), await adapter.publishJson(options)], index: 1 };
    case "preset": {
      const preset = "worker-routing-fixture";
      await adapter.registerPreset(preset, options);
      return { options: { preset } };
    }
    default:
      return {
        options: ["function-option", "dom-node-option"].includes(spec.failure)
          ? await adapter.withLocalOnlyOption(options, spec.failure)
          : options,
      };
  }
}
export async function runRoutingFixtures(adapter, suite) {
  const cases = {
    "source-forms": ["object", "array", "url", "url-array", "preset"].map((source) => ({ source })),
    "fallback-preflight": fallbackTriggers.map((failure) => ({ source: "object", failure })),
  }[suite];
  if (!cases) throw Error("Unknown routing fixture suite: " + suite);
  const results = [];
  for (const [index, spec] of cases.entries()) {
    const kind = spec.failure ?? spec.source;
    try {
      // The adapter provides URL JSON over HTTP, registered presets, the unmodified page source
      // for local fallback, and observations from the facade result and independently captured event.
      const marker = index + 2;
      const params = await sourceParams(adapter, spec, marker);
      const o = await adapter.runCase(spec, params);
      const local = !!spec.failure;
      const expected = local ? "local" : "worker";
      const passed =
        o.requestedWorker === true &&
        o.mode === expected &&
        o.eventMode === expected &&
        o.eventCount === 1 &&
        o.transfers === (local ? 0 : 1) &&
        o.surfacePosts === (local ? 0 : 1) &&
        o.sameHtmlNode === true &&
        o.visiblePixels > 0 &&
        o.resolvedParticleNumber === marker &&
        o.leasesAfterDestroy === 0 &&
        (local
          ? o.enginesCreated === 1 &&
            o.localInputObserved === true &&
            o.injectedBoundary === kind &&
            typeof o.reason === "string" &&
            o.reason.length > 0 &&
            o.reason === o.eventReason
          : o.renderedInDedicatedWorker === true);
      results.push({ kind, pass: passed, observed: o });
    } catch (error) {
      results.push({ kind, pass: false, error: String(error) });
    }
  }
  return results;
}
