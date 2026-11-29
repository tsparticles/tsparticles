import type { SingleOrMultiple } from "@tsparticles/core";

/** The sounds note options */
export interface ISoundsNote {
  /** The note duration */
  duration: number;

  /** The note value */
  value: SingleOrMultiple<string>;

  /** The note waveform */
  waveform?: "sine" | "square" | "sawtooth" | "triangle";
}
