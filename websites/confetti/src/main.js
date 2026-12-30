import { createEngine } from '@tsparticles/engine';
import { createConfetti } from '@tsparticles/confetti';
import { createConfettiWorkerProfile } from '@tsparticles/confetti/worker-profile';
import { createRibbons } from '@tsparticles/ribbons';
import { createSceneHost, isWorkerSceneHandle } from '@tsparticles/worker/host';
import confettiWorkerUrl from './confetti.worker.ts?worker&url';
import './style.css';
import './cookie-consent.js';
import ace from 'ace-builds';
import { js_beautify } from 'js-beautify';
import 'ace-builds/src-noconflict/mode-javascript';
import 'ace-builds/src-noconflict/mode-html';
import 'ace-builds/src-noconflict/theme-monokai';
import 'ace-builds/src-noconflict/theme-xcode';
import javascriptWorkerUrl from 'ace-builds/src-noconflict/worker-javascript.js?url';
import htmlWorkerUrl from 'ace-builds/src-noconflict/worker-html.js?url';
import cssWorkerUrl from 'ace-builds/src-noconflict/worker-css.js?url';
import {
  applyTranslations,
  currentLocale,
  getLanguageName,
  setLocale,
  supportedLocales,
  t,
} from './i18n';

ace.config.setModuleUrl('ace/mode/javascript_worker', javascriptWorkerUrl);
ace.config.setModuleUrl('ace/mode/html_worker', htmlWorkerUrl);
ace.config.setModuleUrl('ace/mode/css_worker', cssWorkerUrl);

const engine = createEngine();
const confetti = createConfetti(engine);
const ribbons = createRibbons(engine);
const confettiWorkerHost = createSceneHost({
  engine,
  profile: createConfettiWorkerProfile(confettiWorkerUrl),
});

window.confetti = confetti;
window.ribbons = ribbons;

const editors = [];
let workerDemoScene;

let activeIntervals = [];
let activeTimeouts = [];

function cleanupActiveEffects() {
  activeIntervals.forEach(clearInterval);
  activeIntervals = [];
  activeTimeouts.forEach(clearTimeout);
  activeTimeouts = [];
}

async function stopWorkerDemo() {
  const status = document.getElementById('workerDemoStatus');

  try {
    if (workerDemoScene) {
      await workerDemoScene.destroy();
      workerDemoScene = undefined;
    }

    document.getElementById('workerDemoCanvas').replaceChildren();
    status.textContent = t('workerDemo.statusStopped');
    document.getElementById('workerDemoStart').disabled = false;
    document.getElementById('workerDemoStop').disabled = true;
  } catch (error) {
    console.error('Could not stop confetti worker demo', error);
    status.textContent = `${t('workerDemo.statusError')} ${error instanceof Error ? error.message : String(error)}`;
  }
}

async function startWorkerDemo() {
  const startButton = document.getElementById('workerDemoStart'),
    stopButton = document.getElementById('workerDemoStop'),
    canvasContainer = document.getElementById('workerDemoCanvas'),
    status = document.getElementById('workerDemoStatus');

  startButton.disabled = true;
  stopButton.disabled = true;
  status.textContent = t('workerDemo.statusStarting');

  try {
    if (workerDemoScene) {
      await workerDemoScene.destroy();
      workerDemoScene = undefined;
    }

    const canvas = document.createElement('canvas');
    const useWorker = document.getElementById('workerDemoUseWorker').checked;

    canvas.className = 'worker-demo-canvas';
    canvas.width = 900;
    canvas.height = 260;
    canvas.setAttribute('aria-label', t('workerDemo.canvasLabel'));
    canvasContainer.replaceChildren(canvas);

    const params = {
      id: 'confetti-worker-preview',
      element: canvas,
      options: {
        worker: useWorker,
        fullScreen: false,
        detectRetina: false,
        fpsLimit: 60,
        particles: {
          number: { value: 0 },
          color: { value: ['#ff4d6d', '#ffd166', '#06d6a0', '#4cc9f0'] },
          move: {
            enable: true,
            direction: 'bottom',
            gravity: { enable: true, acceleration: 5 },
            outModes: { default: 'destroy' },
            speed: { min: 8, max: 14 },
          },
          rotate: {
            value: { min: 0, max: 360 },
            animation: { enable: true, speed: 30 },
          },
          shape: { type: ['circle', 'square'] },
          size: { value: { min: 4, max: 9 } },
        },
        emitters: {
          life: { count: 1, duration: 0.1 },
          position: { x: 50, y: 0 },
          rate: { delay: 0, quantity: 0 },
          size: { width: 100, height: 0 },
          startCount: 80,
        },
      },
    };
    const scene = useWorker ? await confettiWorkerHost.load(params) : await engine.load(params);

    if (!scene) {
      canvasContainer.replaceChildren();
      status.textContent = t('workerDemo.statusUnavailable');

      return;
    }

    workerDemoScene = scene;
    status.textContent = useWorker
      ? isWorkerSceneHandle(scene)
        ? t('workerDemo.statusWorker')
        : t('workerDemo.statusFallback')
      : t('workerDemo.statusLocal');
    stopButton.disabled = false;
  } catch (error) {
    console.error('Confetti worker demo failed', error);
    status.textContent = `${t('workerDemo.statusError')} ${error instanceof Error ? error.message : String(error)}`;
    canvasContainer.replaceChildren();
  } finally {
    startButton.disabled = false;
    stopButton.disabled = !workerDemoScene;
  }
}

