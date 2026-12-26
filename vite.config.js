import { createHash } from "node:crypto";
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, relative } from "node:path";
import { defineConfig } from "vite";

// Writes dist/sw.js with the list of every published file, for playing without a connection.
function offline() {
  let out;
  return {
    name: "offline",
    apply: "build",
    configResolved: (config) => (out = join(config.root, config.build.outDir)),
    closeBundle() {
      const files = readdirSync(out, { recursive: true, withFileTypes: true })
        .filter((entry) => entry.isFile() && !["sw.js", ".DS_Store"].includes(entry.name))
        .map((entry) => join(entry.parentPath, entry.name))
        .sort();
      const hash = createHash("sha256");
      files.forEach((file) => hash.update(relative(out, file)).update(readFileSync(file)));
      const list = files.map((file) => relative(out, file)).map((file) => (file === "index.html" ? "./" : `./${file}`));
      const template = readFileSync(new URL("./src/sw-template.js", import.meta.url), "utf8");
      writeFileSync(
        join(out, "sw.js"),
        template.replace("__VERSION__", hash.digest("hex").slice(0, 12)).replace("__FILES__", JSON.stringify(list, null, 2)),
      );
    },
  };
}

export default defineConfig({
  // Relative paths, so the site works whatever the address it is published at.
  base: "./",
  plugins: [offline()],
});
