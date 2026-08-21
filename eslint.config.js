import js from "@eslint/js";
import tseslint from "typescript-eslint";

export default tseslint.config(
  js.configs.recommended,
  ...tseslint.configs.recommended,
  {
    files: ["packages/**/*.ts", "apps/worker/**/*.ts"],
    rules: {
      "@typescript-eslint/no-explicit-any": "error",
      "@typescript-eslint/no-unused-vars": "warn",
    },
  },
  {
    // apps/web has its own Next.js-generated eslint.config.mjs — don't double-lint it here
    ignores: ["apps/web/**", "**/dist/**", "**/node_modules/**", "**/.next/**"],
  }
);