const sharePlatformTemplates = {
  facebook: (url) => `https://www.facebook.com/sharer/sharer.php?u=${url}`,
  x: (url, text) => `https://x.com/intent/tweet?url=${url}&text=${text}`,
  linkedin: (url) => `https://www.linkedin.com/sharing/share-offsite/?url=${url}`,
  reddit: (url, text) => `https://www.reddit.com/submit?url=${url}&title=${text}`,
  telegram: (url, text) => `https://t.me/share/url?url=${url}&text=${text}`,
  whatsapp: (url, text) => `https://wa.me/?text=${text}%20${url}`,
  email: (url, text) => `mailto:?subject=${text}&body=${url}`,
};
const shareDesktopOrder = ['facebook', 'x', 'linkedin', 'reddit', 'telegram', 'whatsapp', 'email'];
const shareMobileOrder = ['x', 'whatsapp', 'telegram', 'facebook', 'linkedin', 'reddit', 'email'];

let activeTheme = 'dark';
let currentStep = parseInt(localStorage.getItem('tsparticles-confetti/theme'), 10) || 0;

const prefersLightTheme = window.matchMedia && window.matchMedia('(prefers-color-scheme: light)');
const themes = {
  light: 'ace/theme/xcode',
  dark: 'ace/theme/monokai',
};

const getPreferedTheme = function () {
  return prefersLightTheme ? (prefersLightTheme.matches ? 'light' : 'dark') : 'dark';
};

const updateShareLinks = function () {
  const encodedUrl = encodeURIComponent(window.location.href);
  const encodedText = encodeURIComponent(document.title || 'tsParticles Confetti');

  Array.from(document.querySelectorAll('[data-share-link]')).forEach((link) => {
    const platform = link.getAttribute('data-share-link');
    const template = sharePlatformTemplates[platform];

    if (!template) {
      return;
    }

    link.setAttribute('href', template(encodedUrl, encodedText));
  });
};

const canTrackAnalytics = function () {
  return !!window.gtag;
};

const trackShare = function (platform) {
  if (!canTrackAnalytics() || !window.gtag) {
    return;
  }

  window.gtag('event', 'share_click', {
    method: platform,
    page_path: window.location.pathname,
    page_title: document.title,
  });
};

const trackCopyLink = function () {
  if (!canTrackAnalytics() || !window.gtag) {
    return;
  }

  window.gtag('event', 'share_copy_link', {
    method: 'copy_link',
    page_path: window.location.pathname,
    page_title: document.title,
  });
};

