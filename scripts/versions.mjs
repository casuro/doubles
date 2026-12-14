// Every double carries its own version in double.json, inside its folder,
// so the number travels with the folder when an episode copies it.
//
//   node scripts/versions.mjs         list every double and its version
//   node scripts/versions.mjs check   fail if a double changed since its tag without a new version
//   node scripts/versions.mjs tag     create the missing <name>-v<version> tags
import { execFileSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync } from "node:fs";

const git = (...args) => execFileSync("git", args, { encoding: "utf8" }).trim();
const doubles = ["apps", "desktops"].flatMap((kind) =>
  readdirSync(kind, { withFileTypes: true })
    .filter((d) => d.isDirectory())
    .map((d) => {
      const dir = `${kind}/${d.name}`;
      const file = `${dir}/double.json`;
      if (!existsSync(file)) throw new Error(`${dir} has no double.json`);
      const { name, version } = JSON.parse(readFileSync(file, "utf8"));
      if (name !== d.name) throw new Error(`${file}: name is "${name}", the folder is "${d.name}"`);
      if (!/^\d+\.\d+\.\d+$/.test(version)) throw new Error(`${file}: version "${version}" is not 1.2.3`);
      return { dir, name, version, tag: `${name}-v${version}` };
    })
);
const tags = new Set(git("tag", "--list").split("\n").filter(Boolean));
const mode = process.argv[2] ?? "list";

if (mode === "list") for (const d of doubles) console.log(`${d.name.padEnd(14)} ${d.version}${tags.has(d.tag) ? "" : "  (not tagged)"}`);

if (mode === "check") {
  // A tagged version is final: its folder (and its .html mockup) must not differ from the tag.
  const stale = doubles.filter((d) => tags.has(d.tag) && git("diff", "--name-only", d.tag, "--", d.dir, `${d.dir}.html`));
  for (const d of stale) console.error(`${d.dir} changed since ${d.tag}: raise the version in ${d.dir}/double.json`);
  if (stale.length) process.exit(1);
  console.log(`${doubles.length} doubles, versions in step with their tags`);
}

if (mode === "tag") {
  const missing = doubles.filter((d) => !tags.has(d.tag));
  for (const d of missing) {
    git("tag", "-a", d.tag, "-m", `${d.name} ${d.version}`);
    console.log(`tagged ${d.tag}`);
  }
  if (!missing.length) console.log("nothing to tag");
}
