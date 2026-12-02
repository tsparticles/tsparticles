import tsParser from "@typescript-eslint/parser";
import angularPlugin from "@angular-eslint/eslint-plugin";

const recommendedAngularRules = Object.fromEntries(
  Object.entries(angularPlugin.rules)
    .filter(([, rule]) => rule.meta?.docs?.recommended === "recommended")
    .map(([name]) => [`@angular-eslint/${name}`, "error"]),
);

export default [
  {
    ignores: ["projects/**", "node_modules/**", "www/**", "dist/**"],
  },
  {
    files: ["**/*.ts"],
    languageOptions: {
      parser: tsParser,
      parserOptions: {
        project: ["tsconfig.json", "e2e/tsconfig.json"],
        createDefaultProgram: true,
      },
      sourceType: "module",
      ecmaVersion: "latest",
    },
    plugins: {
      "@angular-eslint": angularPlugin,
    },
    rules: {
      ...recommendedAngularRules,
      "@angular-eslint/no-empty-lifecycle-method": "off",
      "@angular-eslint/use-lifecycle-interface": "off",
      "@angular-eslint/prefer-inject": "off",
      "@angular-eslint/prefer-standalone": "off",
      "@angular-eslint/component-class-suffix": [
        "error",
        {
          suffixes: ["Page", "Component"],
        },
      ],
      "@angular-eslint/component-selector": [
        "error",
        {
          type: "element",
          prefix: "app",
          style: "kebab-case",
        },
      ],
      "@angular-eslint/directive-selector": [
        "error",
        {
          type: "attribute",
          prefix: "app",
          style: "camelCase",
        },
      ],
    },
  },
];
