import type { Engine } from "@tsparticles/engine";
import Particles, { ParticlesProvider } from "@tsparticles/react";
import { engine } from "../particlesEngine";
import { loadSlim } from "@tsparticles/slim";
import { createSlimWorkerProfile } from "@tsparticles/slim/worker-profile";
import particlesWorkerUrl from "./particles.worker.ts?worker&url";

async function init(engine: Engine): Promise<void> {
  await loadSlim(engine);
}

export default function App() {
  const worker = import.meta.env.VITE_TSPARTICLES_WORKER === "1";
  const workerProfile = createSlimWorkerProfile(particlesWorkerUrl);

  return (
    <ParticlesProvider engine={engine} init={init}>
      <div id="app">
        <h1>Hello, tsParticles!</h1>
      </div>
      <Particles
        id="tsparticles"
        worker={worker}
        workerProfile={workerProfile}
        options={{
          fullScreen: { enable: true, zIndex: -1 },
          background: { color: { value: "#1a1a2e" } },
          fpsLimit: 60,
          particles: {
            number: { value: 80, density: { enable: true } },
            color: { value: ["#6c5ce7", "#a29bfe", "#fd79a8"] },
            shape: { type: "circle" },
            opacity: { value: 0.5, random: true },
            size: { value: { min: 1, max: 4 }, random: true },
            move: {
              enable: true,
              speed: 2,
              direction: "none",
              random: false,
              straight: false,
              outModes: { default: "out" },
            },
          },
          detectRetina: true,
        }}
      />
    </ParticlesProvider>
  );
}
