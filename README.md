# Ritmo — Personal Trainer Digital

Aplicação web local-first em português brasileiro. As fichas A/B foram atualizadas para força e hipertrofia; instalações novas têm histórico vazio. A atualização mantém registros locais existentes. Não requer conta, servidor de dados, API, assinatura, npm install ou acesso externo.

## Executar (Node.js 20+)

No terminal da pasta extraída:

    npm run dev

Abra http://localhost:5173 no navegador. O servidor fica em execução enquanto o terminal permanecer aberto. Use outro navegador/perfil para dados diferentes. Não abra index.html diretamente por file://, pois módulos, IndexedDB e PWA precisam de origem HTTP(S).

    npm test
    npm run lint
    npm run typecheck
    npm run build

O build gera dist/, que contém os arquivos estáticos completos. Os comandos lint/typecheck executam verificação de sintaxe JavaScript via Node; não equivalem a ESLint/TypeScript.

## Atualizar uma instalação existente

1. Faça um backup JSON pelo Perfil antes de substituir os arquivos. Guarde-o em local privado, fora do projeto/Git.
2. Extraia o ZIP na pasta do projeto, substituindo apenas os arquivos correspondentes; não remova o diretório .git existente.
3. Execute os comandos de teste e build acima. A Vercel utiliza o vercel.json existente, com npm run build e saída dist/. Não é necessário hospedar server.mjs como função.
4. Quando você publicar por conta própria, mantenha o mesmo domínio. Feche todas as abas antigas e reabra a PWA para que o Service Worker atualizado assuma o cache. Não limpe os dados do navegador.
5. Abra Perfil e confirme sua idade, peso inicial, altura em centímetros e objetivo. Nenhum valor pessoal é incluído no código público. Perfis anteriormente cadastrados são mantidos localmente para revisão, e medidas históricas não são alteradas.

## Usar no celular e instalar como PWA

Para uso diário, hospede apenas o conteúdo de dist/ em HTTPS, em um serviço de hospedagem estática com plano gratuito (por exemplo Cloudflare Pages ou Netlify, sujeito a condições e limites do provedor). Não é necessário backend, banco na nuvem ou conta dentro da aplicação. Se a plataforma oferecer upload manual, compacte apenas dist/ e publique você mesmo; nenhum deploy foi realizado. Verifique os cabeçalhos de segurança, MIME dos arquivos e o escopo do Service Worker. O arquivo _headers incluído atende hosts que suportem esse formato.

O aplicativo funciona em localhost para desenvolvimento. Acessar a máquina pela rede local via HTTP não é equivalente a HTTPS para GPS, Wake Lock, Service Worker e instalação; não exponha o servidor diretamente à Internet. No Android/desktop, abra a URL HTTPS e use Instalar aplicativo ou Adicionar à tela inicial no menu do navegador. A primeira abertura precisa de conexão para o cache. Ao trocar de URL/domínio ou navegador, exporte e importe um backup manualmente.

## Rotina

- Início identifica o planejamento de hoje no fuso America/Sao_Paulo.
- Treinos A/B: 14/17 séries planejadas. Nas primeiras duas semanas, segunda, quarta e sexta alternam A/B continuamente; cada exercício tem duas séries (12/14). Terça e quinta são sessões leves (Treino C). Depois de 14 dias a partir do primeiro treino, confirme que está recuperado para ativar quatro sessões de força e uma leve, liberando as séries planejadas. Na quarta semana, avalie a progressão sem aumentos automáticos; sem confirmação, a adaptação continua.
- O modo de treino registra carga, reps/segundos, RIR e qualidade. Exercícios de lados alternados exigem registro de ambos. A conclusão inicia descanso; os timestamps mantêm a contagem mesmo após recarregar. Finalize ou cancele a sessão para guardar relatório. O treino ativo permanece disponível ao navegar.
- A Agenda inclui cinco sessões de segunda a sexta. Na adaptação, são três sessões de força A/B intercaladas por duas de abdômen com peso (Treino C). Depois, segunda A, terça B, quarta C, quinta A e sexta B mediante confirmação. Há corda opcional duas vezes por semana. Sábado e domingo: descanso completo. Os dias livres e horários são editáveis. O Treino leve continua disponível, sem agendamento. A agenda exporta os próximos 90 dias em ICS.
- O inventário deste kit já contém 4 anilhas de 1,25 kg, 4 de 1,5 kg e 4 de 2 kg (19 kg de anilhas). Edite se necessário; informe separadamente o peso real da barra de halter com presilhas e os limites do fabricante. As fichas e o modo treino mostram a montagem simétrica por lado, com cargas de teste adaptadas ao inventário; o botão para usar a carga só aparece quando o peso da barra está informado. Nenhuma carga é aplicada automaticamente. A atualização preenche inventários vazios uma única vez e preserva os já cadastrados, a adaptação, o histórico e sessões. O kit anunciado de 20 kg não representa 20 kg por halter. Não inventamos inventário. Calculadora combina pares simétricos e respeita o número de halteres e limite informado. Para barra/adaptador, confirme a montagem do fabricante; não presume que qualquer combinação seja segura.
- O cardio é pular corda, com rodadas e descansos cronometrados. Caminhadas antigas continuam no histórico; não há mais GPS.
- Evolução corporal registra medidas, fotos locais e observações. O gráfico não estima gordura corporal.
- Perfil contém backup, exportações, metas, configurações, ciclo, recuperação, equipamentos e ferramentas de privacidade.

