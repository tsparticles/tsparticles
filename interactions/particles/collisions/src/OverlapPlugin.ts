import type { CollisionParticle, ICollisionContainer } from "./Types.js";

interface IContainerPlugin {
  checkParticlePosition?: (
    particle: CollisionParticle,
    position: { x: number; y: number; z?: number },
    tryCount: number,
  ) => boolean;
}

interface IPlugin {
  id: string;
  getPlugin(container: ICollisionContainer): Promise<IContainerPlugin>;
  loadOptions(): void;
  needsPlugin(): boolean;
}

export class OverlapPlugin implements IPlugin {
  id = "overlap";

  async getPlugin(container: ICollisionContainer): Promise<IContainerPlugin> {
    const { OverlapPluginInstance } =
      await import("./OverlapPluginInstance.js");

    return new OverlapPluginInstance(container);
  }

  loadOptions(): void {
    // no-op
  }

  needsPlugin(): boolean {
    return true;
  }
}
