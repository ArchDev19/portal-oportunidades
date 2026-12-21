import { encajar, plano } from './encaje'
import { diasHasta } from './fechas'
import { AREAS, llaves, MODALIDADES, NIVELES, TIPOS, type Area, type Modalidad, type Nivel, type Oportunidad, type Perfil, type Tipo } from './tipos'

export const ORDENES = { encaje: 'Más afines a ti', cierre: 'Cierran primero', nuevas: 'Más nuevas', pago: 'Mejor pago' } as const
export interface Filtros {
  q: string; tipo: Tipo[]; area: Area[]; modalidad: Modalidad[]; ciudad: string; nivel: Nivel | ''; experiencia: number | null; pago: number; cierre: 0 | 7 | 30; gratis: boolean; cumplo: boolean; orden: keyof typeof ORDENES | ''
}
type Crudo = Record<string, string | string[] | undefined>
const uno = (v: Crudo[string]) => (Array.isArray(v) ? v[0] : v) ?? ''
const varios = <T extends string>(v: Crudo[string], validos: readonly T[]) => [...new Set([v ?? []].flat())].filter((x): x is T => (validos as readonly string[]).includes(x))

/** Los filtros viven en la dirección: se pueden compartir, guardar y deshacer con «Atrás». Lo que no se entiende se ignora. */
export function leerFiltros(c: Crudo): Filtros {
  const numero = (v: Crudo[string]) => (/^\d{1,9}$/.test(uno(v)) ? Number(uno(v)) : null), cierre = numero(c.cierre)
  return {
    q: uno(c.q).trim().slice(0, 100), tipo: varios(c.tipo, llaves(TIPOS)), area: varios(c.area, llaves(AREAS)), modalidad: varios(c.modalidad, llaves(MODALIDADES)), ciudad: uno(c.ciudad).slice(0, 60),
    nivel: varios(uno(c.nivel), llaves(NIVELES))[0] ?? '', experiencia: numero(c.experiencia), pago: numero(c.pago) ?? 0, cierre: cierre === 7 || cierre === 30 ? cierre : 0,
    gratis: uno(c.gratis) === '1', cumplo: uno(c.cumplo) === '1', orden: varios(uno(c.orden), llaves(ORDENES))[0] ?? '',
  }
}
export function aDireccion(f: Filtros): string {
  const p = new URLSearchParams()
  for (const [k, v] of Object.entries(f)) for (const x of [v].flat()) if (x === true) p.append(k, '1'); else if (x !== '' && x !== false && x !== null && !(x === 0 && k !== 'experiencia')) p.append(k, String(x))
  return p.size ? `/?${p}` : '/'
}

const palabras = (t: string) => plano(t).match(/[a-z0-9ñ.+#]+/g) ?? []
/** «cocinas» encuentra «cocina», «electricista» encuentra «electricidad». */
const base = (p: string) => (p.length > 8 ? p.slice(0, 8) : p.length > 4 ? p.replace(/(?:es|s)$/, '') : p)
const textoDe = (o: Oportunidad) => palabras([o.titulo, o.organizacion, o.ciudad, AREAS[o.area], TIPOS[o.tipo], MODALIDADES[o.modalidad], o.resumen, ...o.habilidades, ...o.detalle].join(' '))

export interface Contexto { hoy: string; perfil: Perfil | null }
export function pasa(o: Oportunidad, f: Filtros, { hoy, perfil }: Contexto, sin?: keyof Filtros): boolean {
  const en = <T,>(k: keyof Filtros, lista: T[], v: T) => sin === k || !lista.length || lista.includes(v)
  if (o.cierra < hoy || !en('tipo', f.tipo, o.tipo) || !en('area', f.area, o.area) || !en('modalidad', f.modalidad, o.modalidad)) return false
  if (f.ciudad && (o.modalidad === 'remota' || plano(o.ciudad) !== plano(f.ciudad))) return false
  if (f.nivel && llaves(NIVELES).indexOf(o.nivel) > llaves(NIVELES).indexOf(f.nivel)) return false
  if (f.experiencia !== null && o.experiencia > f.experiencia) return false
  if (f.pago && (!o.pago || o.pago[1] < f.pago)) return false
  if (f.cierre && diasHasta(o.cierra, hoy) > f.cierre) return false
  if (f.gratis && o.costo !== 0 && !o.pago) return false
  if (f.cumplo && perfil && encajar(o, perfil).requisitos.some((r) => !r.cumple)) return false
  if (!f.q) return true
  const suyas = textoDe(o)
  return palabras(f.q).filter((p) => p.length > 2).every((p) => suyas.some((s) => s.startsWith(base(p))))
}

export function filtrar(todas: Oportunidad[], f: Filtros, c: Contexto): Oportunidad[] {
  const orden = f.orden && (f.orden !== 'encaje' || c.perfil) ? f.orden : c.perfil ? 'encaje' : 'cierre', cierre = (a: Oportunidad, b: Oportunidad) => a.cierra.localeCompare(b.cierra)
  const puntos = new Map(orden === 'encaje' ? todas.map((o) => [o.id, encajar(o, c.perfil!).puntos]) : [])
  return todas.filter((o) => pasa(o, f, c)).sort((a, b) => (orden === 'encaje' ? puntos.get(b.id)! - puntos.get(a.id)! : orden === 'nuevas' ? b.publicada.localeCompare(a.publicada) : orden === 'pago' ? (b.pago?.[1] ?? 0) - (a.pago?.[1] ?? 0) : 0) || cierre(a, b))
}
/** Cuántas quedarían al marcar cada opción, contando los demás filtros. */
export function contar<K extends 'tipo' | 'area' | 'modalidad'>(todas: Oportunidad[], k: K, f: Filtros, c: Contexto): Record<string, number> {
  const r: Record<string, number> = {}
  for (const o of todas) if (pasa(o, f, c, k)) r[o[k]] = (r[o[k]] ?? 0) + 1
  return r
}
