import Link from 'next/link'
import { Filtrador } from '@/componentes/Filtrador'
import { Fila } from '@/componentes/Piezas'
import { encajar, recomendar } from '@/lib/encaje'
import { aDireccion, contar, filtrar, leerFiltros, ORDENES, pasa, type Filtros } from '@/lib/filtros'
import { contexto } from '@/lib/servidor/sesion'
import { AREAS, dinero, llaves, MODALIDADES, NIVELES, TIPOS } from '@/lib/tipos'

const NOMBRES = { tipo: TIPOS, area: AREAS, modalidad: MODALIDADES }
const PAGOS = [1_500_000, 2_500_000, 4_000_000, 6_000_000]

export default async function Explorar({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const f = leerFiltros(await searchParams), { hoy, perfil, guardadas, postulaciones, todas } = await contexto(), c = { hoy, perfil }
  const vacio = leerFiltros({}), abiertas = todas.filter((o) => pasa(o, vacio, c)), lista = filtrar(todas, f, c), puestos = quitables(f)
  const enviadas = new Set(postulaciones.map((p) => p.oportunidadId)), pronto = filtrar(todas, { ...vacio, cierre: 7 }, c).length, ciudades = [...new Set(todas.map((o) => o.ciudad))].sort((a, b) => a.localeCompare(b, 'es'))
  const sugeridas = !puestos.length && perfil ? recomendar(todas, perfil, guardadas, enviadas, hoy) : []
  const opciones = (k: keyof typeof NOMBRES, titulo: string) => {
    const n = contar(todas, k, f, c)
    return <fieldset><legend className="mb-1.5 text-lg font-bold">{titulo}</legend>{Object.entries(NOMBRES[k]).map(([v, t]) => <label key={v} className="flex min-h-9 items-center gap-2.5"><input type="checkbox" form="filtros" name={k} value={v} defaultChecked={(f[k] as string[]).includes(v)} className="marca" /><span className="flex-1">{t}</span><span className="text-gris tabular-nums">{n[v] ?? 0}</span></label>)}</fieldset>
  }
  return (
    <Filtrador filtros={f}>
      <h1 className="max-w-3xl text-4xl leading-[1.08] font-extrabold tracking-tight sm:text-6xl">{abiertas.length} oportunidades abiertas hoy</h1>
      <p className="mt-3 text-xl"><Link className="enlace" href={aDireccion({ ...vacio, cierre: 7 })}>{pronto} cierran en los próximos siete días</Link></p>
      <div role="search" className="mt-6 flex gap-2"><input type="search" form="filtros" name="q" defaultValue={f.q} aria-label="Buscar oportunidades" placeholder="Oficio, habilidad o lugar" className="campo min-h-14 rounded-full! px-6 text-xl" /><button form="filtros" className="boton min-h-14">Buscar</button></div>

      {sugeridas.length > 0 && <section aria-labelledby="t-sugeridas" className="mt-10"><h2 id="t-sugeridas" className="text-2xl font-bold">Para ti, {perfil!.nombre.split(' ')[0]}</h2>
        <ul className="mt-3 grid gap-4 lg:grid-cols-3">{sugeridas.map(({ o, e }) => <li key={o.id} className="sobre"><div className="relative h-full bg-papel p-5"><h3 className="text-xl leading-snug font-bold"><Link href={`/o/${o.id}`} className="underline-offset-4 after:absolute after:inset-0 hover:underline">{o.titulo}</Link></h3><p className="text-gris">{TIPOS[o.tipo]} de {o.organizacion}</p><ul className="mt-3 grid gap-1">{e.motivos.slice(0, 3).map((m) => <li key={m} className="border-l-4 border-cielo-hondo pl-2.5">{m}</li>)}</ul></div></li>)}</ul></section>}
      {!perfil && !puestos.length && <p className="mt-8 bg-papel p-5 text-lg">Cuéntanos qué sabes hacer y te mostramos cuáles puedes pedir y qué te falta para las demás. <Link href="/perfil" className="enlace">Crear tu perfil</Link></p>}

      <div className="mt-10 grid items-start gap-8 lg:grid-cols-[17rem_minmax(0,1fr)]">
        <details className="filtros"><summary className="boton-claro list-none">Filtros{puestos.length > 0 && ` (${puestos.length})`}</summary>
          <div className="mt-4 grid gap-6 sm:grid-cols-2 lg:mt-0 lg:grid-cols-1">
            {opciones('tipo', 'Qué buscas')}{opciones('modalidad', 'Modalidad')}{opciones('area', 'Área')}
            <div className="grid content-start gap-4">
              <label className="grid gap-1.5 font-bold">Ciudad<select form="filtros" name="ciudad" defaultValue={f.ciudad} className="campo font-normal"><option value="">Todas</option>{ciudades.map((x) => <option key={x}>{x}</option>)}</select></label>
              <label className="grid gap-1.5 font-bold">Tus estudios<select form="filtros" name="nivel" defaultValue={f.nivel} className="campo font-normal"><option value="">Cualquiera</option>{llaves(NIVELES).map((n) => <option key={n} value={n}>{NIVELES[n]}</option>)}</select></label>
              <label className="grid gap-1.5 font-bold">Tu experiencia<select form="filtros" name="experiencia" defaultValue={f.experiencia ?? ''} className="campo font-normal"><option value="">Cualquiera</option><option value="0">Sin experiencia</option><option value="1">Un año</option><option value="2">Dos años</option><option value="3">Tres o más</option></select></label>
              <label className="grid gap-1.5 font-bold">Pago mensual desde<select form="filtros" name="pago" defaultValue={f.pago || ''} className="campo font-normal"><option value="">Cualquiera</option>{PAGOS.map((p) => <option key={p} value={p}>{dinero(p)}</option>)}</select></label>
              <label className="grid gap-1.5 font-bold">Cierra<select form="filtros" name="cierre" defaultValue={f.cierre || ''} className="campo font-normal"><option value="">Cuando sea</option><option value="7">En siete días</option><option value="30">En un mes</option></select></label>
              <label className="flex min-h-9 items-center gap-2.5"><input type="checkbox" form="filtros" name="gratis" value="1" defaultChecked={f.gratis} className="marca" />Gratis o con pago</label>
              {perfil && <label className="flex min-h-9 items-center gap-2.5"><input type="checkbox" form="filtros" name="cumplo" value="1" defaultChecked={f.cumplo} className="marca" />Cumplo todo lo que piden</label>}
            </div>
          </div>
        </details>
        <section aria-labelledby="t-lista">
          <div className="flex flex-wrap items-end justify-between gap-3"><h2 id="t-lista" className="text-2xl font-bold"><span role="status">{lista.length === 1 ? 'Una oportunidad' : `${lista.length} oportunidades`}</span></h2>
            <label className="flex items-center gap-2 font-semibold">Orden<select form="filtros" name="orden" defaultValue={f.orden} className="campo w-auto font-normal"><option value="">{perfil ? ORDENES.encaje : ORDENES.cierre}</option>{llaves(ORDENES).filter((k) => k !== (perfil ? 'encaje' : 'cierre') && (perfil || k !== 'encaje')).map((k) => <option key={k} value={k}>{ORDENES[k]}</option>)}</select></label></div>
          {puestos.length > 0 && <ul className="mt-3 flex flex-wrap items-center gap-2">{puestos.map((p) => <li key={p.texto}><Link scroll={false} href={p.sin} aria-label={`Quitar el filtro ${p.texto}`} className="inline-flex min-h-9 items-center gap-2 rounded-full bg-tinta px-4 font-semibold text-white hover:bg-rojo">{p.texto}<span aria-hidden="true">×</span></Link></li>)}<li><Link scroll={false} href="/" className="enlace px-2">Quitar todos</Link></li></ul>}
          {lista.length ? <ul className="mt-4 grid gap-3">{lista.map((o) => <Fila key={o.id} o={o} hoy={hoy} guardada={guardadas.has(o.id)} postulada={enviadas.has(o.id)} encaje={perfil ? encajar(o, perfil) : undefined} />)}</ul>
            : <div className="mt-4 bg-papel p-8"><p className="text-xl font-bold">Ninguna cumple todos esos filtros.</p><p className="mt-1">Quita el que menos te importe. Los números junto a cada opción muestran cuántas hay.</p></div>}
        </section>
      </div>
    </Filtrador>
  )
}

function quitables(f: Filtros): { texto: string; sin: string }[] {
  const q = (texto: string, cambio: Partial<Filtros>) => ({ texto, sin: aDireccion({ ...f, ...cambio }) })
  return [
    ...(f.q ? [q(`«${f.q}»`, { q: '' })] : []), ...f.tipo.map((t) => q(TIPOS[t], { tipo: f.tipo.filter((x) => x !== t) })), ...f.modalidad.map((m) => q(MODALIDADES[m], { modalidad: f.modalidad.filter((x) => x !== m) })),
    ...f.area.map((a) => q(AREAS[a], { area: f.area.filter((x) => x !== a) })), ...(f.ciudad ? [q(f.ciudad, { ciudad: '' })] : []), ...(f.nivel ? [q(`Con ${NIVELES[f.nivel].toLowerCase()}`, { nivel: '' })] : []),
    ...(f.experiencia !== null ? [q(f.experiencia ? `Hasta ${f.experiencia} ${f.experiencia === 1 ? 'año' : 'años'} de experiencia` : 'Sin experiencia', { experiencia: null })] : []), ...(f.pago ? [q(`Desde ${dinero(f.pago)}`, { pago: 0 })] : []),
    ...(f.cierre ? [q(f.cierre === 7 ? 'Cierra en siete días' : 'Cierra en un mes', { cierre: 0 })] : []), ...(f.gratis ? [q('Gratis o con pago', { gratis: false })] : []), ...(f.cumplo ? [q('Cumplo todo', { cumplo: false })] : []),
  ]
}
