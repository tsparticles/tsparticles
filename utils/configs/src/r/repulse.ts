import type { ISourceOptions } from "@tsparticles/core";

const options: ISourceOptions = {
  key: "repulse",
  name: "Repulse",
  particles: {
    groups: {
      green: {
        number: {
          value: 30,
        },
        paint: {
          fill: {
            color: {
              value: "#00ff00",
            },
            enable: true,
          },
        },
        repulse: {
          enabled: true,
          distance: 50,
          factor: 20,
        },
      },
      yellow: {
        number: {
          value: 30,
        },
        paint: {
          fill: {
            color: {
              value: "#ffff00",
            },
            enable: true,
          },
        },
        repulse: {
          enabled: false,
          distance: 0,
        },
      },
      blue: {
        number: {
          value: 30,
        },
        paint: {
          fill: {
            color: {
              value: "#0000ff",
            },
            enable: true,
          },
        },
        repulse: {
          enabled: true,
          distance: 50,
        },
      },
      cyan: {
        number: {
          value: 30,
        },
        paint: {
          fill: {
            color: {
              value: "#00ffff",
            },
            enable: true,
          },
        },
        repulse: {
          enabled: false,
          distance: 0,
        },
      },
    },
    number: {
      value: 80,
      density: {
        enable: true,
      },
    },
    paint: {
      fill: {
        color: {
          value: "#ff0000",
          animation: {
            enable: false,
            speed: 20,
            sync: true,
          },
        },
        enable: true,
      },
    },
    shape: {
      type: "circle",
    },
    opacity: {
      value: 1,
    },
    size: {
      value: 14,
    },
    links: {
      enable: true,
      distance: 100,
      color: "#f0f0f0",
      opacity: 0.4,
      width: 1,
    },
    move: {
      enable: true,
      speed: 3,
    },
  },
  interactivity: {
    events: {
      onClick: {
        enable: true,
        mode: "push",
      },
    },
    modes: {
      push: {
        quantity: 4,
      },
    },
  },
  background: {
    color: "#0d0d0d",
  },
};

export default options;
