import { createHash } from "node:crypto";
import { mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import assert from "node:assert/strict";
const hashes = new Set();
const read = (path) => readFileSync(path, "utf8");
for (const file of readdirSync("out", { recursive: true }).filter((f) =>
  f.endsWith(".html"),
)) {
  const html = read("out/" + file);
  for (const [, code] of html.matchAll(
    /<script\b[^>]*>([\s\S]*?)<\/script>/gi,
  )) {
    if (code)
      hashes.add(
        "'sha256-" + createHash("sha256").update(code).digest("base64") + "'",
      );
  }
  assert.doesNotMatch(
    html,
    /(?:src|srcset)="https?:|localhost|platform\.cells\.bitop\.dev|\.internal\b|\/Users\//i,
  );
}
assert.ok(hashes.size);
const html = read("out/index.html");
for (const link of [
  "https://github.com/bitop-cells/cells-docs",
  "https://docs.cells.bitop.dev/docs/operators/installation",
  "https://docs.cells.bitop.dev/docs/operators/hosts",
  "#setup",
  "https://docs.cells.bitop.dev/docs/first-cell",
  "https://docs.cells.bitop.dev/docs/agents/apps",
  "https://docs.cells.bitop.dev/docs/operators/deployment",
  "https://docs.cells.bitop.dev/docs/operators/management",
  "https://docs.cells.bitop.dev/docs/quickstart",
  "https://docs.cells.bitop.dev/docs/my-work",
  "https://docs.cells.bitop.dev/docs/networking",
  "https://docs.cells.bitop.dev/docs/agents/compute",
  "#compute",
  "#workflow",
  "#workspace",
  "#networking",
  "#questions",
]) {
  assert.ok(html.includes('href="' + link + '"'), link);
}
assert.ok(read("out/sitemap.xml").includes("https://cells.bitop.dev"));
const headers = read("nginx/security-headers.conf").replace(
  "__CSP_SCRIPT_HASHES__",
  [...hashes].sort().join(" "),
);
assert.ok(headers.includes("'sha256-") && !headers.includes("'unsafe-eval'"));
mkdirSync("build", { recursive: true });
writeFileSync("build/security-headers.conf", headers);
console.log("Verified static assets, product links and script policy.");
