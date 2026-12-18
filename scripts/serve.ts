import { resolve } from "node:path"

// Serve the site, built fonts and browser test fixtures on loopback only.
const root = resolve(import.meta.dir, "..")
const files: Record<string, string> = {
  "Shearwater.svg": "dist/Shearwater.svg",
  "dist/codepoints.js": "dist/codepoints.js",
  "thrush.js": "node_modules/thrush/index.js",
  "thrush.wasm": "node_modules/thrush/thrush.wasm",
  "thrush-license.txt": "node_modules/thrush/LICENSE",
  "atlas.html": "tests/atlas.html",
  "atlas.js": "tests/atlas.js",
}
const server = Bun.serve({
  hostname: "127.0.0.1",
  port: Number(process.env.PORT || 4833),
  async fetch(request) {
    const path = new URL(request.url).pathname.slice(1) || "index.html"
    const src = Object.hasOwn(files, path)
      ? files[path]
      : /^fonts\/[a-zA-Z0-9-]+\.(ttf|woff2|zip)$/.test(path)
        ? path.replace("fonts/", "dist/")
        : /^[a-zA-Z0-9.-]+\.(html|css|js|svg|png)$/.test(path)
          ? "site/" + path
          : null
    const file = src && Bun.file(resolve(root, src))
    if (!file || !(await file.exists())) return new Response("Missing file", { status: 404 })
    const headers: Record<string, string> = {
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff",
    }
    if (path.endsWith(".zip")) headers["Content-Disposition"] = 'attachment; filename="Shearwater.zip"'
    return new Response(file, { headers })
  },
})
console.log(server.url.href)
