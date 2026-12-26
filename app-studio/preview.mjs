// Run behind the authenticated Codex HTTP preview.
import Fastify from "../app-api-template/node_modules/fastify/fastify.js";
import assets from "../app-api-template/node_modules/@fastify/static/index.js";
import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { routes } from "./releases.mjs";

const app = Fastify({ bodyLimit: 4096 });
const legacyWebRoot = fileURLToPath(new URL("../app-mobile-template/dist", import.meta.url));
if (existsSync(legacyWebRoot)) {
  await app.register(assets, { root: legacyWebRoot, index: false });
}
routes(app);
app.get("/", (_, reply) => reply.redirect("/studio"));
await app.listen({ host: process.env.STUDIO_BIND || "0.0.0.0", port: Number(process.env.PORT || 3000) });
