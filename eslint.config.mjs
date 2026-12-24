import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

export default defineConfig([
  ...nextVitals,
  ...nextTs,
  // frontend/ is plain browser script that shares globals, so module lint rules do not apply.
  globalIgnores(["frontend/**", "dist/**", ".vinext/**", ".wrangler/**", ".sites-runtime/**", "outputs/**", "work/**"]),
]);
