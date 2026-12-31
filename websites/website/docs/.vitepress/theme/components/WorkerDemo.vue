<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from "vue";
import { useData } from "vitepress";
import { createAllWorkerProfile } from "@tsparticles/all/worker-profile";
import { createEngine, type Container, type Engine, type ISourceOptions } from "@tsparticles/engine";
import { createSceneHost, isWorkerSceneHandle, type WorkerSceneHandle } from "@tsparticles/worker/host";

import workerUrl from "./worker-demo.worker.ts?worker&url";

const translations = {
  en: {
    toggle: "Use a worker",
    start: "Start",
    restart: "Restart with selected mode",
    stop: "Stop",
    idle: "Worker mode is selected by default. Press Start to run the demo.",
    starting: "Starting demo…",
    worker: "Rendering in a worker.",
    local: "Rendering locally.",
    fallback: "Worker unavailable; rendering locally instead.",
    stopped: "Demo stopped.",
    error: "Could not run the demo:",
    hint: "Toggle worker mode and restart to compare the same configuration. This setting only affects this demo.",
    canvas: "Worker demo particle canvas",
  },
  de: {
    toggle: "Worker verwenden",
    start: "Starten",
    restart: "Mit ausgewähltem Modus neu starten",
    stop: "Stoppen",
    idle: "Der Worker-Modus ist standardmäßig ausgewählt. Mit Starten wird die Demo ausgeführt.",
    starting: "Demo wird gestartet…",
    worker: "Darstellung in einem Worker.",
    local: "Lokale Darstellung.",
    fallback: "Worker nicht verfügbar; lokale Darstellung wird verwendet.",
    stopped: "Demo angehalten.",
    error: "Demo konnte nicht gestartet werden:",
    hint: "Worker-Modus umschalten und neu starten, um dieselbe Konfiguration zu vergleichen. Diese Einstellung betrifft nur diese Demo.",
    canvas: "Partikel-Leinwand der Worker-Demo",
  },
  es: {
    toggle: "Usar un worker",
    start: "Iniciar",
    restart: "Reiniciar con el modo seleccionado",
    stop: "Detener",
    idle: "El modo worker está seleccionado de forma predeterminada. Pulsa Iniciar para ejecutar la demo.",
    starting: "Iniciando la demo…",
    worker: "Renderizando en un worker.",
    local: "Renderizando localmente.",
    fallback: "Worker no disponible; se renderiza localmente.",
    stopped: "Demo detenida.",
    error: "No se pudo ejecutar la demo:",
    hint: "Cambia el modo worker y reinicia para comparar la misma configuración. Este ajuste solo afecta a esta demo.",
    canvas: "Lienzo de partículas de la demo worker",
  },
  fr: {
    toggle: "Utiliser un worker",
    start: "Démarrer",
    restart: "Redémarrer avec le mode choisi",
    stop: "Arrêter",
    idle: "Le mode worker est sélectionné par défaut. Cliquez sur Démarrer pour lancer la démo.",
    starting: "Démarrage de la démo…",
    worker: "Rendu dans un worker.",
    local: "Rendu local.",
    fallback: "Worker indisponible ; rendu local utilisé.",
    stopped: "Démo arrêtée.",
    error: "Impossible de lancer la démo :",
    hint: "Changez le mode worker et redémarrez pour comparer la même configuration. Ce réglage ne concerne que cette démo.",
    canvas: "Canvas de particules de la démo worker",
  },
  hi: {
    toggle: "Worker का उपयोग करें",
    start: "शुरू करें",
    restart: "चुने हुए मोड में फिर शुरू करें",
    stop: "रोकें",
    idle: "Worker मोड डिफ़ॉल्ट रूप से चुना गया है। डेमो चलाने के लिए शुरू करें दबाएँ।",
    starting: "डेमो शुरू हो रहा है…",
    worker: "Worker में रेंडर हो रहा है।",
    local: "स्थानीय रूप से रेंडर हो रहा है।",
    fallback: "Worker उपलब्ध नहीं है; स्थानीय रेंडरिंग इस्तेमाल हो रही है।",
    stopped: "डेमो रोक दिया गया।",
    error: "डेमो नहीं चल सका:",
    hint: "उसी कॉन्फ़िगरेशन की तुलना करने के लिए Worker मोड बदलकर फिर शुरू करें। यह सेटिंग केवल इस डेमो पर लागू होती है।",
    canvas: "Worker डेमो पार्टिकल कैनवास",
  },
  it: {
    toggle: "Usa un worker",
    start: "Avvia",
    restart: "Riavvia con la modalità selezionata",
    stop: "Ferma",
    idle: "La modalità worker è selezionata di default. Premi Avvia per eseguire la demo.",
    starting: "Avvio della demo…",
    worker: "Rendering in un worker.",
    local: "Rendering locale.",
    fallback: "Worker non disponibile; rendering locale in uso.",
    stopped: "Demo fermata.",
    error: "Impossibile eseguire la demo:",
    hint: "Cambia la modalità worker e riavvia per confrontare la stessa configurazione. Questa impostazione riguarda solo questa demo.",
    canvas: "Canvas delle particelle della demo worker",
  },
  ja: {
    toggle: "Workerを使用",
    start: "開始",
    restart: "選択したモードで再起動",
    stop: "停止",
    idle: "Workerモードがデフォルトで選択されています。開始を押してデモを実行してください。",
    starting: "デモを開始しています…",
    worker: "Workerで描画しています。",
    local: "ローカルで描画しています。",
    fallback: "Workerを利用できないため、ローカルで描画しています。",
    stopped: "デモを停止しました。",
    error: "デモを実行できませんでした:",
    hint: "Workerモードを切り替えて再起動し、同じ設定を比較できます。この設定はこのデモのみに適用されます。",
    canvas: "Workerデモのパーティクルキャンバス",
  },
  pt: {
    toggle: "Usar um worker",
    start: "Iniciar",
    restart: "Reiniciar com o modo selecionado",
    stop: "Parar",
    idle: "O modo worker está selecionado por padrão. Pressione Iniciar para executar a demonstração.",
    starting: "Iniciando a demonstração…",
    worker: "Renderizando em um worker.",
    local: "Renderizando localmente.",
    fallback: "Worker indisponível; renderizando localmente.",
    stopped: "Demonstração parada.",
    error: "Não foi possível executar a demonstração:",
    hint: "Altere o modo worker e reinicie para comparar a mesma configuração. Essa opção afeta apenas esta demonstração.",
    canvas: "Canvas de partículas da demonstração worker",
  },
  ru: {
    toggle: "Использовать worker",
    start: "Запустить",
    restart: "Перезапустить в выбранном режиме",
    stop: "Остановить",
    idle: "По умолчанию выбран режим worker. Нажмите «Запустить», чтобы начать демонстрацию.",
    starting: "Запуск демонстрации…",
    worker: "Рендеринг в worker.",
    local: "Локальный рендеринг.",
    fallback: "Worker недоступен; используется локальный рендеринг.",
    stopped: "Демонстрация остановлена.",
    error: "Не удалось запустить демонстрацию:",
    hint: "Переключите режим worker и перезапустите, чтобы сравнить одну конфигурацию. Эта настройка влияет только на эту демонстрацию.",
    canvas: "Холст частиц демонстрации worker",
  },
  zh: {
    toggle: "使用 Worker",
    start: "开始",
    restart: "按所选模式重新启动",
    stop: "停止",
    idle: "默认已选择 Worker 模式。点击“开始”运行演示。",
    starting: "正在启动演示…",
    worker: "正在 Worker 中渲染。",
    local: "正在本地渲染。",
    fallback: "Worker 不可用；已改为本地渲染。",
    stopped: "演示已停止。",
    error: "无法运行演示：",
    hint: "切换 Worker 模式并重新启动，以比较相同配置。此设置仅影响此演示。",
    canvas: "Worker 演示粒子画布",
  },
} as const;

