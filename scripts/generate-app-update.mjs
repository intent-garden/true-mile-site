import { readFileSync, writeFileSync, statSync } from "node:fs";
import { createHash } from "node:crypto";
import { fileURLToPath } from "node:url";
import assert from "node:assert/strict";

const root = fileURLToPath(new URL("../", import.meta.url));
const release = JSON.parse(readFileSync(root + "releases.json", "utf8"))[0];
assert(Number.isSafeInteger(release.versionCode) && release.versionCode > 0, "Latest release needs its Android versionCode");
assert.match(release.version, /^\d+\.\d+\.\d+$/);
const relative = `downloads/true-mile-${release.version}.apk`;
const apk = root + "public/" + relative;
const manifest = {
  versionCode: release.versionCode,
  versionName: release.version,
  apkUrl: "https://truemile.ru/" + relative,
  sha256: createHash("sha256").update(readFileSync(apk)).digest("hex"),
  sizeBytes: statSync(apk).size,
  notes: release.summary,
};
assert(manifest.sizeBytes > 0 && manifest.sizeBytes <= 100 * 1024 * 1024);
const output = JSON.stringify(manifest, null, 2) + "\n";
if (process.argv.includes("--check")) assert.equal(readFileSync(root + "public/app-update.json", "utf8"), output, "Run npm run build:update");
else writeFileSync(root + "public/app-update.json", output);
console.log(`App update: ${manifest.versionName} / ${manifest.versionCode}, ${manifest.sizeBytes} bytes.`);
