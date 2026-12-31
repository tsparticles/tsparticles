import type { ISourceOptions } from "@tsparticles/core";

const options: ISourceOptions = {
  key: "groups",
  name: "Groups",
  particles: {
    groups: {
      green: {
        number: {
          value: 10,
        },
        paint: {
          fill: {
            color: {
              value: "#00ff00",
            },
            enable: true,
          },
        },
      },
      yellow: {
        number: {
          value: 10,
        },
        paint: {
          fill: {
            color: {
              value: "#ffff00",
            },
            enable: true,
          },
        },
      },
      blue: {
        number: {
          value: 10,
        },
        paint: {
          fill: {
            color: {
              value: "#0000ff",
            },
            enable: true,
          },
        },
      },
      cyan: {
        number: {
          value: 10,
        },
        paint: {
          fill: {
            color: {
              value: "#00ffff",
            },
            enable: true,
          },
        },
      },
    },
    number: {
      value: 40,
      density: {
        enable: true,
      },
    },
    paint: {
      fill: {
        color: {
          value: "#f0f0f0",
        },
        enable: true,
      },
    },
    shape: {
      type: "circle",
    },
    opacity: {
      value: 0.5,
    },
    size: {
      value: 10,
    },
    move: {
      enable: true,
      speed: 2,
    },
  },
  background: {
    color: "#0d0d0d",
  },
};

export default options;
