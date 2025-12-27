const { getDefaultConfig } = require('expo/metro-config');
const path = require('path');

const config = getDefaultConfig(__dirname);

config.resolver = config.resolver || {};
config.resolver.alias = {
  ...(config.resolver.alias || {}),
  tslib: path.resolve(__dirname, 'tslib-shim.js'),
};
config.resolver.extraNodeModules = {
  ...(config.resolver.extraNodeModules || {}),
  // Force tslib consumers to use the shim with a default export.
  tslib: path.resolve(__dirname, 'tslib-shim.js'),
};

module.exports = config;

