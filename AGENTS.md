# Pontinho

- Vite, React e TypeScript. Código em `src/`.
- Administrador de partidas presenciais de baralho, sem jogo virtual.
- Grupos persistem com seus participantes. Cada partida usa uma cópia dos participantes.
- Todos começam com 99; descontar pontos da mão. Quem bate fica com zero na mão. Saldo <= 0 elimina, e o último participante vence.
- Armazenamento local no navegador; sem sincronização ou backend nesta etapa.
- Priorizar celular e validar também tablet e desktop; não bloquear zoom ou orientação.
- Preservar os tokens e a tipografia de `src/styles/theme.css`, derivados do web-portal.
- Aplicar as skills pessoais `tarcisio-code-style` e `tarcisio-review-before-release`.
- `npm run check` valida tipos sem emissão e estilo. Não usa ESLint, conforme a referência.
- Não executar builds, commits ou pushes sem solicitação explícita para o trabalho atual.
