import type { GifContainer } from "./types.js";
import { GifDrawer } from "./GifDrawer.js";
import type { IEngine } from "@tsparticles/core";

declare const __VERSION__: string;

/**
 * Loads the GIF shape in the given engine
 * @param engine - the engine where the GIF shape is going to be added
 */
export async function loadGifShape(engine: IEngine): Promise<void> {
  engine.checkVersion(__VERSION__);

  await engine.pluginManager.register((e) => {
    e.pluginManager.addShape(["gif", "gifs"], (container) =>
      Promise.resolve(new GifDrawer(container as GifContainer)),
    );
  });
}
