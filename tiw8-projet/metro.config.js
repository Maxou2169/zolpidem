const { getDefaultConfig } = require("expo/metro-config");
const path = require("path");

module.exports = (() => {
  const config = getDefaultConfig(__dirname);

  const yjsPath = path.resolve(__dirname, "node_modules/yjs");

  // Force toutes les résolutions de "yjs" vers la même instance
  config.resolver.resolveRequest = (context, moduleName, platform) => {
    if (moduleName === "yjs") {
      return {
        filePath: path.resolve(yjsPath, "dist/yjs.cjs"),
        type: "sourceFile",
      };
    }
    return context.resolveRequest(context, moduleName, platform);
  };

  const { transformer, resolver } = config;

  config.transformer = {
    ...transformer,
    babelTransformerPath: require.resolve("react-native-svg-transformer/expo"),
  };
  config.resolver = {
    ...config.resolver,
    assetExts: resolver.assetExts.filter((ext) => ext !== "svg"),
    sourceExts: [...resolver.sourceExts, "svg"],
  };

  return config;
})();