const updateShareOrder = function () {
  const currentOrder = window.matchMedia('(max-width: 768px)').matches
    ? shareMobileOrder
    : shareDesktopOrder;

  Array.from(document.querySelectorAll('.social-share')).forEach((shareContainer) => {
    const linksByPlatform = {};

    Array.from(shareContainer.querySelectorAll('[data-share-link]')).forEach((link) => {
      const platform = link.getAttribute('data-share-link');

      if (platform) {
        linksByPlatform[platform] = link;
      }
    });

    currentOrder.forEach((platform) => {
      const link = linksByPlatform[platform];

      if (link) {
        shareContainer.appendChild(link);
      }
    });

    const copyButton = shareContainer.querySelector('#shareCopyLinkButton');

    if (copyButton) {
      shareContainer.appendChild(copyButton);
    }
  });
};

const setupShareActions = function () {
  const shareDropdown = document.querySelector('.share-menu');

  if (shareDropdown) {
    document.addEventListener('click', (event) => {
      if (!shareDropdown.contains(event.target)) {
        shareDropdown.removeAttribute('open');
      }
    });
  }

  Array.from(document.querySelectorAll('[data-share-link]')).forEach((link) => {
    const platform = link.getAttribute('data-share-link') || 'unknown';

    link.addEventListener('click', () => {
      trackShare(platform);
    });
  });

  Array.from(document.querySelectorAll('#shareCopyLinkButton')).forEach((copyButton) => {
    copyButton.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(window.location.href);

        const originalLabel = copyButton.textContent;

        copyButton.textContent = t('copied');

        trackCopyLink();

        window.setTimeout(() => {
          copyButton.textContent = originalLabel;
        }, 1800);
      } catch (err) {
        console.error('Unable to copy share link.', err);
      }
    });
  });
};

const setTheme = function (isAuto, theme) {
  if (isAuto) {
    document.body.setAttribute('auto-theme', true);

    activeTheme = getPreferedTheme();
  } else {
    document.body.removeAttribute('auto-theme');

    activeTheme = theme;
  }

  document.body.setAttribute('data-theme', activeTheme);

  editors.forEach(function (editor) {
    editor.setTheme(themes[activeTheme]);
  });
};

const handleSystemThemeChange = () => {
  if (currentStep === 0) {
    setTheme(true);
  }
};

const updateTheme = function (step) {
  currentStep = step;

  switch (step) {
    case 0:
      setTheme(true);

      prefersLightTheme && prefersLightTheme.addEventListener('change', handleSystemThemeChange);

      break;

    case 1:
    case 2:
      setTheme(false, step === 1 ? 'dark' : 'light');

      prefersLightTheme && prefersLightTheme.removeEventListener('change', handleSystemThemeChange);

      break;
  }

  localStorage.setItem('tsparticles-confetti/theme', currentStep);
};

updateTheme(currentStep);

document.getElementById('themeToggle').addEventListener('click', function () {
  updateTheme(++currentStep % 3);
});

function toPercentPosition(position) {
  return {
    x: position.x === undefined ? undefined : position.x * 100,
    y: position.y === undefined ? undefined : position.y * 100,
  };
}

