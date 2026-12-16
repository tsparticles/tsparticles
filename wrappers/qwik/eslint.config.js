import tsParser from "@typescript-eslint/parser";
import tsPlugin from "@typescript-eslint/eslint-plugin";
import qwikPlugin from "eslint-plugin-qwik";

export default [
  {
    ignores: [
      "**/*.log",
      "**/.DS_Store",
      "*.",
      ".vscode/settings.json",
      ".history/**",
      ".yarn/**",
      "bazel-*",
      "bazel-bin/**",
      "bazel-out/**",
      "bazel-qwik/**",
      "bazel-testlogs/**",
      "dist/**",
      "dist-dev/**",
      "lib/**",
      "lib-types/**",
      "etc/**",
      "external/**",
      "node_modules/**",
      "temp/**",
      "tsc-out/**",
      "tsdoc-metadata.json",
      "target/**",
      "output/**",
      "rollup.config.js",
      "build/**",
      ".cache/**",
      ".vscode/**",
      ".rollup.cache/**",
      "tsconfig.tsbuildinfo",
      "vite.config.ts",
    ],
  },
  {
    files: ["src/**/*.{ts,tsx}"],
    plugins: {
      "@typescript-eslint": tsPlugin,
      qwik: qwikPlugin,
    },
    languageOptions: {
      parser: tsParser,
      parserOptions: {
        project: "./tsconfig.json",
        tsconfigRootDir: import.meta.dirname,
      },
      sourceType: "module",
      ecmaVersion: "latest",
    },
    rules: {
      ...qwikPlugin.configs.recommended.rules,
      "prefer-const": "warn",
      "no-console": "warn",
      "no-debugger": "warn",
      "@typescript-eslint/no-unused-vars": [
        "warn",
        {
          argsIgnorePattern: "^_",
          varsIgnorePattern: "^_",
          caughtErrorsIgnorePattern: "^_",
        },
      ],
      "@typescript-eslint/no-unnecessary-type-assertion": "warn",
      "@typescript-eslint/no-unnecessary-condition": "warn",
      "@typescript-eslint/no-useless-empty-export": "warn",
    },
  },
];
