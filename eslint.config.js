// https://docs.expo.dev/guides/using-eslint/
const { defineConfig } = require('eslint/config');
const expoConfig = require("eslint-config-expo/flat");

module.exports = defineConfig([
  // Global ignores must live in their own object (no other keys) to apply
  // across the whole run — otherwise build output gets linted.
  {
    ignores: ["dist/**"],
  },
  expoConfig,
  {
    rules: {
      "react-hooks/set-state-in-effect": "off",
    },
  },
]);