const { lang } = useData();
const locale = computed(() => lang.value.split("-")[0] as keyof typeof translations);
const labels = computed(() => translations[locale.value] ?? translations.en);
const workerEnabled = ref(true);
const isBusy = ref(false);
const isActive = ref(false);
const status = ref(labels.value.idle);
const canvasTarget = ref<HTMLDivElement>();

let engine: Engine | undefined;
let sceneHost: ReturnType<typeof createSceneHost> | undefined;
let scene: Container | WorkerSceneHandle | undefined;
let engineLoaded = false;
let disposed = false;

async function destroyScene(): Promise<void> {
  const activeScene = scene;

  scene = undefined;
  isActive.value = false;

  try {
    if (activeScene) {
      await activeScene.destroy();
    }
  } finally {
    canvasTarget.value?.replaceChildren();
  }
}

async function startDemo(): Promise<void> {
  if (isBusy.value || !engine || !sceneHost || !canvasTarget.value) {
    return;
  }

  const activeEngine = engine;
  const activeSceneHost = sceneHost;

  isBusy.value = true;
  status.value = labels.value.starting;

  try {
    await destroyScene();

    if (!engineLoaded) {
      await import("@tsparticles/all").then(({ loadAll }) => loadAll(activeEngine));
      engineLoaded = true;
    }

    if (disposed || !canvasTarget.value) {
      return;
    }

    const canvas = document.createElement("canvas");

    canvas.className = "worker-demo-canvas";
    canvas.width = 900;
    canvas.height = 360;
    canvas.setAttribute("aria-label", labels.value.canvas);
    canvasTarget.value.replaceChildren(canvas);

    const options: ISourceOptions = {
      worker: workerEnabled.value,
      fullScreen: { enable: false },
      fpsLimit: 60,
      particles: {
        number: { value: 80 },
        color: { value: ["#66ccff", "#ff6b9a", "#ffd166"] },
        links: { enable: true, distance: 140, color: "#ffffff", opacity: 0.3 },
        move: { enable: true, speed: 2 },
        size: { value: { min: 1, max: 4 } },
      },
    };

    const params = { id: "worker-demo-preview", element: canvas, options };
    const loadedScene = workerEnabled.value ? await activeSceneHost.load(params) : await activeEngine.load(params);

    if (!loadedScene) {
      throw new Error("The engine could not create the demo scene");
    }

    if (disposed) {
      await loadedScene.destroy();

      return;
    }

    scene = loadedScene;
    isActive.value = true;
    status.value = workerEnabled.value
      ? isWorkerSceneHandle(loadedScene)
        ? labels.value.worker
        : labels.value.fallback
      : labels.value.local;
  } catch (error) {
    console.error("[WorkerDemo] Failed to start the demo", error);
    status.value = `${labels.value.error} ${error instanceof Error ? error.message : String(error)}`;
    canvasTarget.value?.replaceChildren();
  } finally {
    isBusy.value = false;
  }
}

