/**
 * Formato compacto (binário + base64url) para compartilhar a ficha por link.
 *
 * v1: [versão][máscara de dias não vazios]
 * v2: igual à v1, e depois do cardio vem byte atividade(0=nenhuma,1..n=ACTIVITY_TYPES), [varint min×2]. A v1 continua sendo lida.
 *   por dia: txt título, txt aquecimento, byte cardio(0=nenhum,1..n=tipo), [varint min×2, varint km×10],
 *            byte qtd, e por exercício:
 *     byte índice no catálogo (255 = personalizado → str nome, byte grupo, str dica)
 *     2 bytes (little-endian) empacotados:
 *        bits 0-3 séries (1..15; 0 = byte extra), bits 4-7 reps (0..7 índice; 15 = str),
 *        bits 8-10 descanso (0..5 índice; 7 = varint s), bit 11 tem carga, bit 12 tem carga anterior,
 *        bit 13 unilateral (só personalizados), bit 14 bi-set (par com o próximo exercício)
 *     extras na ordem: [byte séries], [str reps], [varint descanso], [varint carga×10], [varint ant×10]
 * str = varint(tamanho em bytes UTF-8) + bytes.
 * txt = varint 0 (vazio) | 1 + str (texto livre) | n≥2 (item n-2 do dicionário em data/dictionary.ts)
 */
import { ACTIVITY_TYPES, CARDIO_TYPES } from '../data/cardio'
import { COMMON_TITLES, COMMON_WARMUPS } from '../data/dictionary'
import { EXERCISES, MUSCLE_GROUPS, type MuscleGroup } from '../data/exercises'
import { REPS_OPTIONS, REST_OPTIONS } from '../data/options'
import { emptyPlan, hasCardio, newExercise, sanitizePlan } from './plan'
import type { Plan } from './types'

const VERSION = 2
const CUSTOM = 255
const CATALOG_INDEX = new Map(EXERCISES.map((e, i) => [e.id, i]))
const enc = new TextEncoder()
const dec = new TextDecoder()

class Writer {
  bytes: number[] = []
  byte(n: number) { this.bytes.push(n & 255) }
  varint(n: number) {
    let v = Math.max(0, Math.round(n))
    while (v >= 128) { this.bytes.push((v % 128) | 128); v = Math.floor(v / 128) }
    this.bytes.push(v)
  }
  str(s: string) { const b = enc.encode(s); this.varint(b.length); this.bytes.push(...b) }
  txt(s: string, dict: readonly string[]) {
    if (s === '') return this.varint(0)
    const i = dict.indexOf(s)
    if (i >= 0) return this.varint(i + 2)
    this.varint(1)
    this.str(s)
  }
}

class Reader {
  i = 0
  constructor(private b: Uint8Array) {}
  byte() { if (this.i >= this.b.length) throw new Error('eof'); return this.b[this.i++] }
  varint() {
    let v = 0, mul = 1
    for (;;) {
      const x = this.byte()
      v += (x & 127) * mul
      if (x < 128) return v
      mul *= 128
      if (mul > 2 ** 35) throw new Error('varint')
    }
  }
  str() {
    const n = this.varint()
    if (this.i + n > this.b.length) throw new Error('eof')
    const s = dec.decode(this.b.subarray(this.i, this.i + n))
    this.i += n
    return s
  }
  txt(dict: readonly string[]) {
    const c = this.varint()
    if (c === 0) return ''
    if (c === 1) return this.str()
    const t = dict[c - 2]
    if (t === undefined) throw new Error('dict')
    return t
  }
}

const toB64Url = (bytes: number[]) => {
  let bin = ''
  for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode(...bytes.slice(i, i + 0x8000))
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}
const fromB64Url = (s: string) => {
  const bin = atob(s.replace(/-/g, '+').replace(/_/g, '/'))
  return Uint8Array.from(bin, (c) => c.charCodeAt(0))
}

