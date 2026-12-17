const path = require('path');
const { getDefaultConfig } = require('expo/metro-config');
const { withNativeWind } = require('nativewind/metro');

// Absolute paths, so this also works when a tool is run from the repo root.
module.exports = withNativeWind(getDefaultConfig(__dirname), {
  input: path.join(__dirname, 'global.css'),
  configPath: path.join(__dirname, 'tailwind.config.ts'),
});
