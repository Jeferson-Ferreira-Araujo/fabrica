# Distribuição do App Studio

O Codex empacota a versão em um arquivo `studio.tar.gz`. O GitHub Actions valida a prévia e a promove para uma Release estável. A cada cinco minutos o VPS consulta a Release estável via HTTPS, valida o checksum, instala as dependências e troca a versão ativa. O serviço mantém a versão anterior em caso de falha de inicialização.

## GitHub

1. Versionar os arquivos desta pasta na branch padrão.
2. No ambiente de desenvolvimento, gerar o pacote com o script `deploy/studio-pull/package.sh` do workspace App Studio. Criar uma pré-release com tag `candidate-AAAAMMDDHHMMSS` e anexar o arquivo como `studio.tar.gz`.
3. Na aba Actions, executar **Publicar versão do Studio**, informando a tag candidata e uma tag estável única no formato `studio-AAAAMMDDHHMMSS`. Em um repositório público, confirme a distribuição pública no formulário do workflow.
4. Para confirmar, conferir se a Release estável contém `studio.tar.gz` e `studio.tar.gz.sha256`.

## VPS secundário

1. Usar uma conta Linux exclusiva para o Studio, com Node.js 22 ou superior, npm, GitHub CLI, curl e systemd. Configurar `loginctl enable-linger USUARIO` como administrador para que os serviços do usuário retomem após reiniciar o VPS.
2. Criar um token GitHub limitado a este repositório, com **Contents: Read-only**. Como usuário do Studio, criar `~/.config/app-studio/github.env`, com permissão `0600`, contendo duas linhas. Preencher o token diretamente no VPS.

   ```ini
   STUDIO_REPOSITORY=Jeferson-Ferreira-Araujo/fabrica
   GH_TOKEN=COLE_AQUI_SOMENTE_NO_VPS
   ```

3. A partir do repositório clonado no VPS, executar `bash vps/install-user.sh` como usuário do Studio. Confirmar o retorno 200 em `http://127.0.0.1:3030/studio/projects` e consultar `journalctl --user -u app-studio-update.service` se necessário.
4. Adicionar no DNS uma entrada **A** de `xn--fbrica-pta.jefersonaraujo.com.br` para `143.95.184.62`. No VPS secundário, adicionar ao proxy existente um virtual host HTTPS exclusivo para esse subdomínio (exibido como fábrica.jefersonaraujo.com.br), com autenticação antes de expor o painel e encaminhamento para `127.0.0.1:3030`. Usar credenciais próprias do painel, distintas do token GitHub. Os virtual hosts já existentes continuam servindo seus domínios.
5. Abrir o subdomínio pelo celular, autenticar, conferir os projetos e abrir as prévias. O VPS hospeda o catálogo, as prévias web e os APKs/AABs incluídos no pacote. Os builds Android continuam no Studio de desenvolvimento do Codex.

Para interromper atualizações, executar `systemctl --user disable --now app-studio-update.timer`. Para retornar a uma versão anterior, parar o timer, apontar `~/.local/share/app-studio/current` para a pasta da versão antiga em `releases/` e reiniciar `app-studio.service`. O token permanece somente no VPS.
