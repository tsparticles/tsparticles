/* eslint-disable */
import { type Container, createEngine } from "@tsparticles/engine";
import { describe, expect, it } from "vitest";
import { TestWindow } from "../Fixture/Window.js";
import { createConfetti } from "@tsparticles/confetti";

const engine = createEngine();
const confetti = createConfetti(engine);

describe("confetti bundle", async () => {
  globalThis.window = TestWindow;

  it("creates a confetti animation container", async () => {
    const container = (await confetti({})) as Container | undefined;

    expect(container).to.not.be.undefined;
    expect(engine.items).to.include(container);

    container?.stop();
    container?.destroy(false);
  }, 120000);
});
