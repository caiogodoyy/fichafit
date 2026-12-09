export type MuscleGroup =
  | 'Peito' | 'Costas' | 'Ombros' | 'Bíceps' | 'Tríceps'
  | 'Quadríceps' | 'Posteriores' | 'Glúteos' | 'Panturrilha' | 'Abdômen'

export interface Exercise {
  id: string
  name: string
  muscleGroup: MuscleGroup
  tip: string
  /** Caminho relativo a public/ — ex.: /exercises/supino-reto-barra.png */
  imagePath: string
  /** Feito um lado de cada vez (leva um pouco mais de tempo) */
  unilateral?: boolean
  custom?: boolean
}

export const MUSCLE_GROUPS: MuscleGroup[] = [
  'Peito', 'Costas', 'Ombros', 'Bíceps', 'Tríceps',
  'Quadríceps', 'Posteriores', 'Glúteos', 'Panturrilha', 'Abdômen',
]

// [slug, nome, grupo, dica]
// ATENÇÃO: a posição na lista é usada no formato compacto dos links de compartilhamento.
// Só acrescente exercícios NO FINAL; nunca reordene nem remova (isso quebraria links já enviados).
const RAW: [string, string, MuscleGroup, string][] = [
  // Peito
  ['supino-reto-barra', 'Supino Reto com Barra', 'Peito', 'Escápulas retraídas, barra toca o peito baixo'],
  ['supino-inclinado-halteres', 'Supino Inclinado com Halteres', 'Peito', 'Banco 30°, cotovelos a 45° do tronco'],
  ['supino-declinado-barra', 'Supino Declinado com Barra', 'Peito', 'Desça controlado até a parte baixa do peito'],
  ['crucifixo-reto-halteres', 'Crucifixo Reto com Halteres', 'Peito', 'Cotovelos levemente flexionados, alongue bem'],
  ['crossover-polia', 'Crossover na Polia', 'Peito', 'Feche os braços à frente, contraindo o peito'],
  ['peck-deck', 'Peck Deck (Voador)', 'Peito', 'Costas apoiadas, junte sem bater os pesos'],
  ['flexao-bracos', 'Flexão de Braços', 'Peito', 'Corpo alinhado, desça até o peito quase tocar o chão'],
  // Costas
  ['puxada-frontal', 'Puxada Frontal', 'Costas', 'Puxe a barra até a clavícula, peito aberto'],
  ['remada-curvada-barra', 'Remada Curvada com Barra', 'Costas', 'Tronco ~45°, puxe a barra ao umbigo'],
  ['remada-baixa-triangulo', 'Remada Baixa (Triângulo)', 'Costas', 'Coluna neutra, junte as escápulas no final'],
  ['remada-unilateral-halter', 'Remada Unilateral com Halter', 'Costas', 'Cotovelo rente ao corpo, sem girar o tronco'],
  ['barra-fixa', 'Barra Fixa', 'Costas', 'Suba até o queixo passar a barra, sem balançar'],
  ['pulldown-corda', 'Pulldown com Corda', 'Costas', 'Braços quase estendidos, leve inclinação do tronco'],
  ['levantamento-terra', 'Levantamento Terra', 'Costas', 'Barra rente às pernas, coluna sempre neutra'],
  // Ombros
  ['desenvolvimento-halteres', 'Desenvolvimento com Halteres', 'Ombros', 'Empurre acima da cabeça sem arquear a lombar'],
  ['desenvolvimento-militar-barra', 'Desenvolvimento Militar com Barra', 'Ombros', 'Abdômen firme, barra passa rente ao rosto'],
  ['elevacao-lateral', 'Elevação Lateral', 'Ombros', 'Suba até a altura dos ombros, cotovelo levemente dobrado'],
  ['elevacao-frontal', 'Elevação Frontal', 'Ombros', 'Alternado ou simultâneo, sem embalo'],
  ['crucifixo-inverso', 'Crucifixo Inverso', 'Ombros', 'Foco no deltoide posterior, abra os braços'],
  ['encolhimento-halteres', 'Encolhimento com Halteres', 'Ombros', 'Suba os ombros em direção às orelhas, pausa no topo'],
  ['face-pull', 'Face Pull', 'Ombros', 'Puxe a corda em direção ao rosto, cotovelos altos'],
  // Bíceps
  ['rosca-direta-barra', 'Rosca Direta com Barra', 'Bíceps', 'Cotovelos fixos ao lado do corpo'],
  ['rosca-alternada-halteres', 'Rosca Alternada com Halteres', 'Bíceps', 'Gire o punho (supinação) durante a subida'],
  ['rosca-martelo', 'Rosca Martelo', 'Bíceps', 'Pegada neutra, trabalha braquial e antebraço'],
  ['rosca-scott', 'Rosca Scott', 'Bíceps', 'Braços apoiados, não estenda totalmente embaixo'],
  ['rosca-concentrada', 'Rosca Concentrada', 'Bíceps', 'Cotovelo apoiado na coxa, contração máxima'],
  ['rosca-polia-baixa', 'Rosca na Polia Baixa', 'Bíceps', 'Tensão constante durante todo o movimento'],
  // Tríceps
  ['triceps-pulley-corda', 'Tríceps Pulley com Corda', 'Tríceps', 'Cotovelos fixos, abra a corda no final'],
  ['triceps-testa-barra-w', 'Tríceps Testa com Barra W', 'Tríceps', 'Cotovelos apontando para o teto'],
  ['triceps-frances-halter', 'Tríceps Francês com Halter', 'Tríceps', 'Halter atrás da cabeça, só o antebraço se move'],
  ['triceps-banco-mergulho', 'Mergulho no Banco', 'Tríceps', 'Cotovelos para trás, desça até 90°'],
  ['supino-fechado', 'Supino Fechado', 'Tríceps', 'Pegada na largura dos ombros, cotovelos rentes'],
  ['triceps-coice', 'Tríceps Coice', 'Tríceps', 'Tronco inclinado, estenda o braço para trás'],
  // Quadríceps
  ['agachamento-livre', 'Agachamento Livre', 'Quadríceps', 'Joelhos alinhados aos pés, desça abaixo de 90°'],
  ['leg-press-45', 'Leg Press 45°', 'Quadríceps', 'Não trave os joelhos no topo, lombar apoiada'],
  ['cadeira-extensora', 'Cadeira Extensora', 'Quadríceps', 'Estenda por completo e segure 1s no topo'],
  ['agachamento-hack', 'Agachamento Hack', 'Quadríceps', 'Pés à frente na plataforma, desça controlado'],
  ['afundo-halteres', 'Afundo com Halteres', 'Quadríceps', 'Passo largo, joelho de trás quase toca o chão'],
  ['agachamento-bulgaro', 'Agachamento Búlgaro', 'Quadríceps', 'Pé de trás no banco, tronco ereto'],
  // Posteriores
  ['mesa-flexora', 'Mesa Flexora', 'Posteriores', 'Quadril colado no banco, volta lenta'],
  ['cadeira-flexora', 'Cadeira Flexora', 'Posteriores', 'Flexione até o máximo, controle a volta'],
  ['stiff-barra', 'Stiff com Barra', 'Posteriores', 'Joelhos semiflexionados, quadril para trás'],
  ['stiff-halteres', 'Stiff com Halteres', 'Posteriores', 'Halteres rentes às pernas, sinta alongar'],
  ['flexora-em-pe', 'Flexora em Pé', 'Posteriores', 'Uma perna por vez, sem balançar o quadril'],
  // Glúteos
  ['hip-thrust', 'Hip Thrust', 'Glúteos', 'Queixo no peito, contraia forte no topo'],
  ['elevacao-pelvica', 'Elevação Pélvica', 'Glúteos', 'Pés apoiados, suba o quadril e segure 1s'],
  ['abdutora', 'Cadeira Abdutora', 'Glúteos', 'Tronco levemente inclinado à frente'],
  ['gluteo-4-apoios-polia', 'Glúteo 4 Apoios na Polia', 'Glúteos', 'Chute para trás, sem arquear a lombar'],
  ['agachamento-sumo', 'Agachamento Sumô', 'Glúteos', 'Pés bem abertos, pontas levemente para fora'],
  // Panturrilha
  ['panturrilha-em-pe', 'Panturrilha em Pé', 'Panturrilha', 'Amplitude total, pausa no alto'],
  ['panturrilha-sentado', 'Panturrilha Sentado', 'Panturrilha', 'Foco no sóleo, movimento lento'],
  ['panturrilha-leg-press', 'Panturrilha no Leg Press', 'Panturrilha', 'Só a ponta dos pés na plataforma'],
  // Abdômen
  ['abdominal-crunch', 'Abdominal Crunch', 'Abdômen', 'Suba só as costelas, queixo afastado do peito'],
  ['abdominal-infra', 'Abdominal Infra', 'Abdômen', 'Eleve o quadril, não balance as pernas'],
  ['prancha-isometrica', 'Prancha Isométrica', 'Abdômen', 'Corpo reto, abdômen e glúteos contraídos'],
  ['abdominal-na-polia', 'Abdominal na Polia', 'Abdômen', 'Flexione o tronco, quadril parado'],
  ['elevacao-de-pernas', 'Elevação de Pernas', 'Abdômen', 'Sem embalo, controle a descida'],
  ['abdominal-obliquo', 'Abdominal Oblíquo', 'Abdômen', 'Gire o tronco levando o cotovelo ao joelho oposto'],
]

const UNILATERAL = new Set([
  'remada-unilateral-halter', 'rosca-concentrada', 'triceps-coice', 'afundo-halteres',
  'agachamento-bulgaro', 'flexora-em-pe', 'gluteo-4-apoios-polia',
])

export const EXERCISES: Exercise[] = RAW.map(([slug, name, muscleGroup, tip]) => ({
  unilateral: UNILATERAL.has(slug),
  id: slug,
  name,
  muscleGroup,
  tip,
  imagePath: `/exercises/${slug}.png`,
}))

export const EXERCISE_BY_ID: Record<string, Exercise> = Object.fromEntries(
  EXERCISES.map((e) => [e.id, e]),
)
