import release from "./release.json";

const repo = "https://github.com/inceptyon-labs/sator";

export const links = {
  dmg: release.dmg,
  repo,
  releases: `${repo}/releases`,
  changelog: `${repo}/blob/main/CHANGELOG.md`,
  security: `${repo}/blob/main/SECURITY.md`,
  issues: `${repo}/issues`,
  build: `${repo}#build-from-source`,
  writeRules: `${repo}/blob/main/docs/write-rules.md`,
  buy: "https://buy.polar.sh/polar_cl_E9LMqjqCbHuDIkyEmpPImoKQA0iIYqQZmHsXZ0DC4X4",
  portal: "https://polar.sh/inceptyon-labs-llc/portal",
  email: "support@inceptyon.io",
  company: "https://inceptyon.io",
};

export const brew = "brew install --cask inceptyon-labs/tap/sator";
export const mcp = "claude mcp add --scope user sator -- /Applications/Sator.app/Contents/MacOS/sator-mcp";
