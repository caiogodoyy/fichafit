# CLAUDE.md — FichaFit

> **Mantenha este arquivo atualizado.** Qualquer sessão que fizer uma mudança grande que afete o que está aqui
> (funcionalidade nova ou removida, regra de comportamento, formato de dados ou de link, estrutura de pastas,
> comandos, deploy, convenções) **deve atualizar o CLAUDE.md na mesma tarefa**, antes de dar o trabalho por concluído.

## O que é

PWA de ficha de treino semanal: mobile-first, offline-first, **sem backend e sem autenticação**. Interface em pt-BR.
Os dados ficam só no `localStorage` do aparelho; o compartilhamento é por link que carrega a ficha inteira.

- Repositório: `git@github.com:caiogodoyy/fichafit.git`, branch `main`.
- Hospedagem: Cloudflare, endereço `fichafit.<subdomínio>.workers.dev`, ligado ao GitHub (push no `main` dispara deploy).
  A configuração do build está no painel, não no repositório (não há `wrangler.*`). Build `npm run build`,
  saída `dist`, `NODE_VERSION=22` (Vite 8 exige Node ≥ 20.19). O usuário trocou o subdomínio da conta;
  o nome novo não está registrado aqui.

## Stack e comandos

React 19, TypeScript 7, Vite 8, Tailwind CSS 4 (tema em `src/index.css`), `vite-plugin-pwa`, `lucide-react`,
`lz-string` (só para ler links antigos), `@fontsource-variable/*`, `sharp` (só nos scripts de imagem).

```bash
npm run dev            # http://localhost:5173  (-- --host para testar no celular)
npm run build          # tsc -b + vite build; precisa passar sem erros
npm run preview        # único jeito de testar service worker / offline
npm run icons          # logo, favicon e ícones PWA a partir de scripts/logo-source.jpeg
node scripts/exercise-art/build.mjs [slug ...]   # regenera public/exercises/*.png
```

Não há testes automatizados nem linter.

## Git

- Autoria **exclusiva do usuário**. A identidade já está configurada (`caiogodoyy`); **não altere `user.name`/`user.email`**.
- **Nunca** adicionar `Co-authored-by` nem qualquer menção a Claude/IA em commits.
- Mensagens em **inglês**, padrão Conventional Commits (`feat:`, `fix:`, `chore:`, `docs:`), commits organizados por assunto.
- Commit e push **somente quando o usuário pedir**. Force push só com confirmação explícita.

## Como o usuário trabalha

- Responder em português.
- Pede ajustes pequenos e incrementais; prefere **simplicidade** e já mandou remover complexidade
  (inclusive coisas que ele mesmo pediu). Não acrescente recursos não pedidos.
- Quando disser "primeiro me diga o plano" (ou equivalente), apresente e **espere** antes de implementar.

## Mapa do código

| Caminho | Conteúdo |
|---|---|
| `src/App.tsx` | Estado e orquestração: ficha, travar/salvar, abas dos dias, popups, ações de dia |
| `src/components/` | UI. `ExerciseTable` (tabela e dropdowns), `Header` (cadeado/Salvar), `CardioBlock`, `RestTimer`, `MenuSheet`, `Modal` (base de todos os popups) e os popups específicos |
| `src/lib/plan.ts` | `emptyPlan`, `newExercise`, `resolveExercise`, cardio, `sanitizePlan` (todo dado externo passa por ele) |
| `src/lib/codec.ts` | Formato binário compacto do link (documentado no topo do arquivo) |
| `src/lib/share.ts` | Montagem/leitura do link, `navigator.share`/WhatsApp, leitura de link colado |
| `src/lib/storage.ts` | `localStorage` (chave `fichafit:plan:v1`) e `navigator.storage.persist()` |
| `src/lib/duration.ts` | Estimativa de duração do treino (constantes no topo) |
| `src/data/` | `exercises.ts` (88), `templates.ts` (9), `options.ts`, `dictionary.ts`, `cardio.ts` |
| `scripts/exercise-art/` | Gerador das ilustrações: `figure.mjs` (boneco/equipamentos), `poses.mjs` (poses por slug), `build.mjs` |

