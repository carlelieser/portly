// Serves the built site under /ipfs/<cid>/ to check that relative asset paths
// and hash routing work below a gateway subpath. Files are read per request,
// so the server can start before the build finishes.
import { readFile } from "node:fs/promises";
import { createServer } from "node:http";
import path from "node:path";

const port = Number(process.env.GATEWAY_PORT);
const prefix = process.env.GATEWAY_PATH;
const root = path.resolve("dist");

const TYPES = {
  ".html": "text/html",
  ".js": "text/javascript",
  ".css": "text/css",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".woff2": "font/woff2",
  ".json": "application/json",
  ".webmanifest": "application/manifest+json",
};

function resolveFile(urlPath) {
  if (!urlPath.startsWith(prefix)) return null;
  const relative =
    decodeURIComponent(urlPath.slice(prefix.length)) || "index.html";
  const file = path.resolve(root, relative);
  return file.startsWith(root + path.sep) ? file : null;
}

createServer(async (request, response) => {
  const { pathname } = new URL(request.url, "http://localhost");
  const file = resolveFile(pathname);
  if (!file) {
    response.writeHead(404).end("Not under the gateway path");
    return;
  }
  try {
    const body = await readFile(file);
    const type = TYPES[path.extname(file)] ?? "application/octet-stream";
    response.writeHead(200, { "content-type": type }).end(body);
  } catch (error) {
    response.writeHead(404).end(String(error));
  }
}).listen(port);
