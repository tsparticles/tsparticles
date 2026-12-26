import type { HostContractRegistry, WorkerHostExtension } from "@tsparticles/worker/host";
import { defineContract, registerWorkerHostExtension } from "@tsparticles/worker/host";
import type { IEngine } from "@tsparticles/core";
import type { WorkerRuntimeExtensionContext } from "@tsparticles/worker/worker";
import { getNoteFrequency } from "./utils.js";
import { registerWorkerRuntimeExtension } from "@tsparticles/worker/worker";

const registeredEngines = new WeakSet<IEngine>(),
  soundsContract = defineContract("@tsparticles/plugin-sounds", 1),
  defaultDuration = 0.25,
  maximumVolume = 100,
  millisecondsPerSecond = 1000,
  maximumLoopRepetitions = 64;

interface SoundsOptionsRecord {
  readonly autoPlay?: boolean;
  readonly enable?: boolean;
  readonly events?: readonly {
    readonly audio?: unknown;
    readonly event?: string | readonly string[];
    readonly melodies?: readonly unknown[];
    readonly notes?: readonly unknown[];
  }[];
  readonly volume?: number | { readonly value?: number };
}

type SoundsEventRecord = NonNullable<SoundsOptionsRecord["events"]>[number];

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function isUnknownArray(value: unknown): value is unknown[] {
  return Array.isArray(value);
}

function getAudioSources(options: SoundsOptionsRecord): string[] {
  const sources = new Set<string>();

  for (const event of options.events ?? []) {
    const audios = isUnknownArray(event.audio) ? event.audio : [event.audio];

    for (const audio of audios) {
      if (typeof audio === "string") {
        sources.add(audio);
      } else if (isRecord(audio) && typeof audio["source"] === "string") {
        sources.add(audio["source"]);
      }
    }
  }

  return [...sources];
}

function getCues(event: SoundsEventRecord): unknown[] {
  if (event.audio !== undefined) {
    return [{ audio: event.audio }];
  }
  if (event.melodies) {
    return [{ melodies: event.melodies }];
  }
  if (event.notes) {
    return [{ notes: event.notes }];
  }

  return [];
}

function getVolume(options: SoundsOptionsRecord): number {
  const volume = options.volume;

  if (typeof volume === "number") {
    return volume;
  }

  return volume?.value ?? maximumVolume;
}

function dispatchWorkerSoundEvent(name: string, detail: unknown): void {
  if (typeof globalThis.CustomEvent === "function") {
    globalThis.dispatchEvent(new globalThis.CustomEvent(name, { detail }));
  }
}

class WorkerSoundPlayer {
  readonly #buffers = new Map<string, AudioBuffer>();
  #context?: AudioContext;
  readonly #elements = new Map<string, HTMLAudioElement>();
  #gain?: GainNode;
  #volume = 1;

  async close(): Promise<void> {
    for (const audio of this.#elements.values()) {
      audio.pause();
      audio.src = "";
    }

    this.#elements.clear();
    this.#buffers.clear();
    this.#gain?.disconnect();
    this.#gain = undefined;

    if (this.#context) {
      await this.#context.close();
      this.#context = undefined;
    }
  }

  async play(cues: readonly unknown[], volume: number, eventName?: string): Promise<void> {
    dispatchWorkerSoundEvent("tsparticles-worker-audio-cue", { eventName, cues, volume });
    this.#volume = Math.max(0, Math.min(1, volume / maximumVolume));

    if (typeof AudioContext === "undefined") {
      return;
    }

    const context = this.#getContext(),
      gain = this.#getGain(context);

    gain.gain.value = this.#volume;
    await context.resume();

    for (const cue of cues) {
      await this.#playCue(context, gain, cue);
    }
  }

  async preload(sources: readonly string[]): Promise<void> {
    if (typeof AudioContext === "undefined") {
      return;
    }

    const context = this.#getContext();

    for (const source of sources) {
      if (this.#buffers.has(source)) {
        continue;
      }

      try {
        const response = await fetch(source);

        if (!response.ok) {
          throw new Error(`Failed to preload worker sound "${source}": ${response.status} ${response.statusText}`);
        }

        this.#buffers.set(source, await context.decodeAudioData(await response.arrayBuffer()));
      } catch (error) {
        dispatchWorkerSoundEvent(
          "tsparticles-worker-audio-error",
          error instanceof Error ? error.message : String(error),
        );
      }
    }
  }

