/**
 * Valores mais comuns oferecidos nos dropdowns.
 * ATENÇÃO: REPS_OPTIONS e REST_OPTIONS são usados no formato compacto dos links
 * (guardam o índice). Só acrescente itens NO FINAL; nunca reordene nem remova.
 */
export const SERIES_OPTIONS = [1, 2, 3, 4, 5, 6, 7, 8] as const

export const REPS_OPTIONS = ['6 - 8', '8 - 10', '10 - 12', '12 - 15', 'Falha', '30s', '45s', '60s'] as const

/** Descanso em segundos */
export const REST_OPTIONS = [30, 45, 60, 75, 90, 120] as const
