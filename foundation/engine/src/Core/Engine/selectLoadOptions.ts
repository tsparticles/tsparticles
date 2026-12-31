import { getDataFromUrl, itemFromSingleOrMultiple } from "../../Utils/Utils.js";
import type { Engine } from "./Engine.js";
import type { ILoadParams } from "../Interfaces/ILoadParams.js";
import type { ISourceOptions } from "../../Types/ISourceOptions.js";

/**
 * Resolves one configuration for this load before either realm acquires a canvas.
 * @param engine - supplies the same logger and random stream used by local loads
 * @param params - the requested source and optional array index
 * @param isCurrent - checks ownership of the load generation, including without AbortController
 * @param signal - cancels a remote fetch when the load is superseded
 * @returns the selected options, or undefined for defaults or a superseded load
 */
export async function selectLoadOptions(
  engine: Engine,
  { index, options, url }: Pick<ILoadParams, "index" | "options" | "url">,
  isCurrent: () => boolean,
  signal?: AbortSignal,
): Promise<ISourceOptions | undefined> {
  if (!isCurrent()) {
    return undefined;
  }

  const random = engine.getRandomFn(),
    source = url
      ? await getDataFromUrl({ fallback: options, index, logger: engine.getLogger(), random, signal, url })
      : options;

  return isCurrent() ? itemFromSingleOrMultiple(source, index, undefined, random) : undefined;
}
