import { beforeEach, expect, test } from 'vitest'
import { encajar, recomendar } from '@/lib/encaje'
import { mas } from '@/lib/fechas'
import { aDireccion, contar, filtrar, leerFiltros, type Contexto } from '@/lib/filtros'
import { oportunidades } from '@/lib/oportunidades'
import * as a from '@/lib/servidor/almacen'
import { Paso, Perfil, Postulacion } from '@/lib/tipos'

const HOY = '2026-12-18', todas = oportunidades(HOY)
const perfil: Perfil = { nombre: 'Lina Ríos', correo: 'lina@ejemplo.com', ciudad: 'Medellín', remoto: true, nivel: 'tecnico', experiencia: 2, areas: ['tecnologia'], habilidades: ['react', 'TypeScript', 'css', 'Git'], ingles: 'B1', pagoMinimo: 0 }
const sin: Contexto = { hoy: HOY, perfil: null }, con: Contexto = { hoy: HOY, perfil }
const buscar = (c: Record<string, string | string[]>, ctx = sin) => filtrar(todas, leerFiltros(c), ctx)
const carta: Postulacion = { nombre: 'Lina', correo: 'lina@ejemplo.com', telefono: '300 000 0000', motivo: 'x'.repeat(90), enlace: '', disponible: 'ya', acepta: true }

test('las convocatorias están bien formadas', () => {
  expect(new Set(todas.map((o) => o.id)).size).toBe(todas.length)
  for (const o of todas) { expect(o.publicada < o.cierra).toBe(true); expect(o.detalle.length).toBe(3); if (o.pago) expect(o.pago[0]).toBeLessThanOrEqual(o.pago[1]) }
})
test('la dirección guarda los filtros y se ignora lo que no existe', () => {
  const f = leerFiltros({ q: ' cocina ', tipo: ['curso', 'beca', 'hackeo'], experiencia: '0', pago: '2500000', cierre: '9', gratis: '1', orden: 'nuevas', nivel: 'x' })
  expect(f).toMatchObject({ q: 'cocina', tipo: ['curso', 'beca'], experiencia: 0, pago: 2_500_000, cierre: 0, gratis: true, orden: 'nuevas', nivel: '' })
  const p = new URL(aDireccion(f), 'http://x').searchParams
  expect(leerFiltros(Object.fromEntries([...new Set(p.keys())].map((k) => [k, p.getAll(k)])))).toEqual(f)
  expect(aDireccion(leerFiltros({ q: '', ciudad: '' }))).toBe('/')
})
test('cada filtro cumple lo que dice', () => {
  expect(buscar({ ciudad: 'cali' }).every((o) => o.ciudad === 'Cali' && o.modalidad !== 'remota')).toBe(true)
  expect(buscar({ pago: '4000000' }).every((o) => o.pago![1] >= 4e6)).toBe(true)
  expect(buscar({ cierre: '7' }).every((o) => o.cierra <= mas(HOY, 7))).toBe(true)
  expect(buscar({ nivel: 'bachillerato', experiencia: '0' }).every((o) => o.nivel === 'bachillerato' && !o.experiencia)).toBe(true)
  expect(buscar({ gratis: '1' }).every((o) => o.costo === 0 || o.pago)).toBe(true)
  expect(buscar({ cumplo: '1' }, con).map((o) => o.titulo)).toContain('Desarrollo frontend con React')
  expect(filtrar(todas, leerFiltros({}), { ...sin, hoy: mas(HOY, 400) })).toEqual([])
})
test('busca sin tildes, en plural y con todas las palabras', () => {
  expect(buscar({ q: 'electricista' }).map((o) => o.titulo)).toEqual(['Electricidad industrial'])
  expect(buscar({ q: 'CURSOS python' }).map((o) => o.titulo)).toEqual(['Fundamentos de programación con Python'])
  expect(buscar({ q: 'ilustracion' }).length).toBe(1)
  expect(buscar({ q: 'astronauta' })).toEqual([])
})
test('los números junto a cada opción son los que salen al marcarla', () => {
  const f = { modalidad: 'presencial', tipo: 'empleo' }, n = contar(todas, 'tipo', leerFiltros(f), sin)
  for (const t of ['empleo', 'beca', 'curso', 'formacion']) expect(buscar({ ...f, tipo: t }).length).toBe(n[t] ?? 0)
})
test('ordena por cierre, pago o afinidad', () => {
  const cierres = buscar({}).map((o) => o.cierra)
  expect(cierres).toEqual([...cierres].sort())
  expect(buscar({ orden: 'pago' })[0]!.titulo).toBe('Diseño de producto digital')
  expect(buscar({}, con)[0]!.titulo).toBe('Desarrollo frontend con React')
})
test('dice qué requisitos se cumplen y cuáles faltan', () => {
  const o = todas.find((x) => x.titulo === 'Desarrollo backend con Node.js')!, e = encajar(o, perfil)
  expect(e.requisitos.filter((r) => r.cumple).map((r) => r.texto)).toEqual(['Git'])
  expect(e.cumplidos).toBe(1)
  expect(e.requisitos.map((r) => r.texto)).toContain('3 años de experiencia')
})
test('recomienda con motivos y sin repetir lo que ya se guardó o envió', () => {
  const r = recomendar(todas, perfil, new Set(), new Set(), HOY)
  expect(r[0]!.o.titulo).toBe('Desarrollo frontend con React')
  expect(r[0]!.e.motivos[0]).toBe('Pide React, TypeScript y CSS, que ya sabes')
  expect(recomendar(todas, perfil, new Set(), new Set([r[0]!.o.id]), HOY).some((x) => x.o.id === r[0]!.o.id)).toBe(false)
  const curso = todas.find((o) => o.titulo === 'React desde la práctica')!, otro = todas.find((o) => o.titulo.startsWith('Fundamentos'))!
  expect(encajar(otro, perfil, [curso]).motivos).toContain('Se parece a otras que guardaste')
})
test('los formularios explican cada error', () => {
  const mal = Postulacion.safeParse({ ...carta, correo: 'lina@', motivo: 'corto', enlace: 'javascript:alert(1)', acepta: false })
  expect(mal.error!.issues.map((i) => i.path[0]).sort()).toEqual(['acepta', 'correo', 'enlace', 'motivo'])
  expect(Perfil.safeParse({ ...perfil, experiencia: Number.NaN }).error!.issues[0]!.message).toBe('Escribe un número de años')
  expect(Paso.safeParse({ estado: 'otro', dia: 'x', nota: '' }).success).toBe(false)
})