const modes = [
  {
    id: 'cannon',
    nameKey: 'modes.cannon.name',
    description: [
      {
        cssClass: '',
        key: 'modes.cannon.description.0',
      },
    ],
    fn: function () {
      confetti({
        count: 100,
        spread: 70,
        position: toPercentPosition({ y: 0.6 }),
      });
    },
  },

  {
    id: 'random',
    nameKey: 'modes.random.name',
    description: [
      {
        cssClass: '',
        key: 'modes.random.description.0',
      },
    ],
    fn: function () {
      function randomInRange(min, max) {
        return engine.getRandom() * (max - min) + min;
      }

      confetti({
        angle: randomInRange(55, 125),
        spread: randomInRange(50, 70),
        count: randomInRange(50, 100),
        position: toPercentPosition({ y: 0.6 }),
      });
    },
  },

  {
    id: 'realistic',
    nameKey: 'modes.realistic.name',
    description: [
      {
        cssClass: '',
        key: 'modes.realistic.description.0',
      },
    ],
    fn: function () {
      const count = 200,
        defaults = {
          position: toPercentPosition({ y: 0.7 }),
        };

      function fire(particleRatio, opts) {
        confetti(
          Object.assign({}, defaults, opts, {
            count: Math.floor(count * particleRatio),
          })
        );
      }

      fire(0.25, {
        spread: 26,
        startVelocity: 55,
      });

      fire(0.2, {
        spread: 60,
      });

      fire(0.35, {
        spread: 100,
        decay: 0.91,
        scalar: 0.8,
      });

      fire(0.1, {
        spread: 120,
        startVelocity: 25,
        decay: 0.92,
        scalar: 1.2,
      });

      fire(0.1, {
        spread: 120,
        startVelocity: 45,
      });
    },
  },

  {
    id: 'hearts',
    nameKey: 'modes.hearts.name',
    description: [
      {
        cssClass: '',
        key: 'modes.hearts.description.0',
      },
      {
        cssClass: 'center',
        key: 'modes.hearts.description.1',
      },
    ],
    fn: function () {
      const defaults = {
        spread: 360,
        ticks: 100,
        gravity: 0,
        decay: 0.94,
        startVelocity: 30,
        shapes: ['heart'],
        colors: ['FFC0CB', 'FF69B4', 'FF1493', 'C71585'],
      };

      confetti({
        ...defaults,
        count: 50,
        scalar: 2,
      });

      confetti({
        ...defaults,
        count: 25,
        scalar: 3,
      });

      confetti({
        ...defaults,
        count: 10,
        scalar: 4,
      });
    },
  },

  {
    id: 'stars',
    nameKey: 'modes.stars.name',
    description: [
      {
        cssClass: '',
        key: 'modes.stars.description.0',
      },
      {
        cssClass: 'center',
        key: 'modes.stars.description.1',
      },
    ],
    fn: function () {
      const defaults = {
        spread: 360,
        ticks: 50,
        gravity: 0,
        decay: 0.94,
        startVelocity: 30,
        shapes: ['star'],
        colors: ['FFE400', 'FFBD00', 'E89400', 'FFCA6C', 'FDFFB8'],
      };

      function shoot() {
        confetti({
          ...defaults,
          count: 40,
          scalar: 1.2,
          shapes: ['star'],
        });

        confetti({
          ...defaults,
          count: 10,
          scalar: 0.75,
          shapes: ['circle'],
        });
      }

      setTimeout(shoot, 0);
      setTimeout(shoot, 100);
      setTimeout(shoot, 200);
    },
  },

  {
    id: 'emoji',
    nameKey: 'modes.emoji.name',
    description: [
      {
        cssClass: '',
        key: 'modes.emoji.description.0',
      },
      {
        cssClass: 'center',
        key: 'modes.emoji.description.1',
      },
    ],
    fn: function () {
      const defaults = {
        spread: 360,
        ticks: 100,
        gravity: 0,
        decay: 0.94,
        startVelocity: 30,
      };

      function shoot() {
        confetti({
          ...defaults,
          count: 30,
          scalar: 1.2,
          shapes: ['circle', 'square'],
          colors: ['#a864fd', '#29cdff', '#78ff44', '#ff718d', '#fdff6a'],
        });

        confetti({
          ...defaults,
          count: 20,
          scalar: 2,
          shapes: ['emoji'],
          shapeOptions: {
            emoji: {
              value: ['🦄', '🌈'],
            },
          },
        });
      }

      setTimeout(shoot, 0);
      setTimeout(shoot, 100);
      setTimeout(shoot, 200);
    },
  },

  {
    id: 'images',
    nameKey: 'modes.images.name',
    description: [
      {
        cssClass: '',
        key: 'modes.images.description.0',
      },
      {
        cssClass: 'center',
        key: 'modes.images.description.1',
      },
    ],
    fn: function () {
      confetti({
        spread: 360,
        ticks: 200,
        gravity: 1,
        decay: 0.94,
        startVelocity: 30,
        count: 100,
        scalar: 3,
        shapes: ['image'],
        shapeOptions: {
          image: [
            {
              src: 'https://particles.js.org/images/fruits/apple.png',
              width: 32,
              height: 32,
            },
            {
              src: 'https://particles.js.org/images/fruits/avocado.png',
              width: 32,
              height: 32,
            },
            {
              src: 'https://particles.js.org/images/fruits/banana.png',
              width: 32,
              height: 32,
            },
            {
              src: 'https://particles.js.org/images/fruits/berries.png',
              width: 32,
              height: 32,
            },
            {
              src: 'https://particles.js.org/images/fruits/cherry.png',
              width: 32,
              height: 32,
            },
            {
              src: 'https://particles.js.org/images/fruits/grapes.png',
              width: 32,
              height: 32,
            },
            {
              src: 'https://particles.js.org/images/fruits/lemon.png',
              width: 32,
              height: 32,
            },
            {
              src: 'https://particles.js.org/images/fruits/orange.png',
              width: 32,
              height: 32,
            },
            {
              src: 'https://particles.js.org/images/fruits/peach.png',
              width: 32,
              height: 32,
            },
            {
              src: 'https://particles.js.org/images/fruits/pear.png',
              width: 32,
              height: 32,
            },
            {
              src: 'https://particles.js.org/images/fruits/pepper.png',
              width: 32,
              height: 32,
            },
            {
              src: 'https://particles.js.org/images/fruits/plum.png',
              width: 32,
              height: 32,
            },
            {
              src: 'https://particles.js.org/images/fruits/star.png',
              width: 32,
              height: 32,
            },
            {
              src: 'https://particles.js.org/images/fruits/strawberry.png',
              width: 32,
              height: 32,
            },
            {
              src: 'https://particles.js.org/images/fruits/watermelon.png',
              width: 32,
              height: 32,
            },
            {
              src: 'https://particles.js.org/images/fruits/watermelon_slice.png',
              width: 32,
              height: 32,
            },
          ],
        },
      });
    },
  },

  {
    id: 'fireworks',
    nameKey: 'modes.fireworks.name',
    description: [
      {
        cssClass: '',
        key: 'modes.fireworks.description.0',
      },
    ],
    fn: function () {
      cleanupActiveEffects();

      const duration = 15 * 1000,
        animationEnd = Date.now() + duration,
        defaults = { startVelocity: 30, spread: 360, ticks: 60, zIndex: 0 };

      function randomInRange(min, max) {
        return engine.getRandom() * (max - min) + min;
      }

      const interval = setInterval(function () {
        const timeLeft = animationEnd - Date.now();

        if (timeLeft <= 0) {
          return clearInterval(interval);
        }

        const particleCount = 50 * (timeLeft / duration);

        confetti(
          Object.assign({}, defaults, {
            count: particleCount,
            position: toPercentPosition({
              x: randomInRange(0.1, 0.3),
              y: engine.getRandom() - 0.2,
            }),
          })
        );
        confetti(
          Object.assign({}, defaults, {
            count: particleCount,
            position: toPercentPosition({
              x: randomInRange(0.7, 0.9),
              y: engine.getRandom() - 0.2,
            }),
          })
        );
      }, 250);

      activeIntervals.push(interval);
    },
  },

  {
    id: 'snow',
    nameKey: 'modes.snow.name',
    description: [
      {
        cssClass: '',
        key: 'modes.snow.description.0',
      },
    ],
    fn: function () {
      const duration = 15 * 1000,
        animationEnd = Date.now() + duration;

      let skew = 1;

      function randomInRange(min, max) {
        return engine.getRandom() * (max - min) + min;
      }

      (function frame() {
        const timeLeft = animationEnd - Date.now(),
          ticks = Math.max(200, 500 * (timeLeft / duration));

        skew = Math.max(0.8, skew - 0.001);

        confetti({
          count: 1,
          startVelocity: 0,
          ticks: ticks,
          position: toPercentPosition({
            x: engine.getRandom(),
            y: engine.getRandom() * skew - 0.2,
          }),
          colors: ['#ffffff'],
          shapes: ['circle'],
          gravity: randomInRange(0.4, 0.6),
          scalar: randomInRange(0.4, 1),
          drift: randomInRange(-0.4, 0.4),
        });

        if (timeLeft > 0) {
          requestAnimationFrame(frame);
        }
      })();
    },
  },

  {
    id: 'continuous',
    nameKey: 'modes.continuous.name',
    description: [
      {
        cssClass: '',
        key: 'modes.continuous.description.0',
      },
      {
        cssClass: 'center',
        key: 'modes.continuous.description.1',
      },
    ],
    fn: function () {
      const end = Date.now() + 15 * 1000;

      const colors = ['#bb0000', '#ffffff'];

      (function frame() {
        confetti({
          count: 2,
          angle: 60,
          spread: 55,
          position: toPercentPosition({ x: 0 }),
          colors: colors,
        });

        confetti({
          count: 2,
          angle: 120,
          spread: 55,
          position: toPercentPosition({ x: 1 }),
          colors: colors,
        });

        if (Date.now() < end) {
          requestAnimationFrame(frame);
        }
      })();
    },
  },

  {
    id: 'customShapes',
    nameKey: 'modes.customShapes.name',
    description: [
      {
        cssClass: '',
        key: 'modes.customShapes.description.0',
      },
      {
        cssClass: 'center',
        key: 'modes.customShapes.description.1',
      },
    ],
    fn: function () {
      const defaults = {
        scalar: 2,
        spread: 270,
        count: 25,
        position: toPercentPosition({ y: 0.4 }),
        startVelocity: 35,
      };

      confetti({
        ...defaults,
        shapes: ['image'],
        shapeOptions: {
          image: {
            src: 'https://particles.js.org/images/pumpkin.svg',
            replaceColor: true,
            width: 32,
            height: 40,
          },
        },
        colors: ['#ff9a00', '#ff7400', '#ff4d00'],
      });
      confetti({
        ...defaults,
        shapes: ['image'],
        shapeOptions: {
          image: {
            src: 'https://particles.js.org/images/pine-tree.svg',
            replaceColor: true,
            width: 271,
            height: 351.5,
          },
        },
        colors: ['#8d960f', '#be0f10', '#445404'],
      });
      confetti({
        ...defaults,
        shapes: ['heart'],
        colors: ['#f93963', '#a10864', '#ee0b93'],
      });
    },
  },

  {
    id: 'custom',
    nameKey: 'modes.custom.name',
    description: [
      {
        cssClass: '',
        key: 'modes.custom.description.0',
      },
    ],
    fn: function () {
      (async () => {
        const canvas = document.getElementById('my-canvas');

        canvas.confetti = canvas.confetti || (await confetti.create(canvas, {}));

        canvas.confetti({
          spread: 70,
          position: toPercentPosition({ y: 0.5 }),
        });
      })();
    },
  },

  {
    id: 'confetti-ribbons',
    nameKey: 'modes.confettiRibbons.name',
    description: [
      {
        cssClass: '',
        key: 'modes.confettiRibbons.description.0',
      },
      {
        cssClass: 'center',
        key: 'modes.confettiRibbons.description.1',
      },
    ],
    fn: function () {
      cleanupActiveEffects();

      const duration = 6000,
        animationEnd = Date.now() + duration,
        confettiInterval = setInterval(function () {
          if (Date.now() >= animationEnd) {
            return clearInterval(confettiInterval);
          }

          confetti({
            count: 8,
            angle: 90,
            spread: 70,
            position: toPercentPosition({ x: engine.getRandom(), y: 0 }),
            gravity: 1.2,
            ticks: 0,
            colors: ['#FFD700', '#FF69B4', '#00CED1', '#FF4500'],
          });
        }, 50);

      activeIntervals.push(confettiInterval);

      const ribbonStartTimeout = setTimeout(function () {
        ribbons({
          colors: ['#FF4500', '#FFD700', '#FF69B4', '#00CED1'],
        });

        const ribbonsInterval = setInterval(function () {
          if (Date.now() >= animationEnd) {
            return clearInterval(ribbonsInterval);
          }

          ribbons({
            colors: ['#FF4500', '#FFD700', '#FF69B4', '#00CED1'],
          });
        }, 2000);

        activeIntervals.push(ribbonsInterval);
      }, 2000);

      activeTimeouts.push(ribbonStartTimeout);
    },
  },
];

