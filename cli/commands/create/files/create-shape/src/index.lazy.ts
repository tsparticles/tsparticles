import type { IEngine } from "@tsparticles/core";

/**
 * @param engine - the engine instance to load the shape into
 */
export async function loadTemplateShape(engine: IEngine): Promise<void> {
    const { ShapeDrawer } = await import("./ShapeDrawer.js");

    await engine.addShape(new ShapeDrawer());
}