## Arquitetura

- src/data.js: perfil inicial sem dados pessoais, objetivo de força/hipertrofia, biblioteca própria de 31 exercícios, fichas e recorrências.
- src/domain.js: regras puras, fuso, timers, sessão, adaptação, cálculo de carga, validação e estatísticas.
- src/storage.js: IndexedDB versionado (banco ritmo-private, schema v1), snapshot persistido em transação. A versão lógica do programa 2 migra o estado anterior, preservando históricos, fotos, medidas, sessões em andamento, fichas personalizadas e horários/atividades não gerenciados. Preserva cópias das fichas A/B anteriores.
- src/views.js / pages.js: telas e componentes declarativos; src/app.js: controlador, eventos e persistência.
- src/moves.js: poses-chave, dicas, respiração e cinemática dos 31 exercícios, sem DOM. src/art.js: personagem 3D autoral em WebGL, sem bibliotecas nem mídia externa. É uma demonstração didática, não uma avaliação biomecânica; procure orientação profissional para aprender a técnica.
- src/coach.js: assistente de dúvidas por palavras-chave, sem rede e sem IA; usa os registros locais.
- sw.js + manifest.webmanifest: cache da aplicação, ícones e instalabilidade. A atualização aguarda o encerramento dos clientes anteriores; altere a versão do cache quando modificar assets.
- server.mjs: servidor de desenvolvimento local, allowlist de recursos, CSP, sem banco/credenciais.
- scripts/: utilitários de build, checagem e ícones; tests/: testes Node.

## Privacidade

Nenhuma integração de rede além da entrega dos próprios arquivos. Fotos e dados ficam no IndexedDB e não saem automaticamente do dispositivo. A proteção é a do perfil do navegador/OS, sem criptografia própria. Não guarde dados em dispositivos compartilhados. O backup JSON contém TODOS os dados inclusive fotos e deve ser protegido. Exportação CSV usa aspas e neutraliza fórmulas de planilha. Importar valida a estrutura, substitui dados apenas após confirmação, e limita tamanho. Excluir dados locais não elimina backups externos. O aplicativo não sincroniza entre aparelhos e não é um dispositivo médico.

## Limites da implementação

A escolha por JavaScript modular, CSS e Node nativos ocorreu porque o registry npm estava bloqueado por permissões; não há React/TypeScript/Vite/Tailwind/shadcn, Recharts, Lucide ou Vitest/Playwright instalados. A tipografia usa Inter apenas se já existir no dispositivo, com fallback de sistema. Ícones locais simples, gráficos CSS e ilustrações canvas autorais. Não foram criados vídeos, calibrações de GPS, estimativas de calorias ou percentual de gordura. Nenhuma integração Supabase.

Lembretes são verificados enquanto a página está executando e, quando disponível, entregues por Notification/Service Worker; não há push remoto nem garantia de alerta com navegador fechado. Vibração, áudio, Wake Lock e instalação dependem do dispositivo, permissões e contexto seguro.

A persistência local usa snapshot completo; a suíte desta versão cobre migração e recuperação serializada, e a versão anterior foi verificada por recarregamento no navegador. Sem sincronização multiaba e sem bloqueio concorrente, prefira utilizar uma aba por vez. A interface usa kg/cm; outras unidades não estão implementadas. Comparação fotográfica mostra primeira e última foto. O gráfico de medidas compara primeira/última medição registrada. Progressão é recomendação baseada nas séries e RIR da própria sessão, não prescrição automática. O histórico permite filtros por períodos e por exercício na biblioteca; não há ajuste automático de carga. A capacidade física do kit não pode ser confirmada por código.

