// Fails if any built HTML references an external origin other than the project repo.
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";

const ALLOWED = ["https://github.com/dnshikhwan/lindung.ai"];
const dir = process.argv[2];
if (!dir) {
  console.error("usage: check-static-output.mjs <dir>");
  process.exit(2);
}

function* htmlFiles(d) {
  for (const name of readdirSync(d)) {
    const p = join(d, name);
    if (statSync(p).isDirectory()) yield* htmlFiles(p);
    else if (name.endsWith(".html")) yield p;
  }
}

const attr = /(?:src|href|action)=["'](https?:\/\/[^"']+)["']|url\(\s*["']?(https?:\/\/[^)"']+)/g;
const bad = [];
for (const file of htmlFiles(dir)) {
  const html = readFileSync(file, "utf8");
  for (const m of html.matchAll(attr)) {
    const url = m[1] ?? m[2];
    if (!ALLOWED.some((a) => url.startsWith(a))) bad.push(`${file}: ${url}`);
  }
}
if (bad.length) {
  console.error("external origins found:\n" + bad.join("\n"));
  process.exit(1);
}
console.log("no external origins");
