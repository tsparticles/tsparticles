async function startDemo() {
  const engine = tsParticles.createEngine(),
    confetti = tsParticles.createConfetti(engine),
    end = performance.now() + 15 * 1000,
    colors = ["#bb0000", "#ffffff"],
    canvas = document.getElementById("canvas"),
    fetti = async options => (await confetti.create(canvas))(options),
    standard = async options =>
      await engine.load({
        element: canvas,
        options,
      });

  await Promise.all([confetti.init(), loadAll(engine)]);

  console.log(canvas);

  async function confettiFrame() {
    await Promise.all([
      fetti({
        count: 2,
        angle: 60,
        spread: 55,
        position: { x: 0, y: 50 },
        colors: colors,
      }),
      fetti({
        count: 2,
        angle: 120,
        spread: 55,
        position: { x: 100, y: 50 },
        colors: colors,
      }),
    ]);

    if (performance.now() < end) {
      setTimeout(() => {
        void confettiFrame().catch(console.error);
      }, 15);
    }
  }

  async function standardFrame() {
    await standard({
      fullScreen: {
        enable: false,
      },
      particles: {
        number: {
          value: 50,
        },
        move: {
          enable: true,
        },
        links: {
          enable: true,
        },
      },
    });
  }

  //confettiFrame();
  await standardFrame();

  console.log("started");
}

document.addEventListener("DOMContentLoaded", () => {
  void startDemo().catch(console.error);
});