export function encodeCompact(plan: Plan): string {
  const w = new Writer()
  w.byte(VERSION)
  const active = plan.days.map((d) => d.exercises.length > 0 || d.title !== '' || d.warmup !== '' || hasCardio(d.cardio) || hasCardio(d.activity))
  w.byte(active.reduce((m, a, i) => (a ? m | (1 << i) : m), 0))
  plan.days.forEach((d, di) => {
    if (!active[di]) return
    w.txt(d.title, COMMON_TITLES)
    w.txt(d.warmup, COMMON_WARMUPS)
    const ci = hasCardio(d.cardio) ? (CARDIO_TYPES as readonly string[]).indexOf(d.cardio.type) + 1 : 0
    w.byte(ci)
    if (ci > 0) { w.varint((d.cardio.minutes ?? 0) * 2); w.varint((d.cardio.km ?? 0) * 10) }
    const ai = hasCardio(d.activity) ? (ACTIVITY_TYPES as readonly string[]).indexOf(d.activity.type) + 1 : 0
    w.byte(ai)
    if (ai > 0) w.varint((d.activity.minutes ?? 0) * 2)
    w.byte(d.exercises.length)
    for (const e of d.exercises) {
      const idx = CATALOG_INDEX.get(e.exId)
      w.byte(idx ?? CUSTOM)
      const ri = (REPS_OPTIONS as readonly string[]).indexOf(e.reps)
      const si = (REST_OPTIONS as readonly number[]).indexOf(e.rest)
      if (idx === undefined) { w.str(e.name ?? ''); w.byte(e.group ? MUSCLE_GROUPS.indexOf(e.group) + 1 : 0); w.str(e.tip ?? '') }
      const seriesCode = e.series >= 1 && e.series <= 15 ? e.series : 0
      const word = seriesCode | ((ri >= 0 ? ri : 15) << 4) | ((si >= 0 ? si : 7) << 8)
        | (e.load != null ? 1 << 11 : 0) | (e.prevLoad != null ? 1 << 12 : 0) | (e.unilateral && idx === undefined ? 1 << 13 : 0) | (e.biset ? 1 << 14 : 0)
      w.byte(word & 255)
      w.byte(word >> 8)
      if (seriesCode === 0) w.byte(e.series)
      if (ri < 0) w.str(e.reps)
      if (si < 0) w.varint(e.rest)
      if (e.load != null) w.varint(e.load * 10)
      if (e.prevLoad != null) w.varint(e.prevLoad * 10)
    }
  })
  return toB64Url(w.bytes)
}

export function decodeCompact(s: string): Plan | null {
  try {
    const r = new Reader(fromB64Url(s))
    const version = r.byte()
    if (version !== 1 && version !== 2) return null
    const mask = r.byte()
    const plan = emptyPlan()
    for (let di = 0; di < 7; di++) {
      if (!(mask & (1 << di))) continue
      const day = plan.days[di]
      day.title = r.txt(COMMON_TITLES)
      day.warmup = r.txt(COMMON_WARMUPS)
      const ci = r.byte()
      if (ci > 0) {
        const type = CARDIO_TYPES[ci - 1] ?? ''
        const min = r.varint() / 2, km = r.varint() / 10
        day.cardio = { type, minutes: min > 0 ? min : null, km: km > 0 ? km : null }
      }
      if (version >= 2) {
        const ai = r.byte()
        if (ai > 0) {
          const min = r.varint() / 2
          day.activity = { type: ACTIVITY_TYPES[ai - 1] ?? '', minutes: min > 0 ? min : null, km: null }
        }
      }
      const count = r.byte()
      for (let k = 0; k < count; k++) {
        const idx = r.byte()
        let exId: string, name: string | undefined, group: MuscleGroup | undefined, tip: string | undefined
        if (idx === CUSTOM) {
          name = r.str()
          const g = r.byte()
          group = g > 0 ? MUSCLE_GROUPS[g - 1] : undefined
          tip = r.str() || undefined
          exId = `custom-${Math.random().toString(36).slice(2, 10)}`
        } else {
          const cat = EXERCISES[idx]
          if (!cat) return null
          exId = cat.id
        }
        const word = r.byte() | (r.byte() << 8)
        const seriesCode = word & 15
        const repsCode = (word >> 4) & 15
        const restCode = (word >> 8) & 7
        const series = seriesCode === 0 ? r.byte() : seriesCode
        const reps = repsCode === 15 ? r.str() : REPS_OPTIONS[repsCode]
        const rest = restCode === 7 ? r.varint() : REST_OPTIONS[restCode]
        const load = word & (1 << 11) ? r.varint() / 10 : null
        const prevLoad = word & (1 << 12) ? r.varint() / 10 : null
        const unilateral = word & (1 << 13) ? true : undefined
        const biset = word & (1 << 14) ? true as const : undefined
        if (reps === undefined || rest === undefined) return null
        day.exercises.push(newExercise(exId, { name, group, tip, unilateral, series, reps, rest, load, prevLoad, biset }))
      }
    }
    return sanitizePlan(plan)
  } catch {
    return null
  }
}