function renderModes(modes) {
  return modes
    .map(
      (mode) => `
    <div class="container">
      <div class="group" data-name="${mode.id}">
        <div class="flex-rows">
          <div class="left">
            <h2>
              <a href="#${mode.id}" id="${mode.id}" class="anchor">
                ${t(mode.nameKey)}
              </a>
            </h2>
            <button class="run">
              ${t('run')}
              <span class="icon">
                <svg class="icon">
                  <use xlink:href="#run"></use>
                </svg>
              </span>
            </button>
          </div>
          <div class="description">
            ${mode.description.map((d) => `<p class="${d.cssClass}">${t(d.key)}</p>`).join('')}
          </div>
        </div>
        <div class="editor"></div>
        ${
          mode.id === 'custom'
            ? `
          <div class="flex-rows">
            <canvas
              id="my-canvas"
              style="width: 100%; height: 380px; max-width: 1000px"
              class="custom-canvas"
            ></canvas>
          </div>
        `
            : ''
        }
      </div>
    </div>
  `
    )
    .join('\n');
}

function pretty(val) {
  return js_beautify(val, {
    indent_size: 2,
    brace_style: 'preserve-inline',
  });
}

function getCode(name) {
  const mode = modes.find((t) => t.id === name);

  let code = pretty(mode.fn.toString());

  code = code
    .split('\n')
    .slice(1)
    .slice(0, -1)
    .map(function (s) {
      return s.trim();
    })
    .join('\n');

  return pretty(code);
}