let yo: string
beforeEach(() => { yo = a.crearPersona().id })
test('postularse una sola vez y solo si sigue abierta', () => {
  const [o] = todas, vieja = { ...o!, cierra: mas(HOY, -1) }
  expect(a.postularse(yo, vieja, carta, HOY)).toMatchObject({ ok: false, mensaje: 'La convocatoria ya cerró' })
  expect(a.postularse(yo, o, carta, HOY)).toEqual({ ok: true })
  expect(a.postularse(yo, o, carta, HOY)).toMatchObject({ ok: false })
  expect(a.avanzarA(yo, o!.id, { estado: 'entrevista', dia: mas(HOY, 4), nota: 'Con Marta' })).toEqual({ ok: true })
  expect(a.leerPostulaciones(yo)).toMatchObject([{ estado: 'entrevista', pasos: [{ estado: 'enviada' }, { nota: 'Con Marta' }] }])
})
test('las que siguen en curso van primero', () => {
  const [x, y] = todas
  a.postularse(yo, x, carta, HOY); a.postularse(yo, y, carta, HOY); a.avanzarA(yo, y!.id, { estado: 'descartada', dia: HOY, nota: '' })
  expect(a.leerPostulaciones(yo).map((p) => p.oportunidadId)).toEqual([x!.id, y!.id])
})
test('cada persona ve solo lo suyo y puede borrarlo todo', () => {
  const otra = a.crearPersona(), [o] = todas
  a.alternar(yo, o!.id); a.escribirPerfil(yo, perfil); a.postularse(yo, o, carta, HOY)
  expect([a.leerGuardadas(otra.id).size, a.leerPerfil(otra.id), a.leerPostulaciones(otra.id).length]).toEqual([0, null, 0])
  expect(a.avanzarA(otra.id, o!.id, { estado: 'aceptada', dia: HOY, nota: '' }).ok).toBe(false)
  a.borrarPersona(yo)
  expect([a.leerGuardadas(yo).size, a.leerPerfil(yo), a.leerPostulaciones(yo).length]).toEqual([0, null, 0])
  expect(a.personaDe(otra.clave)).toBe(otra.id)
  a.alternar(otra.id, o!.id); a.alternar(otra.id, o!.id)
  expect(a.leerGuardadas(otra.id).size).toBe(0)
})
