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
];
