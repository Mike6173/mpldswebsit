import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

// Linting is scoped to the client portal and admin code (see the "lint" script).
// The marketing site predates ESLint here and is not linted yet.
export default defineConfig([...nextVitals, ...nextTs, globalIgnores([".next/**", "out/**", "build/**", "next-env.d.ts", "legacy/**"])]);
