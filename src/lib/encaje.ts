import { AREAS, INGLES, llaves, NIVELES, type Oportunidad, type Perfil } from './tipos'

export const plano = (t: string) => t.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().trim()
export interface Encaje { requisitos: { texto: string; cumple: boolean }[]; cumplidos: number; puntos: number; motivos: string[] }

/** Compara lo que se pide con el perfil. No da un porcentaje: muestra qué se cumple, qué falta y por qué se recomienda. */
export function encajar(o: Oportunidad, p: Perfil, guardadas: Oportunidad[] = []): Encaje {
  const mias = new Set(p.habilidades.map(plano)), sabe = o.habilidades.filter((h) => mias.has(plano(h)))
  const niveles = llaves(NIVELES), estudios = niveles.indexOf(p.nivel) >= niveles.indexOf(o.nivel)
  const ingles = !o.ingles || (p.ingles !== '' && INGLES.indexOf(p.ingles) >= INGLES.indexOf(o.ingles))
  const requisitos = [
    { texto: `Estudios: ${NIVELES[o.nivel].toLowerCase()}`, cumple: estudios },
    ...(o.experiencia ? [{ texto: `${o.experiencia} ${o.experiencia === 1 ? 'año' : 'años'} de experiencia`, cumple: p.experiencia >= o.experiencia }] : []),
    ...o.habilidades.map((h) => ({ texto: h, cumple: mias.has(plano(h)) })),
    ...(o.ingles ? [{ texto: `Inglés ${o.ingles}`, cumple: ingles }] : []),
  ]
  const interesa = p.areas.includes(o.area), remota = o.modalidad === 'remota', cerca = !!p.ciudad && plano(p.ciudad) === plano(o.ciudad)
  const pagaPoco = p.pagoMinimo > 0 && o.tipo === 'empleo' && !!o.pago && o.pago[1] < p.pagoMinimo, parecidas = guardadas.filter((g) => g.id !== o.id && g.area === o.area && g.tipo === o.tipo).length
  const puntos = (interesa ? 3 : 0) + (o.habilidades.length ? (4 * sabe.length) / o.habilidades.length : 1) + (remota ? (p.remoto ? 2 : 0) : cerca ? 2 : p.ciudad ? -2 : 0)
    - (estudios ? 0 : 3) - Math.min(3, Math.max(0, o.experiencia - p.experiencia)) - (ingles ? 0 : 1.5) - (pagaPoco ? 2 : 0) + Math.min(2, parecidas)
  const motivos = [
    ...(sabe.length ? [`Pide ${new Intl.ListFormat('es').format(sabe.slice(0, 3))}, que ya sabes`] : []), ...(interesa ? [`Es de ${AREAS[o.area].toLowerCase()}, un área que elegiste`] : []),
    ...(parecidas ? ['Se parece a otras que guardaste'] : []), ...(cerca && !remota ? [`Es en ${o.ciudad}`] : remota && p.remoto ? ['La puedes hacer desde casa'] : []),
  ]
  return { requisitos, cumplidos: requisitos.filter((r) => r.cumple).length, puntos, motivos }
}

export function recomendar(todas: Oportunidad[], p: Perfil, guardadas: Set<string>, postuladas: Set<string>, hoy: string, cuantas = 3) {
  const mias = todas.filter((o) => guardadas.has(o.id))
  return todas.filter((o) => o.cierra >= hoy && !postuladas.has(o.id) && !guardadas.has(o.id)).map((o) => ({ o, e: encajar(o, p, mias) }))
    .filter((x) => x.e.puntos >= 3 && x.e.motivos.length).sort((a, b) => b.e.puntos - a.e.puntos || a.o.cierra.localeCompare(b.o.cierra)).slice(0, cuantas)
}