function initLanguageSelect() {
  const select = document.getElementById('languageSelect');

  if (!select) {
    return;
  }

  select.innerHTML = supportedLocales
    .map((locale) => {
      const selected = locale === currentLocale ? ' selected' : '';

      return `<option value="${locale}"${selected}>${getLanguageName(locale)}</option>`;
    })
    .join('');

  select.addEventListener('change', () => {
    setLocale(select.value);
  });
}

document.addEventListener('DOMContentLoaded', async () => {
  applyTranslations();

  initLanguageSelect();

  // IMPORTANT: All tsParticles plugins (confetti, ribbons, etc.) must be registered
  // BEFORE the engine is initialized via engine.load(). Once engine.load() runs
  // (triggered by any confetti() or ribbons() call), PluginManager.init() is called
  // and any subsequent pluginManager.register() will throw:
  //   "Register plugins can only be done before calling tsParticles.load()"
  // We register both confetti and ribbons upfront to guarantee all plugins are
  // available regardless of which demo the user runs first.
  await Promise.all([confetti.init(), ribbons.init()]);

  document.getElementById('workerDemoStart').addEventListener('click', startWorkerDemo);
  document.getElementById('workerDemoStop').addEventListener('click', stopWorkerDemo);

  updateShareLinks();
  updateShareOrder();
  setupShareActions();

  window.addEventListener('resize', updateShareOrder);

  Array.from(document.querySelectorAll('.html-group')).forEach(function (group) {
    const codeElem = group.querySelector('.editor'),
      editor = ace.edit(codeElem);

    editor.setTheme(themes[activeTheme]);

    editor.session.setMode('ace/mode/html');
    editor.session.setUseSoftTabs(true);
    editor.session.setTabSize(2);

    const count = editor.session.getLength();

    codeElem.style.minHeight = 14 * count + 1 + 'px';
    codeElem.style.height = count + 'rem';

    editors.push(editor);
  });

  document.getElementById('confetti-modes').innerHTML = renderModes(modes);

  Array.from(document.querySelectorAll('.group')).forEach(function (group) {
    const name = group.getAttribute('data-name'),
      button = group.querySelector('.run'),
      codeElem = group.querySelector('.editor'),
      editor = ace.edit(codeElem);

    editor.setTheme(themes[activeTheme]);

    editor.session.on('changeMode', function (e, session) {
      if ('ace/mode/javascript' === session.getMode().$id) {
        if (!!session.$worker) {
          session.$worker.send('setOptions', [
            {
              esversion: 9,
              esnext: false,
            },
          ]);
        }
      }
    });

    editor.session.setMode('ace/mode/javascript');
    editor.session.setUseSoftTabs(true);
    editor.session.setTabSize(2);
    editor.session.setValue(getCode(name));

    const count = editor.session.getLength();

    codeElem.style.minHeight = 14 * count + 1 + 'px';
    codeElem.style.height = count + 'rem';

    button.addEventListener('click', (ev) => {
      if (ev && typeof ev.preventDefault === 'function') {
        ev.preventDefault();
      }

      cleanupActiveEffects();

      try {
        eval(editor.getValue());
      } catch (err) {
        console.error(err);
      }
    });

    editors.push(editor);
  });
});
