const { getDefaultConfig } = require("expo/metro-config");

const config = getDefaultConfig(__dirname);

// Enable package.json `exports` field resolution with react-native condition
// This makes Metro pick the correct react-native entry from @firebase/auth
config.resolver.unstable_enablePackageExports = true;
config.resolver.unstable_conditionNames = [
  "react-native",
  "require",
  "default",
];

module.exports = config;
