import { describe, expect, it } from "vitest";

import { setLinkFrequency, setTriangleFrequency } from "../../../../interactions/particles/links/src/Utils.js";
import type { LinkParticle } from "../../../../interactions/particles/links/src/Types.js";
import { setLinkFrequency } from "../../../../interactions/particles/links/src/Utils.js";

const firstId = 12,
  secondId = 3,
  thirdId = 8,
  linkFrequency = 0.25,
  triangleFrequency = 0.75;

function particle(id: number): LinkParticle {
  return { id } as LinkParticle;
}

describe("Links frequency keys", () => {
  it("keeps link frequency stable for either endpoint order", () => {
    const frequencies = new Map<string, number>(),
      p1 = particle(firstId),
      p2 = particle(secondId);
    let randomCalls = 0;
    const random = (): number => {
      randomCalls++;

      return linkFrequency;
    };

    expect(setLinkFrequency([p1, p2], frequencies, random)).toBe(linkFrequency);
    expect(setLinkFrequency([p2, p1], frequencies, random)).toBe(linkFrequency);
    expect(frequencies.size).toBe(1);
    expect(randomCalls).toBe(1);
  });

  it("keeps triangle frequency stable for every vertex order", () => {
    const frequencies = new Map<string, number>(),
      vertices = [particle(firstId), particle(secondId), particle(thirdId)];
    let randomCalls = 0;
    const random = (): number => {
      randomCalls++;

      return triangleFrequency;
    };

    for (const [p1, p2, p3] of [
      [vertices[0], vertices[1], vertices[2]],
      [vertices[0], vertices[2], vertices[1]],
      [vertices[1], vertices[0], vertices[2]],
      [vertices[1], vertices[2], vertices[0]],
      [vertices[2], vertices[0], vertices[1]],
      [vertices[2], vertices[1], vertices[0]],
    ]) {
      expect(setLinkFrequency([p1, p2, p3], frequencies, random)).toBe(
        triangleFrequency,
      );
    }

    expect(frequencies.size).toBe(1);
    expect(randomCalls).toBe(1);
  });
});
