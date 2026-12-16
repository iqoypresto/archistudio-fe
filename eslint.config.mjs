import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";
import { spvDesignPlugin } from "./scripts/eslint-spv-design.mjs";

const relativeImportPatterns = (target) =>
  Array.from({ length: 8 }, (_, index) => `${"../".repeat(index + 1)}${target}/**`);

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    files: ["src/workspaces/fields/supervisor/**/*.tsx"],
    plugins: { "spv-design": spvDesignPlugin },
    rules: { "spv-design/tokens": "error" },
  },
  {
    files: ["src/core/**/*"],
    rules: {
      "no-restricted-imports": ["error", {
        patterns: [
          {
            group: [
              "@/workspaces/**",
              ...relativeImportPatterns("workspaces"),
            ],
            message: "Core may not depend on workspace business code.",
          },
          {
            group: ["@/shared/components/**", ...relativeImportPatterns("shared/components")],
            message: "Core may not depend on shared UI components.",
          },
        ],
      }],
    },
  },
  {
    files: ["src/shared/**/*"],
    rules: {
      "no-restricted-imports": ["error", {
        patterns: [{
          group: ["@/workspaces/**", ...relativeImportPatterns("workspaces")],
          message: "Shared code may not depend on workspace business code.",
        }],
      }],
    },
  },
  {
    files: ["src/workspaces/office/**/*"],
    rules: {
      "no-restricted-imports": ["error", {
        patterns: [{
          group: ["@/workspaces/fields/**", ...relativeImportPatterns("fields")],
          message: "Office may not import field workspace code.",
        }],
      }],
    },
  },
  {
    files: ["src/workspaces/fields/supervisor/**/*"],
    rules: {
      "no-restricted-imports": ["error", {
        patterns: [{
          group: [
            "@/workspaces/office/**",
            "@/workspaces/fields/site-manager/**",
            ...relativeImportPatterns("office"),
            ...relativeImportPatterns("site-manager"),
          ],
          message: "Supervisor may not import Office or Site Manager workspace code.",
        }],
      }],
    },
  },
  {
    files: ["src/workspaces/fields/site-manager/**/*"],
    rules: {
      "no-restricted-imports": ["error", {
        patterns: [{
          group: [
            "@/workspaces/office/**",
            "@/workspaces/fields/supervisor/**",
            ...relativeImportPatterns("office"),
            ...relativeImportPatterns("supervisor"),
          ],
          message: "Site Manager may not import Office or Supervisor workspace code.",
        }],
      }],
    },
  },
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Unmodified third-party worker bundle; byte parity is checked in expense-proof.test.mts.
    "public/vendor/browser-image-compression.js",
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
  ]),
]);

export default eslintConfig;
