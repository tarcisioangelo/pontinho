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

- Crie grupos com nome e pelo menos dois participantes. Alícia e Tarcísio aparecem no grupo inicial.
- Edite o nome, adicione ou remova participantes. A turma fica salva para outras partidas.
- Inicie uma partida com 99 pontos para cada pessoa.
- A cada rodada, indique quem bateu e os pontos nas mãos dos demais. Quem bateu perde zero.
- Os pontos são descontados; saldo igual ou inferior a zero elimina a pessoa.
- Participantes eliminados não recebem novos lançamentos. O último na mesa vence.
- Consulte o histórico, desfaça a última rodada para corrigir um erro ou inicie outra partida após a vitória.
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
