#!/usr/bin/env node
/*
 * PostToolUse hook (matcher: Write|Edit).
 *
 * Runs `eslint --fix` on the single file Claude just wrote or edited, and reports any
 * problems ESLint could not fix back to Claude. It calls the local ESLint bin with the
 * running Node binary rather than npx + a shell, so it behaves the same whichever shell
 * runs it and costs no npx resolution on every edit.
 */
import { spawnSync } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");

let raw = "";
process.stdin.setEncoding("utf8");
for await (const chunk of process.stdin) raw += chunk;

let file = "";
try {
  const payload = JSON.parse(raw || "{}");
  file = payload.tool_response?.filePath || payload.tool_input?.file_path || "";
} catch {
  process.exit(0);
}
if (!file) process.exit(0);

const target = path.resolve(file);
// Only this repo's lintable sources.
if (!target.startsWith(ROOT + path.sep)) process.exit(0);
if (!/\.(ts|tsx|mts|js|mjs|jsx)$/i.test(target)) process.exit(0);

const eslintBin = path.join(ROOT, "node_modules", "eslint", "bin", "eslint.js");
const res = spawnSync(process.execPath, [eslintBin, "--fix", target], {
  cwd: ROOT,
  encoding: "utf8",
});

// ESLint could not be launched at all (dependencies not installed): say nothing.
if (res.error) process.exit(0);

// Anything left on stdout is an unfixed problem. Warnings are included: this config
// reports unused variables as warnings, which exit 0, and those are worth hearing about.
const report = (res.stdout?.trim() || res.stderr?.trim() || "").slice(0, 2000);
if (!report) process.exit(0);

process.stdout.write(
  JSON.stringify({
    suppressOutput: true,
    hookSpecificOutput: {
      hookEventName: "PostToolUse",
      additionalContext: `eslint --fix ran on ${path.relative(ROOT, target)}. Problems it could not fix:\n${report}`,
    },
  }),
);
