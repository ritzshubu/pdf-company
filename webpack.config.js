const createExpoWebpackConfigAsync = require('@expo/webpack-config');
const path = require('path');

module.exports = async function (env, argv) {
  const config = await createExpoWebpackConfigAsync(env, argv);

  config.resolve = config.resolve || {};
  config.resolve.alias = {
    ...(config.resolve.alias || {}),
    // Ensure tslib consumers get a default export on web as well.
    tslib: path.resolve(__dirname, 'tslib-shim.js'),
  };

  return config;
};

