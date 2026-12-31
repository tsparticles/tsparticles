import assert from "node:assert/strict";

// The host module is the ESM file from the built engine package. Each canvas has its own worker.
export async function checkHostMetrics(browser, origin) {
  const page = await browser.newPage();
  try {
    await page.setViewport({ width: 400, height: 300, deviceScaleFactor: 1 });
    await page.goto(origin);
    const initial = await page.evaluate(async () => {
      const { observeCanvasMetrics } = await import("/host.js");
      async function attach(width) {
        const element = document.createElement("canvas");
        element.style.cssText = "width:" + width + "px;height:40px";
        document.body.append(element);
        const worker = new Worker("/worker.js", { type: "module" });
        const deliveries = [];
        let notifications = 0;
        function request(data, transfer = []) {
          return new Promise((resolve, reject) => {
            const timer = setTimeout(() => reject(new Error("worker reply timeout")), 8000);
            worker.onmessage = (event) => {
              clearTimeout(timer);
              resolve(event.data);
            };
            worker.onerror = (event) => {
              clearTimeout(timer);
              reject(new Error(event.message));
            };
            worker.postMessage(data, transfer);
          });
        }
        let pending = Promise.resolve();
        const observation = observeCanvasMetrics(element, { enable: true, delay: 0 }, (metrics) => {
          notifications++;
          pending = pending.then(async () => {
            deliveries.push(await request(metrics));
          });
        });
        const surface = element.transferControlToOffscreen();
        const ready = request({ canvas: surface, canvasMetrics: observation.initialMetrics }, [surface]);
        pending = ready.then(() => {});
        const initial = await ready;
        return {
          element,
          initial,
          deliveries,
          get notifications() {
            return notifications;
          },
          async close() {
            observation.disconnect();
            await pending;
            const cleanup = await request("destroy");
            worker.terminate();
            return cleanup.remaining;
          },
        };
      }
      window.scenes = await Promise.all([attach(80), attach(100)]);
      return window.scenes.map(({ initial }) => [initial.width, initial.height, initial.ratio, initial.ownsCanvas]);
    });
    assert.deepEqual(initial, [
      [80, 40, 1, true],
      [100, 40, 1, true],
    ]);

    await page.evaluate(() => {
      window.scenes[0].element.style.width = "110px";
      window.scenes[0].element.style.width = "120px";
    });
    await page.waitForFunction(() => window.scenes[0].deliveries.at(-1)?.width === 120);
    await page.setViewport({ width: 401, height: 300, deviceScaleFactor: 2 });
    await page.waitForFunction(() => window.scenes.every((scene) => scene.deliveries.at(-1)?.ratio === 2), {
      timeout: 8000,
    });
    assert.equal(await page.evaluate(() => window.scenes[0].close()), 0);
    await page.evaluate(() => {
      window.scenes[0].element.style.width = "150px";
      window.scenes[1].element.style.width = "130px";
    });
    await page.waitForFunction(() => window.scenes[1].deliveries.at(-1)?.width === 260);
    const deliveries = await page.evaluate(() =>
      window.scenes.map((scene) =>
        scene.deliveries.map(({ width, height, ratio, sameSurface }) => [width, height, ratio, sameSurface]),
      ),
    );
    assert.deepEqual(deliveries, [
      [
        [120, 40, 1, true],
        [240, 80, 2, true],
      ],
      [
        [200, 80, 2, true],
        [260, 80, 2, true],
      ],
    ]);
    assert.equal(await page.evaluate(() => window.scenes[1].close()), 0);
    const notifications = await page.evaluate(() => window.scenes.map((scene) => scene.notifications));
    assert.deepEqual(notifications, [2, 2]);
    return { initial, deliveries, notifications, remaining: [0, 0] };
  } finally {
    await page.close();
  }
}