## Contratos que não podem quebrar (links já enviados)

O link compacto grava **posições em listas**. Nestas listas **só acrescente no final**; nunca reordene, edite ou remova:

- catálogo em `src/data/exercises.ts`
- `REPS_OPTIONS` e `REST_OPTIONS` em `src/data/options.ts`
- `COMMON_TITLES` e `COMMON_WARMUPS` em `src/data/dictionary.ts`
- `CARDIO_TYPES` em `src/data/cardio.ts` e `MUSCLE_GROUPS` em `exercises.ts`

`ACTIVITY_TYPES` também só acrescenta no fim. Mudança no layout binário exige nova `VERSION` no `codec.ts` mantendo a leitura da anterior.
Link atual: `?p=` (compacto). Links antigos `?plan=` (lz-string) continuam sendo lidos.
O link não leva os checks de "feito" nem o perfil (leva o bi-set).

## Regras de comportamento (decididas pelo usuário)

**Cadeado / edição**
- Abre sempre travado. Primeiro acesso começa com **ficha vazia**.
- Destravado, o botão do cabeçalho é sempre **Salvar**; não há estado "Editando", faixa de aviso nem detecção de alteração.
- **Nada é gravado durante a edição**: recarregar sem salvar descarta. Travado, as mudanças gravam na hora.
- **Progresso por série** (só travado): o cartão do exercício inteiro é o botão (a imagem não: ela abre o detalhe).
  Cada toque soma 1 em `doneSets` e inicia o descanso daquele exercício (barra flutuante: +15s e Pular). Anel `n/total`;
  completo vira check cheio. Exercício concluído: toque **não faz nada**. Só zera ao fechar o popup de parabéns
  ou pelo ícone de reiniciar do cartão do dia (só com progresso; pede confirmação; zera o dia todo, não apaga exercícios).
  Ao fim do descanso toca `public/sounds/timer-end.wav` (sem vibração) via `<audio>`, não Web Audio, para soar com o iPhone no silencioso;
  o elemento é destravado no toque da série (`unlockAlarm`).
  A tela do celular fica ligada (Wake Lock em `RestTimer`) só enquanto o descanso corre; solta ao concluir/pular.
  `doneSets` não vai no link; no formato antigo `done: true` vale como todas as séries.
- Ao salvar, o blur do campo ativo é forçado antes (no iOS tocar em botão não tira o foco).

**Dia**
- O título do dia **não é editável**: `dayTitle` (`plan.ts`) o gera dos grupos dos exercícios, sem nomes de
  grupamento. Vale a primeira regra: perna (quadríceps, posteriores, glúteos) + peito/costas = FULL BODY; perna =
  INFERIOR; bíceps + tríceps sem peito/costas = BRAÇOS; empurrar (peito, tríceps) + puxar (costas, bíceps) =
  SUPERIOR; puxar = PULL; empurrar = PUSH; só ombros = OMBROS; só abdômen/panturrilha = CORE.
  `Day.title` continua no modelo e no link só por compatibilidade, sem aparecer.
- Edição permite: aquecimento (placeholder "Ex.: Mobilidade de ombro"), cardio,
  adicionar/remover exercícios, reordenar **arrastando pela alça** (sem setas),
  **substituir** tocando no nome (mantém séries, reps, descanso e carga; zera o `Ant:`), **trocar o dia inteiro com outro** (mesmo vazio) e **limpar o dia**.
- **Bi-set** (só dois exercícios): na edição, entre dois cartões vizinhos livres há um botão só com o ícone de link; ele une os dois num
  **cartão único** (alça só no topo, ícone de desfazer no cabeçalho do 1º, reps/carga de cada um, e **séries e descanso uma vez, no 2º**).
  `PlanExercise.biset` fica no 1º e significa "par com o próximo"; **vai no link** (bit 14 da palavra do exercício, sem mudar `VERSION`).
  O par divide séries e progresso (o 1º segue o 2º; `onChange` aceita lista de uids); descanso é o do 2º. Travado: um toque soma 1 série
  nos dois e o cronômetro mostra "A + B". Arrastar move o par todo (`ExerciseTable` agrupa; `onReorder`). Remover um dos dois desfaz o par
  (`keepPairs`). A estimativa de duração não soma o descanso do 1º.
