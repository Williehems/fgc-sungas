// ESLint 9 flat config. Next.js 16 removed `next lint`, so linting runs through
// the ESLint CLI directly (`npm run lint` -> `eslint .`). The next plugin ships
// ready-made flat-config arrays; spread them instead of re-declaring rules.
import nextCoreWebVitals from "eslint-config-next/core-web-vitals";
import nextTypescript from "eslint-config-next/typescript";

const config = [
  {
    ignores: [
      ".next/**",
      "out/**",
      "build/**",
      "node_modules/**",
      "node_modules_old/**",
      "next-env.d.ts",
      "testUpload.mjs",
      "scripts/fix-*.js",
    ],
  },
  ...nextCoreWebVitals,
  ...nextTypescript,
  {
    // Node tooling (scripts/, jest.config.js) is CommonJS by design; the
    // TypeScript rule that bans require() only makes sense for app source.
    files: ["**/*.js", "**/*.cjs"],
    rules: { "@typescript-eslint/no-require-imports": "off" },
  },
];

export default config;
