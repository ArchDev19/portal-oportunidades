import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { Guardar } from '@/componentes/Guardar'
import { Estampilla } from '@/componentes/Piezas'
import { encajar } from '@/lib/encaje'
import { faltan, largo } from '@/lib/fechas'
import { contexto } from '@/lib/servidor/sesion'
import { AREAS, lugarDe, pagoDe, TIPOS, type Perfil } from '@/lib/tipos'

type Props = { params: Promise<{ id: string }> }
const buscar = async (p: Props['params']) => { const { id } = await p, c = await contexto(); return { c, o: c.todas.find((x) => x.id === id) ?? notFound() } }
export const generateMetadata = async ({ params }: Props): Promise<Metadata> => ({ title: (await buscar(params)).o.titulo })
/** Con un perfil vacío, la comparación sirve para listar lo que se pide. */
const NADIE: Perfil = { nombre: '', correo: '', ciudad: '', remoto: true, nivel: 'bachillerato', experiencia: 0, areas: [], habilidades: [], ingles: '', pagoMinimo: 0 }

export default async function Detalle({ params }: Props) {
  const { o, c } = await buscar(params), { requisitos, cumplidos } = encajar(o, c.perfil ?? NADIE), enviada = c.postulaciones.some((p) => p.oportunidadId === o.id)
  const datos: [string, string][] = [['Dónde', lugarDe(o)], [o.tipo === 'empleo' || o.pago ? 'Pago' : 'Valor', pagoDe(o)], ['Duración', o.duracion], ['Área', AREAS[o.area]]]
  const faltantes = requisitos.filter((r) => !r.cumple).map((r) => r.texto)
  return (
    <article className="grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_22rem]">
      <div className="bg-papel p-6 sm:p-10">
        <div className="flex justify-between gap-6"><div><p className="text-lg">{TIPOS[o.tipo]} de {o.organizacion}</p><h1 className="mt-1 text-4xl leading-[1.1] font-extrabold tracking-tight sm:text-5xl">{o.titulo}</h1></div><Estampilla o={o} /></div>
        <p className="mt-6 max-w-[60ch] text-xl leading-relaxed">{o.resumen}</p>
        <dl className="mt-8 grid gap-x-8 gap-y-4 sm:grid-cols-2">{datos.map(([k, v]) => <div key={k}><dt className="text-gris">{k}</dt><dd className="text-lg font-semibold">{v}</dd></div>)}</dl>
        <h2 className="mt-9 text-2xl font-bold">Lo que debes saber</h2>
        <ul className="mt-3 grid max-w-[60ch] list-disc gap-2 pl-5 text-lg marker:text-rojo">{o.detalle.map((d) => <li key={d}>{d}</li>)}</ul>
      </div>
      <aside className="grid gap-4 lg:sticky lg:top-6">
        <div className="grid gap-3 bg-papel p-6">
          <p><strong className="block text-2xl">{faltan(o.cierra, c.hoy)}</strong><span className="text-gris">Hasta el {largo(o.cierra)}</span></p>
          {enviada ? <Link href="/postulaciones" className="boton">Ver tu postulación</Link> : o.cierra >= c.hoy && <Link href={`/o/${o.id}/postular`} className="boton">Postularme</Link>}
          <Guardar id={o.id} titulo={o.titulo} guardada={c.guardadas.has(o.id)} conTexto />
        </div>
        <section aria-labelledby="t-piden" className="bg-papel p-6">
          <h2 id="t-piden" className="text-xl font-bold">{c.perfil ? `Cumples ${cumplidos} de ${requisitos.length} requisitos` : 'Lo que piden'}</h2>
          <ul className="mt-3 grid gap-2">{requisitos.map((r) => <li key={r.texto} className="flex items-center gap-2.5">{c.perfil && <svg viewBox="0 0 24 24" className={`size-6 shrink-0 ${r.cumple ? 'text-verde' : 'text-rojo'}`} role="img" aria-label={r.cumple ? 'Lo cumples:' : 'Te falta:'}><circle cx="12" cy="12" r="10.5" fill={r.cumple ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2" strokeDasharray={r.cumple ? undefined : '3 3'} />{r.cumple && <path d="m7 12.5 3.4 3.4L17 9" fill="none" stroke="#fff" strokeWidth="2.5" />}</svg>}{r.texto}</li>)}</ul>
          {c.perfil ? faltantes.length > 0 && <p className="mt-4 border-t border-linea pt-4">Puedes postularte aunque te falte algo. <Link className="enlace" href={`/?tipo=curso&tipo=formacion&area=${o.area}`}>Ver cursos de {AREAS[o.area].toLowerCase()}</Link></p>
            : <p className="mt-4 border-t border-linea pt-4"><Link href="/perfil" className="enlace">Crea tu perfil</Link> para ver cuáles cumples.</p>}
        </section>
      </aside>
    </article>
  )
}
