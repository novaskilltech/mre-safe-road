const { getDefaultConfig } = require('expo/metro-config');

/** @type {import('expo/metro-config').MetroConfig} */
const config = getDefaultConfig(__dirname);

// Empêche Metro de piocher les fichiers ESM (import.meta.env)
config.resolver.unstable_conditionNames = ['require', 'browser', 'react-native'];
config.resolver.resolverMainFields = ['react-native', 'browser', 'main'];

module.exports = config;