Nem todo fluxo recebeu validação ponta a ponta física nesta atualização. Veja TESTES.md para a distinção entre teste unitário, navegador e pendências. Os cenários de teste operaram com registros de teste temporários, não incluídos neste código/ZIP.
## Atualização 1.4.0 — data no treino e atualização de cache

- Durante a sessão, o cabeçalho mostra dia da semana, data, treino e horário planejados para hoje no fuso de São Paulo. Se o treino em execução for diferente, a interface deixa isso explícito.
- A montagem sugerida fica imediatamente abaixo do nome do exercício, antes da demonstração.
- O build mantém os arquivos JavaScript/CSS em uma pasta com versão e hash do conteúdo. O HTML atualizado referencia caminhos novos; o Service Worker anterior não os confunde com módulos antigos.
- A saída inclui release.json com versão e pasta de assets, e a Vercel recebe cabeçalhos que evitam reutilização de HTML, Service Worker e metadados antigos.
- Depois de publicar, confira /release.json na mesma origem; deve indicar a versão 1.4.0. Reabra o aplicativo. Não apague os dados do site: sessões e histórico continuam no IndexedDB.

## Atualização 1.5.0 — troca correta de fichas

- A sessão só é retomada automaticamente quando a ficha solicitada e a data são as mesmas. Uma sessão de outro dia ou ficha exige confirmação explícita.
- Ao confirmar a troca, a sessão anterior é guardada no histórico: concluída se todas as séries foram registradas, cancelada se incompleta, sem excluir os registros de séries.
- O painel mostra os movimentos da ficha de hoje e um botão identificado pelo nome. O treino em andamento informa quando difere da agenda e permite abrir a ficha correta.
- Em Perfil, Restaurar fichas A/B/C arquiva as versões personalizadas, restaura as três fichas originais e não altera o histórico. Use apenas se for necessário corrigir fichas editadas.
- Após publicar a atualização, confira a versão 1.5.0 em /release.json e reabra o aplicativo. Não limpe os dados do site.

## Atualização 1.6.0 — personagem 3D

- Um personagem animado demonstra os 25 exercícios na sessão, na técnica e na biblioteca, com o músculo principal em laranja forte e os secundários em laranja claro.
- A legenda acompanha a fase do movimento, com dica de execução e respiração. Há pausa, câmera lenta, ângulos prontos e rotação por arraste.
- Em exercícios unilaterais, a sessão mostra o lado que está sendo registrado.
- Funciona offline. Exercícios personalizados não têm animação e continuam com o passo a passo.
- Com animações reduzidas no sistema, as miniaturas ficam paradas; a demonstração aberta se move e pode ser pausada.

## Atualização 1.7.0 — água

- Meta diária de água (2 L no início, editável), com botões rápidos no Início e em Recuperação, tabela dos últimos 7 dias e sequência de dias com a meta batida.
- A meta fica gravada em cada dia: mudá-la não altera os dias anteriores. Registros antigos de água feitos em Recuperação continuam valendo.
- Ajustes de celular: botões com pelo menos 44 px, campos que não disparam zoom, teclado numérico, tabelas que cabem na tela e respeito às áreas do entalhe e da barra inferior.

## Atualização 1.8.0 — braços, peito, abdômen com peso, corda e assistente

- Personagem: o cotovelo dobra como dobradiça, a mão fecha na barra e os halteres não atravessam o corpo. Um teste percorre todos os exercícios quadro a quadro.
- Seis exercícios novos: crucifixo no chão, supino com pesos unidos, abdominal com peso, giro russo, inclinação lateral e corda.
- Fichas novas: A (peito, costas, ombros e braços, com rosca martelo), B (pernas, com flexão no fim) e C (abdômen com peso). As fichas A/B anteriores ficam em Treinos, Fichas anteriores; histórico, horários e cargas configuradas são preservados.
- Peso sugerido pelo último registro: diminui quando as repetições ficam abaixo do alvo, mantém na adaptação e sobe só depois dela, com alvo batido e boa execução. Usa apenas montagens possíveis com as anilhas cadastradas.
- Corda no lugar da caminhada, com cronômetro de rodadas. Assistente "Tirar dúvida" com respostas prontas.
