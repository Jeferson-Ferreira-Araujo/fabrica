import { readFileSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const localPath = (relative) => fileURLToPath(new URL(relative, import.meta.url));

// Register workspace projects here. Each project owns its preview, versions and build script.
export const projects = [
  {
    id: "papuz",
    resources: {
      supabase: "https://supabase.com/dashboard/project/gnykvivuuciiurzexwcm",
      readme: "https://github.com/Jeferson-Ferreira-Araujo/fabrica/blob/main/docs/projects/papuz/README.md",
    },
    stack: ["reactnative", "expo", "typescript", "supabase"],
    screenshots: [{
      url: "https://raw.githubusercontent.com/Jeferson-Ferreira-Araujo/fabrica/main/screenshots/papuz.png",
      description: "Confirmação de idade do Papuz",
    }],
    name: "Papuz",
    description: "Chat anônimo por categorias",
    kind: "mobile",
    packageId: "com.jadeveloper.sintonia",
    site: localPath("../sintonia/webdist"),
    releases: localPath("./releases"),
    productionArtifacts: localPath("../release"),
    buildScript: localPath("./build.sh"),
    artifactPrefix: "Papuz",
    legacyApkPrefix: "Sintonia",
  },
  {
    id: "desafios",
    resources: {
      github: "https://github.com/Jeferson-Ferreira-Araujo/desafios",
      supabase: "https://supabase.com/dashboard/project/geqlacmgogdptuctjimu",
      readme: "https://github.com/Jeferson-Ferreira-Araujo/fabrica/blob/main/docs/projects/desafios/README.md",
    },
    stack: ["reactnative", "expo", "typescript", "supabase"],
    screenshots: [{
      url: "https://raw.githubusercontent.com/Jeferson-Ferreira-Araujo/fabrica/main/screenshots/desafios.png",
      description: "Tela de entrada do Desafios",
    }],
    name: "Desafios",
    description: "Desafios pessoais e coletivos com progresso compartilhado",
    kind: "mobile",
    packageId: "com.jeferson.desafios",
    site: localPath("../desafios/dist-studio"),
    releases: localPath("./releases-desafios"),
    buildScript: localPath("./build-desafios.sh"),
    artifactPrefix: "Desafios",
    nativeBuild: true,
    routerPreview: true,
  },
  {
    id: "candles12",
    resources: {
      github: "https://github.com/Jeferson-Ferreira-Araujo/Candles",
      supabase: "https://supabase.com/dashboard/project/behuibhamdxfwswawbuu",
      readme: "https://github.com/Jeferson-Ferreira-Araujo/fabrica/blob/main/docs/projects/candles12/README.md",
    },
    stack: ["react", "tailwindcss"],
    name: "12 Candles",
    description: "Monitor de padrões de candles e histórico de operações na Polarium",
    kind: "web",
    previewUrl: "https://ob.jefersonaraujo.com.br",
    screenshots: [{
      url: "https://raw.githubusercontent.com/Jeferson-Ferreira-Araujo/fabrica/main/screenshots/12-candles.png",
      description: "Tela de acesso do 12 Candles",
    }],
  },
  {
    "id": "github-adv-leandroribeiro",
    "name": "adv-leandroribeiro",
    "kind": "repository",
    "resources": {
      "github": "https://github.com/Jeferson-Ferreira-Araujo/adv-leandroribeiro"
    },
    "previewUrl": "https://adv-leandroribeiro.vercel.app"
  },
  {
    "id": "github-auto",
    "name": "auto",
    "kind": "repository",
    "resources": {
      "github": "https://github.com/Jeferson-Ferreira-Araujo/auto",
      "readme": "https://github.com/Jeferson-Ferreira-Araujo/auto/blob/main/README.md"
    },
    "previewUrl": "https://auto-iota-pink.vercel.app"
  },
  {
    "id": "github-avatar",
    "name": "avatar",
    "kind": "repository",
    "resources": {
      "github": "https://github.com/Jeferson-Ferreira-Araujo/avatar",
      "readme": "https://github.com/Jeferson-Ferreira-Araujo/avatar/blob/main/README.md"
    }
  },
  {
    "id": "github-ceudasartesptc",
    "name": "ceudasartesptc",
    "kind": "repository",
    "resources": {
      "github": "https://github.com/Jeferson-Ferreira-Araujo/ceudasartesptc",
      "readme": "https://github.com/Jeferson-Ferreira-Araujo/ceudasartesptc/blob/main/README.md"
    },
    "previewUrl": "https://ceudasartesptc.vercel.app"
  },
  {
    "id": "github-cursos",
    "name": "Cursos",
    "kind": "repository",
    "resources": {
      "github": "https://github.com/Jeferson-Ferreira-Araujo/Cursos",
      "readme": "https://github.com/Jeferson-Ferreira-Araujo/Cursos/blob/main/README.md"
    }
  },
  {
    "id": "github-daliz",
    "name": "daliz",
    "kind": "repository",
    "resources": {
      "github": "https://github.com/Jeferson-Ferreira-Araujo/daliz",
      "readme": "https://github.com/Jeferson-Ferreira-Araujo/daliz/blob/main/README.md"
    }
  },
  {
    "id": "github-fabrica",
    "name": "Fábrica",
    "kind": "web",
    "resources": {
      "github": "https://github.com/Jeferson-Ferreira-Araujo/fabrica",
      "readme": "https://github.com/Jeferson-Ferreira-Araujo/fabrica/blob/main/README.md"
    },
    "description": "Catálogo e painel de publicação dos projetos.",
    "previewUrl": "https://fabrica.jefersonaraujo.com.br/studio"
  },
  {
    "id": "github-family",
    "name": "Family",
    "kind": "repository",
    "resources": {
      "github": "https://github.com/Jeferson-Ferreira-Araujo/Family",
      "readme": "https://github.com/Jeferson-Ferreira-Araujo/Family/blob/main/README.md"
    }
  },
  {
    "id": "github-games",
    "name": "games",
    "kind": "repository",
    "resources": {
      "github": "https://github.com/Jeferson-Ferreira-Araujo/games",
      "readme": "https://github.com/Jeferson-Ferreira-Araujo/games/blob/main/README.md"
    },
    "description": "Jogos web - Fuja do Japa e mais"
  },
  {
    "id": "github-lagoinha",
    "name": "lagoinha",
    "kind": "repository",
    "resources": {
      "github": "https://github.com/Jeferson-Ferreira-Araujo/lagoinha"
    },
    "previewUrl": "https://lagoinha.vercel.app"
  },
  {
    "id": "github-mytop",
    "name": "Mytop",
    "kind": "repository",
    "resources": {
      "github": "https://github.com/Jeferson-Ferreira-Araujo/Mytop",
      "readme": "https://github.com/Jeferson-Ferreira-Araujo/Mytop/blob/main/README.md"
    },
    "previewUrl": "https://mytop-theta.vercel.app"
  },
  {
    "id": "github-play_gospel",
    "name": "PLAY_GOSPEL",
    "kind": "repository",
    "resources": {
      "github": "https://github.com/Jeferson-Ferreira-Araujo/PLAY_GOSPEL",
      "readme": "https://github.com/Jeferson-Ferreira-Araujo/PLAY_GOSPEL/blob/main/README.md"
    },
    "previewUrl": "https://play-gospel.vercel.app"
  },
  {
    "id": "github-recordes",
    "name": "Recordes",
    "kind": "repository",
    "resources": {
      "github": "https://github.com/Jeferson-Ferreira-Araujo/Recordes",
      "readme": "https://github.com/Jeferson-Ferreira-Araujo/Recordes/blob/main/README.md"
    }
  },
  {
    "id": "github-site",
    "name": "site",
    "kind": "repository",
    "resources": {
      "github": "https://github.com/Jeferson-Ferreira-Araujo/site",
      "readme": "https://github.com/Jeferson-Ferreira-Araujo/site/blob/main/README.md"
    }
  },
  {
    "id": "github-tap",
    "name": "tap",
    "kind": "repository",
    "resources": {
      "github": "https://github.com/Jeferson-Ferreira-Araujo/tap"
    },
    "previewUrl": "https://tap-plum.vercel.app"
  },
  {
    "id": "github-weeksnap",
    "name": "weeksnap",
    "kind": "repository",
    "resources": {
      "github": "https://github.com/Jeferson-Ferreira-Araujo/weeksnap",
      "readme": "https://github.com/Jeferson-Ferreira-Araujo/weeksnap/blob/main/README.md"
    }
  },
];

// Private repository metadata lives only on the host.
const privateCatalog = join(homedir(), ".config", "app-studio", "private-projects.json");
try {
  const privateProjects = JSON.parse(readFileSync(privateCatalog, "utf8"));
  if (!Array.isArray(privateProjects)) throw new TypeError("Esperava uma lista de projetos");
  for (const project of privateProjects) {
    const github = project?.resources?.github;
    if (typeof project?.name !== "string" || !/^[a-z0-9][a-z0-9_-]*$/.test(project.id ?? "")
      || typeof github !== "string" || !/^https:\/\/github\.com\/[\w.-]+\/[\w.-]+$/.test(github)
      || projects.some(entry => entry.id === project.id || entry.resources?.github === github)) continue;
    projects.push({
      id: project.id, name: project.name, kind: "repository",
      description: typeof project.description === "string" ? project.description : undefined,
      resources: { github },
    });
  }
} catch (error) {
  if (error.code !== "ENOENT") console.warn("Catálogo privado indisponível", error.code || error.name);
}
