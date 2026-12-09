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
  // Acrescentados depois (sempre no final, fora da ordem por grupo)
  ['step-up', 'Step Up', 'Quadríceps', 'Suba empurrando pelo pé da frente, sem impulso do de trás'],
  ['stiff-unilateral', 'Stiff Unilateral', 'Posteriores', 'Quadril alinhado, perna livre estende para trás'],
  ['equilibrio-unipodal-lateral', 'Equilíbrio Unipodal com Deslocamento Lateral', 'Glúteos', 'Num pé só, passe o peso de uma mão à outra sem desequilibrar'],
  ['pistol-squat', 'Pistol Squat', 'Quadríceps', 'Perna livre estendida à frente, calcanhar no chão'],
  ['puxada-triangulo', 'Puxada Frontal (Triângulo)', 'Costas', 'Puxe o triângulo ao peito, cotovelos para baixo'],
  ['remada-baixa-barra', 'Remada Baixa com Barra', 'Costas', 'Puxe a barra ao abdômen sem balançar o tronco'],
  ['remada-cavalinho', 'Remada Cavalinho (Triângulo)', 'Costas', 'Tronco inclinado e firme, puxe ao peito'],
  ['supino-reto-maquina', 'Supino Reto na Máquina', 'Peito', 'Escápulas no apoio, empurre sem tirar os ombros do encosto'],
  ['supino-inclinado-maquina', 'Supino Inclinado na Máquina', 'Peito', 'Pegadores na linha do peito alto, volta controlada'],
  ['supino-reto-halteres', 'Supino Reto com Halteres', 'Peito', 'Desça até alongar o peito, suba sem bater os halteres'],
  ['crucifixo-inclinado-halteres', 'Crucifixo Inclinado com Halteres', 'Peito', 'Banco 30°, cotovelos levemente flexionados'],
  ['supino-inclinado-barra', 'Supino Inclinado com Barra', 'Peito', 'Banco 30°, barra desce no peito alto'],
  ['puxada-articulada', 'Puxada Articulada na Máquina', 'Costas', 'Peito no apoio, puxe levando os cotovelos para baixo'],
  ['remada-maquina', 'Remada na Máquina', 'Costas', 'Peito apoiado, junte as escápulas no final'],
  ['remada-curvada-halteres', 'Remada Curvada com Halteres', 'Costas', 'Tronco ~45°, cotovelos rentes ao corpo'],
  ['desenvolvimento-maquina', 'Desenvolvimento na Máquina', 'Ombros', 'Lombar no encosto, empurre sem travar os cotovelos'],
  ['elevacao-lateral-maquina', 'Elevação Lateral na Máquina', 'Ombros', 'Eleve pelos cotovelos até a altura dos ombros'],
  ['crucifixo-inverso-maquina', 'Crucifixo Inverso na Máquina', 'Ombros', 'Peito no apoio, abra os braços sem encolher os ombros'],
  ['encolhimento-barra', 'Encolhimento com Barra', 'Ombros', 'Suba os ombros sem dobrar os cotovelos'],
  ['rosca-scott-maquina', 'Rosca Scott na Máquina', 'Bíceps', 'Braços colados no apoio, volta lenta'],
  ['rosca-direta-halteres', 'Rosca Direta com Halteres', 'Bíceps', 'Palmas para cima, cotovelos fixos'],
  ['triceps-maquina', 'Tríceps na Máquina', 'Tríceps', 'Cotovelos junto ao corpo, estenda por completo'],
  ['triceps-testa-halteres', 'Tríceps Testa com Halteres', 'Tríceps', 'Braços parados, só os antebraços se movem'],
  ['agachamento-smith', 'Agachamento no Smith', 'Quadríceps', 'Pés um pouco à frente da barra, coluna neutra'],
  ['agachamento-goblet', 'Agachamento Goblet', 'Quadríceps', 'Halter junto ao peito, desça entre os joelhos'],
  ['afundo-barra', 'Afundo com Barra', 'Quadríceps', 'Barra nas costas, tronco ereto, joelho quase no chão'],
  ['cadeira-adutora', 'Cadeira Adutora', 'Glúteos', 'Feche as pernas com controle, volte devagar'],
  ['levantamento-terra-halteres', 'Levantamento Terra com Halteres', 'Costas', 'Halteres ao lado das pernas, coluna sempre neutra'],
  ['hip-thrust-maquina', 'Hip Thrust na Máquina', 'Glúteos', 'Queixo no peito, contraia forte no topo'],
  ['panturrilha-em-pe-halteres', 'Panturrilha em Pé com Halteres', 'Panturrilha', 'Suba na ponta dos pés e pause no alto'],
]

const UNILATERAL = new Set([
  'remada-unilateral-halter', 'rosca-concentrada', 'triceps-coice', 'afundo-halteres',
  'agachamento-bulgaro', 'flexora-em-pe', 'gluteo-4-apoios-polia',
  'step-up', 'stiff-unilateral', 'equilibrio-unipodal-lateral', 'pistol-squat',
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
