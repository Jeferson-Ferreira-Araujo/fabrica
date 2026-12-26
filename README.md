# Fábrica · App Studio

Catálogo web de projetos do Jeferson Araujo. Este repositório é a fonte do painel. Cada projeto mantém seu próprio código, build e publicação. O VPS instala as Releases estáveis do catálogo.

## Rodar no Codex ou localmente

Com Node.js 22 e npm, execute:

```sh
npm ci --prefix app-api-template
STUDIO_BUILD_ENABLED=0 STUDIO_BIND=127.0.0.1 npm start
```

Abra `http://127.0.0.1:3000/studio`. Papuz e Desafios aparecem no catálogo desde o primeiro checkout. Para abrir as prévias mobile e baixar seus APKs, use um ambiente que tenha os artefatos correspondentes. Os scripts Android também dependem dos checkouts dos aplicativos, do SDK e da configuração de assinatura do ambiente.

## Adicionar um projeto

Cadastre em `app-studio/projects.mjs` com um `id` único, nome, descrição e `kind` (`mobile`, `web` ou `game`). Para apontar para uma publicação independente, preencha `previewUrl` com a URL HTTPS do projeto. Para Android gerenciado no Studio, configure os caminhos próprios de versões, prévia e script de build.

Web e jogos usam o deploy do próprio repositório e são acessados pelo link do catálogo. Cada build Android tem trava por projeto e diretório de saída próprio. Mantenha caches graváveis e credenciais separados ao configurar novos builds. Publicar o painel reaproveita os artefatos já disponíveis, sem compilar os aplicativos.

### Repositórios privados

Para listar repositórios privados no painel autenticado da VPS, crie
`~/.config/app-studio/private-projects.json` como o usuário do serviço, com permissão
`0600`. O arquivo é lido na inicialização e fica fora das releases públicas.

```json
[
  {
    "id": "github-exemplo",
    "name": "Exemplo",
    "description": "Descrição opcional",
    "resources": { "github": "https://github.com/CONTA/REPOSITORIO" }
  }
]
```

Após editar, reinicie o serviço com `systemctl --user restart app-studio.service`.

## Publicar o catálogo

Na aba **Actions**, execute **Publicar versão do Studio** a partir de `main`. Informe uma tag estável única no formato `studio-AAAAMMDDHHMMSS` e confirme a distribuição se o repositório for público. Deixe `candidate` vazio para reaproveitar os artefatos da versão estável mais recente. Para trocar os artefatos, use uma tag de pré-release ou branch candidata `candidate-AAAAMMDDHHMMSS` com o novo pacote.

O workflow aplica o código do GitHub, valida o catálogo e publica a Release com checksum. O VPS consulta a Release a cada cinco minutos e preserva a versão anterior se a nova falhar na inicialização.

## VPS secundário

1. Usar uma conta Linux exclusiva para o Studio, com Node.js 22 ou superior, npm, GitHub CLI, curl e systemd. Configurar `loginctl enable-linger USUARIO` como administrador para que os serviços do usuário retomem após reiniciar o VPS.
2. Criar um token GitHub limitado a este repositório, com **Contents: Read-only**. Como usuário do Studio, criar `~/.config/app-studio/github.env`, com permissão `0600`, contendo duas linhas. Preencher o token diretamente no VPS.

   ```ini
   STUDIO_REPOSITORY=Jeferson-Ferreira-Araujo/fabrica
   GH_TOKEN=COLE_AQUI_SOMENTE_NO_VPS
   ```

3. A partir do repositório clonado no VPS, executar `bash vps/install-user.sh` como usuário do Studio. Confirmar o retorno 200 em `http://127.0.0.1:3030/studio/projects` e consultar `journalctl --user -u app-studio-update.service` se necessário.
4. Adicionar no DNS uma entrada **A** de `fabrica.jefersonaraujo.com.br` para `143.95.184.62`. No VPS secundário, adicionar ao proxy existente um virtual host HTTPS exclusivo para esse subdomínio, com autenticação antes de expor o painel e encaminhamento para `127.0.0.1:3030`. Usar credenciais próprias do painel, distintas do token GitHub. Os virtual hosts já existentes continuam servindo seus domínios.
5. Abrir o subdomínio pelo celular, autenticar, conferir os projetos e abrir as prévias. O VPS hospeda o catálogo, as prévias web e os APKs/AABs incluídos no pacote. Os builds Android continuam no Studio de desenvolvimento do Codex.

Para interromper atualizações, executar `systemctl --user disable --now app-studio-update.timer`. Para retornar a uma versão anterior, parar o timer, apontar `~/.local/share/app-studio/current` para a pasta da versão antiga em `releases/` e reiniciar `app-studio.service`. O token permanece somente no VPS.