- Séries, reps e descanso são **dropdowns**: séries 1–8; reps `6 - 8`, `8 - 10`, `10 - 12`, `12 - 15`, `Falha`,
  `30s`, `45s`, `60s`; descanso 30–120 s. Valor importado fora da lista aparece como opção extra.
- Carga: também **dropdown** (para não abrir o teclado): `—`, 1 em 1 kg até 40 mais múltiplos de 2,5, depois
  de 2,5 em 2,5 até 300. Confirmada no blur (a roleta do iOS dispara mudança a cada parada; sem isso `Ant:`
  registraria um valor intermediário).
- Não há seleção de texto dentro do box do exercício.
- Duração é **estimada automaticamente** (não editável): série 55 s, unilateral 85 s, 120 s de troca por exercício,
  mais os descansos. A faixa do dia mostra a soma do treino com os minutos de cardio (cardio só em km não soma).
  A segunda de um treino comum (6 exercícios, 19 séries) deve dar pelo menos 50 min.

**Cardio e atividade** (dois blocos independentes por dia; substituíram "Observações")
- **Um cardio e uma atividade por dia**, podendo ter os dois. `Day.cardio` (min e/ou km) e `Day.activity` (só minutos; mesma forma `Cardio`, km sempre null).
  Mesmo componente `CardioBlock` (`kind="activity"`) e `CardioPicker` (busca + lista). Botões "Adicionar cardio" / "Adicionar atividade" e lixeira em cada um.
- Cardio no seletor (`CARDIO_PICK`): Caminhada, Corrida, Bicicleta, Elíptico, Remo, Escada, Pular corda. `CARDIO_TYPES` (posições do link) mantém também os
  legados Esteira, Bicicleta ergométrica e Outro (fora do seletor). Atividades (`ACTIVITY_TYPES`, `data/cardio.ts`): Natação, Pilates, Fisioterapia, Futebol,
  Basquete, Vôlei, Yoga, Luta, Dança, Tênis. Novos tipos: só no fim da lista. Natação no cardio (ficha/link antigo) é movida para a atividade (`splitCardio`).
- Zero conta como vazio. Salvar exige min ou km no cardio, e min na atividade.
- **Sem check** e **fora do popup de parabéns**: os cartões são só informativos. `dayComplete` considera apenas os exercícios (dia só com
  cardio/atividade não dispara popup); o contador `feitos / total` também. Minutos de cardio e atividade somam na duração do dia.
- Título do dia (`dayHeading`): grupo do treino e/ou atividade pelo nome. `SUPERIOR E PILATES` (treino + atividade), `PILATES E CARDIO`, `PILATES`,
  `CARDIO`, `DESCANSO`. Cardio só entra no título quando não há exercícios. Aba com a cor do cardio quando não há exercícios mas há cardio/atividade.
  Sem exercícios, cardio nem atividade: "Dia de recuperação" **também na edição** (decisão do usuário).
- Link: **VERSION 2** acrescenta, depois do cardio, byte da atividade (0 = nenhuma, 1..n = `ACTIVITY_TYPES`) + varint min×2. A v1 continua sendo lida.

**Redesign (Stitch) em andamento:** fases 1–2 aplicadas (cabeçalho, cartão do dia com contador `feitos / total`, cartões de exercício, barra de descanso, popup de parabéns, logo). Título do dia mostra só o grupo (`SUPERIOR`; sem exercícios: `CARDIO` ou `DESCANSO`). Fases 1–4 aplicadas (todas as telas do design).

**Cores das abas:** o contorno indica o tipo (treino = navy; somente cardio = esmeralda suave; descanso = cinza
tracejado) sobre fundo branco; a aba selecionada é preenchida com a cor do contorno. Treino tem mais destaque que cardio.