  resume(): void {
    if (typeof AudioContext !== "undefined") {
      void this.#getContext().resume();
    }
  }

  #getContext(): AudioContext {
    this.#context ??= new AudioContext();

    return this.#context;
  }

  #getGain(context: AudioContext): GainNode {
    if (!this.#gain) {
      this.#gain = context.createGain();
      this.#gain.connect(context.destination);
    }

    return this.#gain;
  }

  async #playCue(context: AudioContext, gain: GainNode, cue: unknown): Promise<void> {
    if (typeof cue === "string") {
      await this.#playSource(context, gain, cue, false);

      return;
    }
    if (!isRecord(cue)) {
      return;
    }

    const source = cue["source"];

    if (typeof source === "string") {
      await this.#playSource(context, gain, source, cue["loop"] === true);
    }

    const notes = cue["notes"],
      melodies = cue["melodies"],
      audio = cue["audio"];

    if (isUnknownArray(notes)) {
      this.#playNotes(context, gain, notes);
    }
    if (isUnknownArray(melodies)) {
      for (const melody of melodies) {
        if (isRecord(melody)) {
          this.#playMelody(context, gain, melody);
        }
      }
    }
    if (isUnknownArray(audio) || typeof audio === "string") {
      const choices = isUnknownArray(audio) ? audio : [audio],
        selected = choices[Math.floor(Math.random() * choices.length)];

      if (typeof selected === "string") {
        await this.#playSource(context, gain, selected, false);
      } else if (isRecord(selected) && typeof selected["source"] === "string") {
        await this.#playSource(context, gain, selected["source"], selected["loop"] === true);
      }
    } else if (isRecord(audio) && typeof audio["source"] === "string") {
      await this.#playSource(context, gain, audio["source"], audio["loop"] === true);
    }
  }

  #playMelody(context: AudioContext, gain: GainNode, melody: Record<string, unknown>): void {
    const notes: unknown[] = [],
      collect = (value: unknown): void => {
        if (!isRecord(value)) {
          return;
        }

        if (isUnknownArray(value["notes"])) {
          notes.push(...value["notes"]);
        }
        if (isUnknownArray(value["melodies"])) {
          value["melodies"].forEach(collect);
        }
      };

    collect(melody);

    const repetitions = melody["loop"] === true ? maximumLoopRepetitions : 1;

    for (let repetition = 0; repetition < repetitions; repetition++) {
      this.#playNotes(context, gain, notes);
    }
  }

  #playNotes(context: AudioContext, gain: GainNode, notes: readonly unknown[]): void {
    let offset = 0;

    for (const note of notes) {
      if (!isRecord(note)) {
        continue;
      }

      const duration =
          typeof note["duration"] === "number" ? note["duration"] / millisecondsPerSecond : defaultDuration,
        values = isUnknownArray(note["value"]) ? note["value"] : [note["value"]];

      for (const value of values) {
        if (typeof value !== "string") {
          continue;
        }

        const frequency = getNoteFrequency(value);

        if (frequency === undefined) {
          continue;
        }

        const oscillator = context.createOscillator();

        oscillator.frequency.value = frequency;
        oscillator.connect(gain);
        oscillator.start(context.currentTime + offset);
        oscillator.stop(context.currentTime + offset + duration);
      }

      offset += duration;
    }
  }

  async #playSource(context: AudioContext, gain: GainNode, source: string, loop: boolean): Promise<void> {
    const buffer = this.#buffers.get(source);

    if (buffer) {
      const audio = context.createBufferSource();

      audio.buffer = buffer;
      audio.loop = loop;
      audio.connect(gain);
      audio.start();

      return;
    }

    if (typeof Audio !== "function") {
      return;
    }

    const audio = this.#elements.get(source) ?? new Audio(source);

    audio.loop = loop;
    audio.currentTime = 0;
    this.#elements.set(source, audio);

    try {
      await audio.play();
      dispatchWorkerSoundEvent("tsparticles-worker-audio-play", source);
    } catch (error) {
      dispatchWorkerSoundEvent(
        "tsparticles-worker-audio-error",
        error instanceof Error ? error.message : String(error),
      );
    }
  }
}

