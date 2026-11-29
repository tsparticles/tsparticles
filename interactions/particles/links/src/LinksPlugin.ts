import type { IColorProvider } from "@tsparticles/core";
import type { LinkContainer } from "./Types.js";
import type { LinkInstance } from "./LinkInstance.js";

export class LinksPlugin {
  readonly id = "links";
  readonly #colorProvider: IColorProvider;

  constructor(colorProvider: IColorProvider) {
    this.#colorProvider = colorProvider;
  }

  async getPlugin(container: LinkContainer): Promise<LinkInstance> {
    const { LinkInstance } = await import("./LinkInstance.js");

    return new LinkInstance(this.#colorProvider, container);
  }

  loadOptions(): void {
    // do nothing
  }

  needsPlugin(): boolean {
    return true;
  }
}