**Visual:** cartões arredondados sobre fundo cinza claro (faixa do dia, tabela, cardio). O botão travado diz
**Modo Treino** (ícone de cadeado, sem emoji); o aquecimento aparece sem emoji. Na tabela a dica é cortada em uma
linha (completa no popup da imagem).

**Conclusão:** ao completar todas as séries do último exercício, popup animado (confete) de parabéns; ao fechar (X), zera o progresso do dia.
O botão "Enviar no WhatsApp" do popup envia uma imagem "Treino feito!" (`doneImage.ts`, gerada em canvas) e um texto curto, sem detalhes do treino, pelo
compartilhamento nativo; sem suporte a arquivos, vai só o texto por `wa.me`.

**Zoom e seleção:** zoom bloqueado (meta viewport, `touch-action` e eventos `gesture*` no `main.tsx`) e nenhum texto é selecionável (`user-select: none` global); só `input`/`textarea` ficam editáveis.

**Popups:** todos no padrão do app (`Modal`), sempre centralizados. **Nunca** usar `confirm`/`alert`/`prompt` do navegador.

**Informativo:** item "Como usar" do menu abre `InfoModal`: instalar no **iPhone** (só iPhone), por que, e
compartilhar a ficha. Curto e guiado por ícones.

**Menu** (suspenso no canto): Exportar ou importar link, Templates, Como usar, Apagar tudo (com confirmação). **Sem** compartilhar no WhatsApp.
O popup "Exportar ou importar link" mostra o link com botão Copiar e um campo para colar. Importar só **substitui** e a confirmação é uma
**mensagem** dentro do popup (não um popup): o primeiro toque valida e avisa, o segundo toque importa. Link aberto direto no navegador
(`?p=`) mostra um aviso no topo com Importar/Ignorar. Existe porque no iPhone o link abre no Safari, cujo `localStorage` é separado do app da tela inicial.
**Estado vazio** (ficha toda vazia, travado): "Monte sua ficha" com "Carregar um template" e "Começar do zero".

**Marca:** navy `#0f172a`, esmeralda `#10b981` (`#059669` para texto, hover e fundo com texto branco). Fontes:
Plus Jakarta Sans 800 no nome do app (`font-brand`), Inter no resto; empacotadas via `@fontsource-variable`
(sem CDN, para funcionar offline). Logo nova: monograma F + check sobre navy (`scripts/logo-source.jpeg`, quadrado; `npm run icons` gera tudo a partir dele). As ilustrações ainda usam `#0f2147`/`#0aa890`. Título da aba do navegador: só `FichaFit`.

## Removido de propósito (não reintroduzir sem pedido)

Card de aluno/objetivo/semana/frequência; campos "Foco" e duração manual; observações em texto livre;
exportar/restaurar backup `.json`; mesclar fichas; ficha de exemplo (virou templates);
botões de WhatsApp/copiar na tela principal; compartilhar a ficha no WhatsApp (`shareToWhatsApp`). O Copiar vive só no popup de exportar. O WhatsApp só existe no popup de treino concluído.

`Plan.profile` ainda existe no modelo, sem uso na interface.

## Pendências e limitações conhecidas

- Quase tudo foi validado só por `npm run build`; os fluxos não foram testados em navegador nem em celular.
- Imagens dos exercícios são ilustrações geradas por código; as mais fracas: supino fechado, crucifixo reto e
  inverso, remada unilateral, flexão, agachamento hack, glúteo 4 apoios, abdominal oblíquo, leg press, remada baixa com barra,
  cadeira adutora, crucifixo inclinado, agachamento no Smith, afundo com barra, hip thrust na máquina.
- O WhatsApp não permite esconder parte do link. Um link curto real exigiria servidor (ex.: função + KV na
  Cloudflare); foi discutido e **não** implementado.

## Armadilhas

- `pkill -f "vite preview"` mata o próprio shell do comando; encerre pelo PID.
- Para rodar um script TS que importa de `src/`, use `vite build --ssr script.ts --outDir <pasta dentro do projeto>`
  e execute com `node` (fora do projeto as dependências não são encontradas). Apague os temporários depois.
- Publicar em subpasta (GitHub Pages) exige `VITE_BASE=/fichafit/`.
