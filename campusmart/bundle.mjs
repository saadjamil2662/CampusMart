import fs from "node:fs";
const root = ".next/static/chunks/app";
const out = {};
for (const path of fs.readdirSync(root, { recursive: true }))
  if (path.endsWith(".js"))
    out[path.replace(/-[a-f0-9]+.js$/, ".js")] = fs.statSync(
      root + "/" + path,
    ).size;
console.log(JSON.stringify(out));
