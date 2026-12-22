import fs from "node:fs";
import path from "node:path";
import { execSync } from "node:child_process";

const frontendDir = process.cwd();
const backendDir = path.resolve(frontendDir, "../backend");
const targetDist = path.resolve(frontendDir, "server-dist");

console.log("[prepare-backend] Building ARTISORA backend from:", backendDir);
execSync("npm install --include=dev", {
  cwd: backendDir,
  stdio: "inherit",
  env: { ...process.env, MONGOMS_DISABLE_POSTINSTALL: "1" },
});
execSync("npm run build", {
  cwd: backendDir,
  stdio: "inherit",
});

const sourceDist = path.resolve(backendDir, "dist");
if (fs.existsSync(targetDist)) {
  fs.rmSync(targetDist, { recursive: true, force: true });
}
fs.cpSync(sourceDist, targetDist, { recursive: true });
console.log("[prepare-backend] Copied compiled backend to:", targetDist);
