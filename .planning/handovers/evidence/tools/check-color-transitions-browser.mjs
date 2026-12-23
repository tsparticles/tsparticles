import assert from "node:assert/strict";
import path from "node:path";
import { readFile } from "node:fs/promises";
import puppeteer from "puppeteer";

const browser = await puppeteer.launch({
  executablePath: process.env.CHROME_PATH ?? "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  headless: true,
  pipe: true,
});

try {
  const page = await browser.newPage();
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.setContent('<canvas id="scene" width="160" height="160"></canvas>');
  const core = JSON.parse(await readFile("foundation/core/dist/package.json", "utf8"));
  for (const script of [
    path.join("foundation/core/dist", core.jsdelivr),
    "bundles/slim/dist/tsparticles.slim.bundle.min.js",
    "updaters/colorTransitions/dist/tsparticles.updater.colorTransitions.min.js",
  ]) {
    await page.addScriptTag({ path: path.resolve(script) });
  }
  const pixels = await page.evaluate(async () => {
    const engine = tsParticles.createEngine();
    await tsParticles.loadSlim(engine);
    await tsParticles.loadColorTransitionsUpdater(engine);
    const container = await engine.load({
      id: "scene",
      element: document.getElementById("scene"),
      options: {
        autoPlay: false,
        fullScreen: false,
        detectRetina: false,
        particles: {
          number: { value: 1, density: { enable: false } },
          size: { value: 12 },
          move: { enable: false },
          colorTransitions: {
            lifetime: {
              enable: true,
              sync: true,
              duration: 1,
              stops: [
                { offset: 0, value: "#ff0000" },
                { offset: 0.5, value: "#00ff00" },
                { offset: 1, value: "#0000ff" },
              ],
            },
          },
        },
      },
    });
    try {
      const particle = container.particles.get(0);
      particle.position.x = 80;
      particle.position.y = 80;
      const context = container.canvas.renderCanvas.getContext("2d");
      return [0, 500, 500].map((value) => {
        const delta = { value, factor: value / (1000 / 60) };
        container.particles.update(delta);
        context.clearRect(0, 0, 160, 160);
        container.particles.drawParticles(delta);
        return Array.from(context.getImageData(80, 80, 1, 1).data);
      });
    } finally {
      container.destroy();
    }
  });
  assert.deepEqual(errors, []);
  for (const [channel, pixel] of pixels.entries()) {
    assert(pixel[channel] >= 250 && pixel[3] === 255, JSON.stringify(pixels));
    assert(
      pixel.slice(0, 3).every((value, i) => i === channel || value <= 5),
      JSON.stringify(pixels),
    );
  }
  console.log(await browser.version(), JSON.stringify(pixels));
} finally {
  await browser.close();
}
