<template>
  <canvas v-if="worker" :id="id" :key="id" ref="canvasElement" />
  <div v-else :id="id" :key="id" />
</template>

<script setup lang="ts">
import type { Container, ISourceOptions } from "@tsparticles/engine";
import type { WorkerProfile, WorkerSceneHandle } from "@tsparticles/worker/host";
import { nextTick, onMounted, onUnmounted, ref, watch } from "vue";
import { useParticlesProvider } from "./particles-provider";

let container: Container | WorkerSceneHandle | undefined,
  loadId = 0;

const props = defineProps<{
    id: string;
    options?: ISourceOptions;
    url?: string;
    theme?: string;
    worker?: boolean;
    workerProfile?: WorkerProfile;
  }>(),
  emit = defineEmits<{
    (e: "particlesLoaded", container?: Container | WorkerSceneHandle): void;
  }>(),
  provider = useParticlesProvider(),
  isMounted = ref(false),
  canvasElement = ref<HTMLCanvasElement>(),
  loadParticles = async (): Promise<void> => {
    const currentLoadId = ++loadId,
      engine = provider.engine;

    /* every requested load starts immediately, the load id discards the results of the outdated ones */
    container?.destroy();
    container = undefined;

    try {
      let newContainer: Container | WorkerSceneHandle | undefined;
      if (props.worker && canvasElement.value) {
        const { createSceneHost } = await import("@tsparticles/worker/host");

        newContainer = await createSceneHost({
          engine,
          ...(props.workerProfile && { profile: props.workerProfile }),
        }).load({
          id: props.id,
          url: props.url,
          element: canvasElement.value,
          options: { ...props.options, worker: true },
        });
      } else {
        newContainer = await engine.load({
          id: props.id,
          url: props.url,
          options: props.options,
        });
      }

      if (currentLoadId !== loadId) {
        newContainer?.destroy();

        return;
      }

      container = newContainer;

      if (container && "engine" in container && props.theme) {
        (container as unknown as { loadTheme?: (name?: string) => Promise<void> }).loadTheme?.(props.theme);
      }

      emit("particlesLoaded", container);
    } catch (error: unknown) {
      /* a failure must not block the next load, and only the latest one is worth reporting */
      if (currentLoadId === loadId) {
        engine.getLogger().error("Particles: error during load", error);
      }
    }
  };

onMounted(() => {
  void nextTick(() => {
    if (!props.id) {
      throw new Error("Prop 'id' is required!");
    }

    isMounted.value = true;
  });
});

onUnmounted(() => {
  ++loadId;

  container?.destroy();

  container = undefined;
});

watch(
  () => provider.loaded,
  loaded => {
    if (loaded && isMounted.value) {
      void loadParticles();
    }
  },
  { immediate: true },
);

watch(
  () => isMounted.value,
  mounted => {
    if (mounted && provider.loaded) {
      void loadParticles();
    }
  },
  { immediate: true },
);

watch(
  () => props.id,
  () => {
    if (provider.loaded && isMounted.value) {
      void loadParticles();
    }
  },
);

watch(
  () => props.options,
  () => {
    if (provider.loaded && isMounted.value) {
      void loadParticles();
    }
  },
  { deep: true },
);

watch(
  () => props.url,
  () => {
    if (provider.loaded && isMounted.value) {
      void loadParticles();
    }
  },
);

watch(
  () => props.theme,
  newTheme => {
    if (!container || "isWorkerScene" in container) return;
    (container as unknown as { loadTheme?: (name?: string) => Promise<void> }).loadTheme?.(newTheme);
  },
);

watch(
  () => [props.worker, props.workerProfile],
  () => {
    if (provider.loaded && isMounted.value) {
      void loadParticles();
    }
  },
);
</script>
