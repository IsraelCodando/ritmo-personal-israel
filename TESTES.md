# Relatório de validação — Ritmo 1.1.0

## Atualização do programa

Executados nesta versão com Node.js e node:test: 24/24 testes, nenhum falhou ou foi pulado.

- Perfil inicial sem dados pessoais públicos, estados vazios, renderização das principais telas e prevenção de injeção de conteúdo.
- Fichas A (14 séries) e B (17 séries), todos os exercícios, intervalos de repetições e descanso; nenhuma carga presumida pelo peso corporal.
- Seleção do dia em America/Sao_Paulo, alternância contínua segunda/quarta/sexta, início no meio da semana, recorrências, exceções e reagendamento.
- Adaptação: duas séries por exercício por duas semanas; bloqueio do avanço prematuro e durante sessão ativa; confirmação explícita; retorno a novo ciclo sem apagar histórico.
- Migração do programa anterior, preservação de treinos, fotos, medidas, perfil, fichas personalizadas, agendamentos e snapshot do treino ativo; importação de backup legado.
- Séries, cargas, ambos os lados, descanso, cronômetro de prancha, pausa, retomada e recuperação do estado serializado.
- Finalização, relatório, estatísticas semanais, indicadores reais de força, repetições e recordes; não contam segundos de prancha como repetições.
- Progressão com alvo superior, boa execução e RIR 2–3 em todas as séries; cálculo equilibrado de carga; registro de caminhada e distância GPS calculada.
- Validação de backups, rejeição de tipos de imagem indevidos e carga inválida.
- Service Worker: precache simulado inclui todos os recursos essenciais.

## Comandos

- npm test: 24/24 aprovados.
- npm run lint: 14 módulos aprovados na verificação sintática.
- npm run typecheck: 14 módulos aprovados na verificação sintática.
- npm run build: build estático concluído em dist/.
- JSON de configuração: validado com JSON.parse e salvo em UTF-8 sem BOM.

O projeto existente utiliza JavaScript nativo e os comandos lint/typecheck executam checagem sintática Node, não ESLint ou TypeScript. Os testes de estado são unitários e não substituem testes de interface ponta a ponta.

## Limitações de validação

A versão anterior foi conferida em navegador Chromium integrado, em 390px e 1280px, incluindo cadastro, treino, recarga de página, caminhada, medidas e agenda. Esses testes não foram repetidos ponta a ponta nesta atualização. As telas atualizadas foram exercitadas por renderização automatizada, e o cache offline por simulação. Não foi testada instalação em Android, GPS real, vibração, áudio, Wake Lock, notificações, modo avião real, importação de arquivo pelo navegador, funcionamento em Vercel de produção nem leitor de tela. Nenhum deploy/push foi realizado nesta atualização. Os registros de teste são sintéticos e não há banco, backup ou histórico real no pacote.
## Atualização 1.2.0 — inventário e guia de cargas

- 28/28 testes Node aprovados, incluindo os quatro novos testes para inventário real, sete combinações simultâneas, montagem por exercício, peso da barra desconhecido, limites informados, fallback por disponibilidade, estados de interface e migração sem reiniciar o ciclo.
- npm run lint e npm run typecheck: 14 módulos na verificação sintática.
- npm run build: dist/ gerado.
- A seleção de carga é explícita e não muda registros anteriores. Quando o peso da barra é desconhecido, o guia não apresenta a carga total como conhecida.
- Não foi executado novo teste ponta a ponta em navegador ou validação em produção/Vercel. Não houve push ou deploy.
## Atualização 1.3.0 — cinco dias úteis

- 30/30 testes Node aprovados, incluindo agenda com cinco sessões nos dias úteis, dois dias leves nas semanas 1–2, transição para quatro dias de força e um leve mediante confirmação e descanso sábado/domingo.
- Treino C: duas atividades de peso corporal com volume baixo; sessão real, sem progressão de carga, registrada como treino leve.
- Migração mantém ciclo, horários compatíveis, fichas, histórico e sessão ativa; inventários vazios recebem as anilhas informadas somente uma vez.
- lint/typecheck: 14 módulos na verificação sintática; build estático concluído.
- Validação de ZIP, build e JSON UTF-8 sem BOM também executados após extração.
- Não houve testes ponta a ponta no navegador ou deploy para esta atualização.
## Atualização 1.4.0 — cache e cabeçalho da sessão

- 33/33 testes aprovados. Novos testes cobrem data brasileira, treino do dia diferente da sessão atual, ordem visual da montagem, build versionado, precache do release gerado e simulação de requisição nova com cache anterior.
- lint/typecheck: 14 módulos aprovados na checagem sintática Node. Build estático aprovado.
- Conferência no navegador do deploy anterior: Treino C, instruções de recuperação ativa e carga de peso corporal apareceram na publicação 1.3.0. A versão 1.4.0 ainda não foi publicada nem conferida em produção.

## Atualização 1.5.0 — seleção de sessão

- 37/37 testes Node aprovados, incluindo quatro novos cenários: troca A → B → C, preservação de sessão completa, ações corretas do painel/cabeçalho e restauração das fichas originais sem duplicar C ou modificar histórico.
- Lint e typecheck: 14 módulos verificados sintaticamente pelo Node (não são lint semântico nem TypeScript). Build estático e testes offline simulados aprovados.
- Não houve push, deploy ou validação ponta a ponta desta versão no navegador/dispositivo real.
