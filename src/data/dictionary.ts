/**
 * Textos comuns que viajam no link de compartilhamento como um número (1 byte) em vez do texto.
 * ATENÇÃO: a posição de cada item faz parte do formato dos links. Só acrescente NO FINAL;
 * nunca reordene, edite ou remova itens (isso mudaria o significado de links já enviados).
 */
export const COMMON_TITLES = [
  'Corpo inteiro A', 'Corpo inteiro B', 'Corpo inteiro C',
  'Superior A', 'Inferior A', 'Superior B', 'Inferior B',
  'Peito & Tríceps', 'Costas & Bíceps', 'Pernas & Ombros', 'Pernas', 'Ombros & Abdômen',
  'Empurrar (Push)', 'Puxar (Pull)', 'Pernas (Legs)',
  'Empurrar (Push) B', 'Puxar (Pull) B', 'Pernas (Legs) B',
  'Peito', 'Costas', 'Ombros', 'Braços & Abdômen',
  'Glúteos & Posteriores', 'Quadríceps & Panturrilha', 'Superiores & Abdômen', 'Glúteos & Abdômen',
  'Braços', 'Bíceps & Tríceps', 'Peito & Costas', 'Peito & Ombros', 'Costas & Ombros', 'Glúteos', 'Abdômen',
  'Quadríceps', 'Posteriores', 'Panturrilha', 'Inferiores', 'Superiores', 'Full Body',
] as const

export const COMMON_WARMUPS = [
  'Mobilidade de ombro', 'Mobilidade de quadril', 'Mobilidade de tornozelo', 'Mobilidade articular',
  'Alongamento dinâmico', '5 min esteira', '5 min bicicleta', '10 min esteira', '10 min bicicleta',
  '5 min elíptico', '5 min remo', 'Séries leves do primeiro exercício',
] as const