const soundsHostExtension: WorkerHostExtension = {
    id: "sounds",
    pointer(record, sceneId): void {
      if (record.kind === "down") {
        soundPlayers.get(sceneId)?.resume();
      }
    },
    register(registry: HostContractRegistry): void {
      registry.provideCall(soundsContract, "preload", async input => {
        if (!isRecord(input) || typeof input["sceneId"] !== "string" || !isUnknownArray(input["sources"])) {
          throw new TypeError("Invalid worker sound preload request");
        }

        const player = soundPlayers.get(input["sceneId"]) ?? new WorkerSoundPlayer();

        soundPlayers.set(input["sceneId"], player);

        await player.preload(input["sources"].filter((source): source is string => typeof source === "string"));

        return true;
      });
      registry.provideCall(soundsContract, "play", async input => {
        if (
          !isRecord(input) ||
          typeof input["sceneId"] !== "string" ||
          !isUnknownArray(input["cues"]) ||
          typeof input["volume"] !== "number"
        ) {
          throw new TypeError("Invalid worker sound cue");
        }

        const player = soundPlayers.get(input["sceneId"]) ?? new WorkerSoundPlayer();

        soundPlayers.set(input["sceneId"], player);
        await player.play(
          input["cues"],
          input["volume"],
          typeof input["eventName"] === "string" ? input["eventName"] : undefined,
        );

        return true;
      });
      registry.provideCall(soundsContract, "release", async input => {
        if (!isRecord(input) || typeof input["sceneId"] !== "string") {
          throw new TypeError("Invalid worker sound release request");
        }

        const player = soundPlayers.get(input["sceneId"]);

        soundPlayers.delete(input["sceneId"]);
        await player?.close();

        return true;
      });
    },
  },
  soundPlayers = new Map<string, WorkerSoundPlayer>();

function sendSoundsCall(context: WorkerRuntimeExtensionContext, operation: string, input: unknown): void {
  void context.host.call(soundsContract, operation, input).catch((error: unknown) => {
    context.engine.getLogger().warning("Worker sounds provider call failed", error);
  });
}

export function registerSoundsWorkerExtension(engine: IEngine): void {
  if (registeredEngines.has(engine)) {
    return;
  }

  const listeners: { callback: () => void; eventName: string }[] = [];

  registerWorkerHostExtension(engine, soundsHostExtension);
  registerWorkerRuntimeExtension(engine, {
    id: soundsHostExtension.id,
    attach(context): void {
      const options = context.container.actualOptions as unknown as { sounds?: SoundsOptionsRecord },
        sounds = options.sounds;

      if (!sounds?.enable) {
        return;
      }

      const volume = getVolume(sounds),
        events = sounds.events ?? [],
        unmuteEvent = events.find(event => {
          const names = Array.isArray(event.event) ? event.event : [event.event];

          return names.includes("soundsUnmuted");
        });

      let unmuteSent = false;

      if (sounds.autoPlay !== false && unmuteEvent) {
        const callback = (): void => {
          if (unmuteSent) {
            return;
          }

          unmuteSent = true;
          sendSoundsCall(context, "play", {
            sceneId: context.container.id.description,
            eventName: "soundsUnmuted",
            cues: getCues(unmuteEvent),
            volume,
          });
        };

        listeners.push({ callback, eventName: "worker-pointer-down" });
        context.engine.addEventListener("worker-pointer-down", callback);
      }

      for (const event of events) {
        const names = Array.isArray(event.event) ? event.event : [event.event],
          cues = getCues(event);

        for (const name of names) {
          if (typeof name !== "string" || name === "soundsUnmuted") {
            continue;
          }

          const callback = (): void => {
            sendSoundsCall(context, "play", {
              sceneId: context.container.id.description,
              eventName: name,
              cues,
              volume,
            });
          };

          listeners.push({ callback, eventName: name });
          context.engine.addEventListener(name, callback);
        }
      }

      const sources = getAudioSources(sounds);

      if (sources.length) {
        sendSoundsCall(context, "preload", { sceneId: context.container.id.description, sources });
      }
    },
    destroy(context): void {
      for (const { callback, eventName } of listeners) {
        context.engine.removeEventListener(eventName, callback);
      }
      listeners.length = 0;
      sendSoundsCall(context, "release", { sceneId: context.container.id.description });
    },
    message(context, type, message): void {
      if (
        type !== "pointer" ||
        !isRecord(message) ||
        !isRecord(message["record"]) ||
        message["record"]["kind"] !== "down"
      ) {
        return;
      }

      context.engine.dispatchEvent("worker-pointer-down");
    },
  });
  registeredEngines.add(engine);
}
