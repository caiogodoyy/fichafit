/**
 * Cardio. A posição no link é o índice nesta lista: nunca reordene nem remova, só acrescente no final.
 * 'Esteira', 'Bicicleta ergométrica' e 'Outro' não aparecem mais no seletor, mas ficam aqui para ler links antigos.
 * 'Natação' (posição 10) virou atividade: ao ler um link/ficha antiga ela é movida para a atividade do dia.
 */
export const CARDIO_TYPES = [
  'Esteira', 'Caminhada', 'Corrida', 'Bicicleta', 'Bicicleta ergométrica',
  'Elíptico', 'Remo', 'Escada', 'Pular corda', 'Natação', 'Outro',
] as const

/** Mostrados no seletor de cardio (a ordem aqui é livre). */
export const CARDIO_PICK: readonly string[] = ['Caminhada', 'Corrida', 'Bicicleta', 'Elíptico', 'Remo', 'Escada', 'Pular corda']

/** Atividades (pilates, esportes…): só minutos. Posição no link (v2) = índice: só acrescente no final. */
export const ACTIVITY_TYPES = [
  'Natação', 'Pilates', 'Fisioterapia', 'Futebol', 'Basquete', 'Vôlei', 'Yoga', 'Luta', 'Dança', 'Tênis',
] as const
