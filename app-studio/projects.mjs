import { fileURLToPath } from "node:url";

const localPath = (relative) => fileURLToPath(new URL(relative, import.meta.url));

// Register workspace projects here. Each project owns its preview, versions and build script.
export const projects = [
  {
    id: "papuz",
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
    name: "12 Candles",
    description: "Monitor de padrões de candles e histórico de operações na Polarium",
    kind: "web",
    previewUrl: "https://ob.jefersonaraujo.com.br",
    // Add entries with an HTTPS image URL and a description of the screen.
    screenshots: [],
  },
];
