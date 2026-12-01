import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";
export default defineConfig([...nextVitals, ...nextTs,
  { rules: { "react-hooks/set-state-in-effect": "off", "react-hooks/immutability": "off", "react-hooks/purity": "off" } },
  // Reproduction scripts in verification bundles are archived evidence.
  globalIgnores([".next/**", "node_modules/**", "next-env.d.ts", "coverage/**", "docs/revo-009b1-media/**/runner/**", ".kilo/skills/**"])
]);
