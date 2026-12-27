// Writes the latest Sator release to src/data/release.json, for the download links.
import { writeFile } from "node:fs/promises";

const response = await fetch("https://api.github.com/repos/inceptyon-labs/sator/releases/latest");
if (!response.ok) throw new Error(`GitHub answered ${response.status}`);
const release = await response.json();
const dmg = release.assets.find((asset) => asset.name.endsWith(".dmg"));
if (!dmg) throw new Error(`${release.tag_name} has no DMG`);

const data = {
  version: release.tag_name.replace(/^v/, ""),
  dmg: dmg.browser_download_url,
  megabytes: Math.round(dmg.size / 1e5) / 10,
  date: release.published_at.slice(0, 10),
};
await writeFile(new URL("../src/data/release.json", import.meta.url), JSON.stringify(data, null, 2) + "\n");
console.log(data);
