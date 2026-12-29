// Makes the 3D worlds of V11 again. Run it, open the link, and it writes public/assets/v11/*.glb.
import { createReadStream, existsSync, realpathSync } from "node:fs";
import { writeFile } from "node:fs/promises";
import { createServer } from "node:http";
import { basename, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = fileURLToPath(new URL(".", import.meta.url)), three = realpathSync(join(here, "../../node_modules/three")), out = process.env.OUT ?? join(here, "../../public/assets/v11");
const server = createServer(async (request, response) => {
  const path = new URL(request.url, "http://localhost").pathname;
  if (request.method === "PUT") {
    const parts = [];
    for await (const part of request) parts.push(part);
    if (path.startsWith("/save/")) { await writeFile(join(out, basename(path)), Buffer.concat(parts)); console.log("Made", basename(path)); }
    response.end();
    if (path === "/done") setTimeout(() => process.exit(0), 100);
    return;
  }
  const file = path.startsWith("/three/") ? join(three, path.slice(7)) : join(here, path === "/" ? "index.html" : basename(path));
  if (!existsSync(file)) return response.writeHead(404).end();
  response.writeHead(200, { "content-type": file.endsWith(".html") ? "text/html" : "text/javascript" });
  createReadStream(file).pipe(response);
}).listen(0, "127.0.0.1", () => console.log(`Open http://localhost:${server.address().port}`));
