module.exports = {
  env: {
    browser: true,
    es6: true,
  },
  root: true,
  extends: [
    "eslint:recommended",
    "plugin:@typescript-eslint/eslint-recommended",
    "plugin:@typescript-eslint/recommended",
  ],
  globals: {
    Atomics: "readonly",
    SharedArrayBuffer: "readonly",
  },
  parser: "@typescript-eslint/parser",
  parserOptions: {
    ecmaVersion: 2018, // Allows for the parsing of modern ECMAScript features
    sourceType: "module", // Allows for the use of imports
  },
  plugins: ["@typescript-eslint"],
  rules: {
    "@typescript-eslint/typedef": [
      2,
      {
        arrowParameter: false,
        variableDeclaration: true,
      },
    ],
    "@typescript-eslint/no-unused-vars": [
      2,
      {
        vars: "all",
        args: "after-used",
        ignoreRestSiblings: false,
      },
    ],
    "@typescript-eslint/interface-name-prefix": 0,
    "@typescript-eslint/no-empty-function": 2,
    "@typescript-eslint/no-inferrable-types": [
      0,
      {
        ignoreParameters: true,
      },
    ],
    curly: "error",
    indent: ["error", 2, { SwitchCase: 1 }],
    quotes: ["error", "double"],
    semi: ["error", "always"],
    "no-cond-assign": ["error", "always"],
    "init-declarations": 2,
    "no-console": 2,
    "no-inline-comments": 0,
    eqeqeq: 1,
  },
};
