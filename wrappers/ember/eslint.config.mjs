import ember from "eslint-plugin-ember";
import node from "eslint-plugin-n";
import prettier from "eslint-plugin-prettier";
import qunit from "eslint-plugin-qunit";

const nodeFiles = [
  "./.eslintrc.js",
  "./.prettierrc.js",
  "./.template-lintrc.js",
  "./ember-cli-build.js",
  "./index.js",
  "./testem.js",
  "./blueprints/*/index.js",
  "./config/**/*.js",
  "./tests/dummy/config/**/*.js",
];

export default [
  {
    ignores: ["blueprints/*/files/**", "vendor/**", "dist/**", "tmp/**", "bower_components/**", "coverage/**"],
  },
  {
    files: ["**/*.js"],
    plugins: {
      ember,
      prettier,
      qunit,
    },
    languageOptions: {
      ecmaVersion: 2022,
      sourceType: "module",
      globals: {
        window: "readonly",
        document: "readonly",
        navigator: "readonly",
        location: "readonly",
        console: "readonly",
        setTimeout: "readonly",
        clearTimeout: "readonly",
        process: "readonly",
        require: "readonly",
        module: "readonly",
        __dirname: "readonly",
        __filename: "readonly",
      },
    },
    rules: {
      ...ember.configs.recommended.rules,
      ...qunit.configs.recommended.rules,
      ...prettier.configs.recommended.rules,
    },
  },
  {
    files: nodeFiles,
    plugins: node.configs["flat/recommended"].plugins,
    languageOptions: {
      sourceType: "commonjs",
      globals: node.configs["flat/recommended"].languageOptions.globals,
    },
    rules: {
      ...node.configs["flat/recommended"].rules,
    },
  },
  {
    files: ["tests/**/*-test.js"],
    plugins: { qunit },
    rules: {
      ...qunit.configs.recommended.rules,
    },
  },
];
