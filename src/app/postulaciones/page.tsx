import type { Metadata } from 'next'
import Link from 'next/link'
import { Actualizar } from '@/componentes/Actualizar'
import { Estampilla } from '@/componentes/Piezas'
import { largo } from '@/lib/fechas'
import { contexto } from '@/lib/servidor/sesion'
import { enCurso, ESTADOS } from '@/lib/tipos'

export const metadata: Metadata = { title: 'Postulaciones' }
export default async function Postulaciones({ searchParams }: { searchParams: Promise<{ nueva?: string }> }) {
  const { todas, postulaciones, hoy } = await contexto(), { nueva } = await searchParams
  const citas = postulaciones.filter((p) => p.estado === 'entrevista' && p.pasos.at(-1)!.dia >= hoy).sort((a, b) => a.pasos.at(-1)!.dia.localeCompare(b.pasos.at(-1)!.dia)), de = (id: string) => todas.find((o) => o.id === id)
  return (
    <div className="mx-auto max-w-4xl">
      <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl">Postulaciones</h1>
      {nueva && postulaciones.length > 0 && <p role="status" className="mt-4 bg-verde p-4 text-lg font-semibold text-white">Tu postulación quedó guardada. Actualízala aquí cuando haya novedades.</p>}
      {citas[0] && <p className="mt-4 text-xl">Tu próxima cita es el <strong>{largo(citas[0].pasos.at(-1)!.dia)}</strong>, con {de(citas[0].oportunidadId)?.organizacion}.</p>}
      {!postulaciones.length && <div className="mt-6 bg-papel p-8"><p className="text-xl font-bold">Aún no te has postulado.</p><p className="mt-1 mb-5">Cuando lo hagas, aquí verás en qué va cada una.</p><Link href="/" className="boton">Explorar oportunidades</Link></div>}
      <ul className="mt-6 grid gap-6">{postulaciones.map((p) => {
        const o = de(p.oportunidadId)
        return o && (
          <li key={o.id} className={enCurso(p.estado) ? 'sobre' : 'border-2 border-cielo-hondo'}>
            <div className="bg-papel p-5 sm:p-7">
              <div className="flex justify-between gap-6"><div className="pr-7 sm:pr-16"><p className="text-lg font-semibold">{ESTADOS[p.estado]}</p><h2 className="text-2xl leading-snug font-bold"><Link href={`/o/${o.id}`} className="underline-offset-4 hover:underline">{o.titulo}</Link></h2><p className="text-gris">{o.organizacion}</p></div><Estampilla o={o} sello={p.pasos[0]!.dia} /></div>
              <ol className="mt-5 grid gap-2">{p.pasos.map((x, i) => <li key={i} className="grid gap-x-4 border-l-4 border-cielo-hondo pl-3 last:border-rojo sm:grid-cols-[15rem_1fr]"><span><strong>{ESTADOS[x.estado]}</strong></span><span className="text-gris">{largo(x.dia)}</span>{x.nota && <span className="whitespace-pre-line sm:col-span-2">{x.nota}</span>}</li>)}</ol>
              <div className="mt-5 flex flex-wrap items-start gap-x-8 gap-y-3">
                <Actualizar id={o.id} estado={p.estado} hoy={hoy} />
                <details><summary className="min-h-11 content-center font-semibold">Lo que enviaste</summary><p className="mt-2 max-w-[60ch] whitespace-pre-line">{p.datos.motivo}</p>{p.datos.enlace && <a href={p.datos.enlace} rel="noopener noreferrer nofollow" target="_blank" className="enlace break-all">{p.datos.enlace}</a>}</details>
              </div>
            </div>
          </li>)
      })}</ul>
    </div>
  )
}
