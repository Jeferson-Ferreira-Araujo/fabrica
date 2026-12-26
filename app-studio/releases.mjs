import {
  readFileSync, writeFileSync, mkdirSync, existsSync, readdirSync,
  renameSync, createReadStream, mkdtempSync, rmSync, realpathSync, statSync,
} from "node:fs";
import { basename, dirname, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { projects } from "./projects.mjs";

const studio = fileURLToPath(new URL("./", import.meta.url));
const papuz = projects.find(({ id }) => id === "papuz");
const byId = new Map(projects.map((project) => [project.id, project]));
const building = new Map();
const buildsEnabled = process.env.STUDIO_BUILD_ENABLED !== "0";

function artifact(project, version, extension) {
  const name = `${project.artifactPrefix}-${version.name}.${extension}`;
  const inSnapshot = resolve(project.releases, String(version.code), name);
  const paths = [inSnapshot];
  if (extension === "apk" && project.legacyApkPrefix)
    paths.push(resolve(dirname(inSnapshot), `${project.legacyApkPrefix}-${version.name}.apk`));
  if (project.productionArtifacts)
    paths.push(resolve(project.productionArtifacts, name));
  return paths.find((candidate) => existsSync(candidate));
}

function list(project) {
  if (!project.releases || !existsSync(project.releases)) return [];
  return readdirSync(project.releases)
    .filter((entry) => /^\d+$/.test(entry))
    .map(Number)
    .sort((a, b) => b - a)
    .flatMap((code) => {
      try {
        const version = JSON.parse(readFileSync(resolve(project.releases, String(code), "version.json"), "utf8"));
        if (version.code !== code || typeof version.name !== "string") return [];
        return [{ ...version, apk: !!artifact(project, version, "apk"), aab: !!artifact(project, version, "aab") }];
      } catch (error) {
        console.warn("Versão indisponível", project.id, code, error.code || error.name);
        return [];
      }
    });
}

export function snapshot(project = papuz) {
  const code = (list(project)[0]?.code || 0) + 1;
  const version = { code, name: "1.0." + (code - 1), created: new Date() };
  mkdirSync(project.releases, { recursive: true });
  const staging = mkdtempSync(resolve(project.releases, ".staging-"));
  try {
    if (!project.nativeBuild) {
      const page = readFileSync(resolve(project.site, "index.html"), "utf8");
      const script = page.match(/src="(\/_expo\/static\/js\/web\/[\w.-]+\.js)"/)?.[1];
      if (!script) throw Error("A exportação web não contém o bundle Expo esperado.");
      writeFileSync(resolve(staging, "app.js"), readFileSync(resolve(project.site, "." + script)));
      writeFileSync(resolve(staging, "index.html"), page.replace(script, "/app.js"));
    }
    writeFileSync(resolve(staging, "version.json"), JSON.stringify(version));
    renameSync(staging, resolve(project.releases, String(code)));
  } finally {
    rmSync(staging, { force: true, recursive: true });
  }
  return version;
}

export async function build(version, project = papuz) {
  if (building.has(project.id)) throw Error("Ocupado");
  building.set(project.id, version.code);
  try {
    await promisify(execFile)("bash", [
      project.buildScript, resolve(project.releases, String(version.code)), String(version.code), version.name,
    ], {
      timeout: project.nativeBuild ? 1500000 : 300000,
      env: {
        PATH: process.env.PATH,
        HTTPS_PROXY: process.env.HTTPS_PROXY || process.env.https_proxy || "",
        JAVA_TOOL_OPTIONS: process.env.JAVA_TOOL_OPTIONS || "",
        STUDIO_KEYS: process.env.STUDIO_KEYS || resolve(studio, "../.studio-keys"),
        ANDROID_TOOLS: process.env.ANDROID_TOOLS || "/tmp/android",
      },
    });
  } finally {
    building.delete(project.id);
  }
}

function state(project) {
  return { versions: list(project), building: building.get(project.id) ?? null };
}

function sendArtifact(project, req, res, extension) {
  if (!["apk", "aab"].includes(extension)) return res.code(404).send();
  const version = list(project).find(({ code }) => String(code) === req.params.code);
  const file = version && artifact(project, version, extension);
  if (!file) return res.code(404).send();
  return res.header("Content-Disposition", `attachment; filename="${basename(file)}"`)
    .type(extension === "apk" ? "application/vnd.android.package-archive" : "application/octet-stream")
    .send(createReadStream(file));
}

async function requestBuild(project, req, res) {
  if (!buildsEnabled || !project.buildScript || !project.releases) return res.code(403).send({ message: "Use o Studio no Codex para compilar." });
  if (req.headers["x-studio"] !== "1" || req.headers["sec-fetch-site"] !== "same-origin")
    return res.code(403).send();
  const current = list(project)[0];
  if (building.has(project.id) || req.body?.code !== (current?.code ?? null))
    return res.code(409).send();
  try {
    const version = current && !current.apk ? current : snapshot(project);
    await build(version, project);
    return state(project);
  } catch (error) {
    req.log.error({ project: project.id, code: error.code }, "Falha ao compilar o projeto");
    return res.code(500).send({ message: "O build falhou. Confira a exportação web e a configuração Android." });
  }
}

const assetTypes = {
  js: "text/javascript", css: "text/css", json: "application/json",
  png: "image/png", jpg: "image/jpeg", webp: "image/webp", svg: "image/svg+xml",
  woff: "font/woff", woff2: "font/woff2", ttf: "font/ttf",
};

export function routes(app) {
  const studioPage = (_, res) => res.header("Cache-Control", "no-store").type("text/html").send(readFileSync(resolve(studio, "public/index.html"), "utf8"));
  app.get("/studio", studioPage);
  app.post("/studio/logout", (req, res) => {
    if (req.headers["x-studio"] !== "1" || req.headers["sec-fetch-site"] !== "same-origin")
      return res.code(403).send();
    return res.header("Cache-Control", "no-store")
      .header("WWW-Authenticate", 'Basic realm="traefik"')
      .code(401).send();
  });
  app.get("/studio/saida", (_, res) => res.header("Cache-Control", "no-store").type("text/html").send(
    `<!doctype html><html lang="pt-BR"><meta charset="utf-8">
    <meta name="viewport" content="width=device-width,initial-scale=1">
    <title>Sair da Fábrica</title>
    <main style="max-width:32rem;margin:12vh auto;padding:1.5rem;font:1rem system-ui">
      <h1>Você saiu do painel</h1>
      <p>Se o navegador mantiver o acesso salvo, feche a janela privada ou encerre o navegador.</p>
      <a href="/studio">Voltar à Fábrica</a>
    </main></html>`,
  ));
  app.get("/studio/projects", (_, res) => res.header("Cache-Control", "no-store").send({
    buildsEnabled,
    projects: projects.map((project) => ({
      id: project.id, name: project.name, description: project.description, packageId: project.packageId,
      kind: project.kind,
      stack: project.stack,
      resources: project.resources,
      screenshots: project.screenshots,
      canBuild: buildsEnabled && Boolean(project.buildScript && project.releases),
      preview: project.previewUrl ?? (project.site && existsSync(resolve(project.site, "index.html"))
        ? `/studio/preview/${project.id}/` : null),
      latest: list(project)[0] ?? null,
    })),
  }));

  function projectRoute(handler) {
    return (req, res) => {
      const project = byId.get(req.params.project);
      return project ? handler(project, req, res) : res.code(404).send();
    };
  }
  app.get("/studio/projects/:project/versions", projectRoute((project, _, res) =>
    res.header("Cache-Control", "no-store").send(state(project))));
  app.get("/studio/projects/:project/download/:code/:extension", projectRoute((project, req, res) =>
    sendArtifact(project, req, res, req.params.extension)));
  app.post("/studio/projects/:project/build", projectRoute(requestBuild));

  function previewPage(project, res) {
    if (!project.site) return res.code(404).send();
    const file = resolve(project.site, "index.html");
    if (!existsSync(file)) return res.code(404).send();
    const page = readFileSync(file, "utf8").replaceAll('"/_expo/', `"/studio/preview/${project.id}/_expo/`);
    return res.type("text/html").header("Cache-Control", "no-store").send(page);
  }
  app.get("/studio/preview/:project/", projectRoute((project, _, res) => previewPage(project, res)));
  function previewAsset(project, directory, relative, res) {
    if (!project.site || !relative || relative.split("/").some((segment) => !segment || segment.startsWith(".")) || relative.includes("\\"))
      return res.code(404).send();
    const root = resolve(project.site, directory);
    const file = resolve(root, relative);
    if (!file.startsWith(root + sep) || !existsSync(file) || !statSync(file).isFile()
      || !realpathSync(file).startsWith(realpathSync(root) + sep)) return res.code(404).send();
    const type = assetTypes[relative.split(".").pop()];
    if (!type) return res.code(404).send();
    return res.type(type).send(createReadStream(file));
  }
  app.get("/studio/preview/:project/_expo/*", projectRoute((project, req, res) =>
    previewAsset(project, "_expo", req.params["*"], res)));
  app.get("/studio/preview/:project/assets/*", projectRoute((project, req, res) =>
    previewAsset(project, "assets", req.params["*"], res)));
  app.get("/studio/preview/:project/*", projectRoute((project, req, res) =>
    project.routerPreview && !req.params["*"].split("/").some((part) => part.includes("."))
      ? previewPage(project, res) : res.code(404).send()));

  app.get("/studio/versions", (_, res) => res.header("Cache-Control", "no-store").send(state(papuz)));
  app.get("/studio/download/:code", (req, res) => sendArtifact(papuz, req, res, "apk"));
  app.post("/studio/build", (req, res) => requestBuild(papuz, req, res));
}
