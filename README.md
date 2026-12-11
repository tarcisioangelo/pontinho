# Pontinho

Administrador de partidas presenciais de baralho com Vite, React e TypeScript. Interface responsiva inspirada no web-portal: fundo escuro, vermelho e fonte Urbane Rounded.

## Desenvolvimento

Requer Node.js 24 e npm.

```sh
nvm use
npm install
npm run dev
```

Para acessar no celular pela mesma rede: `npm run dev -- --host 0.0.0.0`.

## Funcionamento

- O primeiro acesso começa sem grupos. Crie seu grupo com nome e pelo menos dois participantes.
- Edite o nome, adicione ou remova participantes. A turma fica salva para outras partidas.
- Inicie uma partida com 99 pontos para cada pessoa.
- Iniciar ou continuar abre uma página dedicada à partida, com ranking por saldo. Toque em “Bateu!!” para escolher quem bateu e lançar os pontos; salvar ou cancelar volta ao ranking. O histórico fica recolhido; use “Grupos” para voltar sem encerrar a partida.
- A cada rodada, indique quem bateu e os pontos nas mãos dos demais. Quem bateu perde zero.
- Os pontos são descontados; saldo igual ou inferior a zero elimina a pessoa.
- Participantes eliminados não recebem novos lançamentos. O último na mesa vence.
- Consulte o histórico, desfaça a última rodada para corrigir um erro ou inicie outra partida após a vitória.
- Use “Abandonar partida” para excluir uma partida em andamento e suas rodadas, após confirmação. O grupo, seus participantes e as demais partidas são mantidos.
- Editar o grupo não altera participantes ou pontuações de uma partida existente.

Grupos, partidas e históricos ficam no localStorage deste navegador. Não há login, backend, sincronização entre dispositivos ou garantia de recuperação após limpar os dados do navegador. Falhas de leitura bloqueiam alterações para preservar os dados; falhas ao salvar não aplicam a alteração.

## Validação

```sh
npm run check
npm test
```

Checagem de tipos sem emissão, Prettier e testes das regras de pontuação e armazenamento com o runner nativo do Node. Sem ESLint, seguindo o padrão do portal. `npm run format` aplica o estilo.

Builds, commits e pushes exigem solicitação explícita do usuário. O script de build está disponível, mas não foi executado.

## Estrutura

- `src/components/layout`: cabeçalho e rodapé.
- `src/features/scoreboard`: grupos, placar, rodadas, regras e armazenamento.
- `src/styles`: tokens, fontes e estilos responsivos.
- `tests`: regras de domínio e validação dos dados persistidos.

## Instalar como aplicativo

O Pontinho inclui manifesto de instalação, ícones para Android e iPhone e service worker com cache da interface, fontes e imagens. Após o primeiro acesso online e a conclusão do cache, grupos e partidas podem ser usados offline. Os dados continuam no armazenamento local de cada aparelho; instalar não cria conta nem sincronização. No iOS, navegador e app instalado podem usar armazenamentos separados: confira os grupos no app antes de depender dele; a instalação não importa automaticamente os dados de outro ambiente.

- Android e navegadores compatíveis: use “Instalar app” na tela de grupos quando o navegador disponibilizar a instalação, ou a opção de instalar no menu do navegador.
- iPhone/iPad: abra no Safari, toque em Compartilhar e em “Adicionar à Tela de Início”.
- Atualizações: a tela de grupos oferece “Atualizar agora” quando há uma nova versão. A interface não força recarregamento durante a partida.

A instalação e o modo offline dependem de servir a versão de produção por HTTPS (localhost é exceção para testes). O service worker fica desativado em `npm run dev`, evitando cache da versão de desenvolvimento. Validar instalação, reabertura offline e atualização exige um build solicitado explicitamente pelo usuário e um ambiente de prévia; essa validação ainda está pendente.