async function stopDemo(): Promise<void> {
  if (isBusy.value) {
    return;
  }

  isBusy.value = true;

  try {
    await destroyScene();
    status.value = labels.value.stopped;
  } catch (error) {
    console.error("[WorkerDemo] Failed to stop the demo", error);
    status.value = `${labels.value.error} ${error instanceof Error ? error.message : String(error)}`;
  } finally {
    isBusy.value = false;
  }
}

onMounted(() => {
  engine = createEngine();
  sceneHost = createSceneHost({
    engine,
    profile: createAllWorkerProfile(workerUrl),
  });
});

onUnmounted(() => {
  disposed = true;
  void destroyScene().catch((error: unknown) => {
    console.error("[WorkerDemo] Failed to destroy the demo during unmount", error);
  });
});
</script>

<template>
  <section class="worker-demo">
    <div ref="canvasTarget" class="worker-demo-canvas-container" />
    <div class="worker-demo-controls">
      <label class="worker-demo-toggle">
        <input v-model="workerEnabled" type="checkbox" :disabled="isBusy" />
        {{ labels.toggle }}
      </label>
      <div class="worker-demo-buttons">
        <button type="button" :disabled="isBusy" @click="startDemo">
          {{ isActive ? labels.restart : labels.start }}
        </button>
        <button type="button" :disabled="isBusy || !isActive" @click="stopDemo">
          {{ labels.stop }}
        </button>
      </div>
      <p class="worker-demo-status" role="status" aria-live="polite">{{ status }}</p>
      <p class="worker-demo-hint">{{ labels.hint }}</p>
    </div>
  </section>
</template>

<style scoped>
.worker-demo {
  display: grid;
  gap: 1rem;
  margin: 1.5rem 0;
}

.worker-demo-canvas-container {
  width: 100%;
  height: 360px;
  overflow: hidden;
  border: 1px solid var(--vp-c-divider);
  border-radius: 12px;
  background: #090d1c;
}

.worker-demo-canvas {
  display: block;
  width: 100%;
  height: 100%;
}

.worker-demo-controls {
  padding: 1rem;
  border: 1px solid var(--vp-c-divider);
  border-radius: 12px;
  background: var(--vp-c-bg-soft);
}

.worker-demo-toggle {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  font-weight: 600;
}

.worker-demo-buttons {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
  margin-top: 0.75rem;
}

.worker-demo-buttons button {
  padding: 0.45rem 0.8rem;
  border: 1px solid var(--vp-c-divider);
  border-radius: 8px;
  background: var(--vp-c-bg);
  cursor: pointer;
}

.worker-demo-buttons button:disabled {
  cursor: not-allowed;
  opacity: 0.6;
}

.worker-demo-status {
  margin: 0.75rem 0 0;
}

.worker-demo-hint {
  margin: 0.35rem 0 0;
  color: var(--vp-c-text-2);
}
</style>
