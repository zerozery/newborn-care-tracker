/**
 * 把 Web 资源同步到 www/，供 Capacitor 打包成原生 App 使用
 * 用法：node scripts/sync-web.mjs
 */
import { cp, rm, mkdir } from "node:fs/promises";
import { existsSync } from "node:fs";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "..");
const out = path.join(root, "www");

const entries = [
  "index.html",
  "manifest.webmanifest",
  "css",
  "js",
  "icons",
  "sw.js"
];

await rm(out, { recursive: true, force: true });
await mkdir(out, { recursive: true });

for (const entry of entries) {
  const src = path.join(root, entry);
  if (!existsSync(src)) {
    console.warn("skip missing:", entry);
    continue;
  }
  await cp(src, path.join(out, entry), { recursive: true });
  console.log("copied:", entry);
}

console.log("\nwww/ ready →", out);
