const { dirname, resolve } = require("path"),
  workerPackageDirectory = dirname(require.resolve("@tsparticles/worker/package.json"));

module.exports = (config) => {
  config.resolve.alias = {
    ...config.resolve.alias,
    "@tsparticles/worker/host$": resolve(workerPackageDirectory, "esm/host.js"),
    "@tsparticles/worker/worker$": resolve(workerPackageDirectory, "esm/worker.js"),
  };
};
