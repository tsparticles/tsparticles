import type { IPalette, ISourceOptions } from "@tsparticles/core";
import { palettes } from "../palettes.js";

const getPaletteOptions = (key: string, palette: IPalette): ISourceOptions => {
  const colorVariants = Array.isArray(palette.colors) ? palette.colors : [palette.colors],
    paint = colorVariants.map(variant => ({
      fill: variant.fill
        ? {
            enable: variant.fill.enable,
            opacity: variant.fill.opacity,
            color: {
              value: variant.fill.value,
            },
          }
        : undefined,
      stroke: variant.stroke
        ? {
            opacity: variant.stroke.opacity,
            width: variant.stroke.width,
            color: {
              value: variant.stroke.value,
            },
          }
        : undefined,
    }));

  return {
    key: `palette-${key}`,
    name: `Palette ${palette.name}`,
    background: {
      color: palette.background,
    },
    blend: {
      enable: true,
      mode: palette.blendMode,
    },
    particles: {
      number: {
        value: 200,
      },
      shape: {
        type: "circle",
      },
      paint: paint.length === 1 ? paint[0] : paint,
      size: {
        value: {
          min: 10,
          max: 15,
        },
      },
      move: {
        enable: true,
        speed: 2,
      },
    },
    palette: key,
  };
};

export default Object.entries(palettes).map(([k, value]) => getPaletteOptions(k, value)) satisfies ISourceOptions[];
