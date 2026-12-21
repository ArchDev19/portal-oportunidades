import Link from 'next/link'
import { faltan, mesCorto } from '@/lib/fechas'
import type { Encaje } from '@/lib/encaje'
import { lugarDe, pagoDe, TIPOS, type Oportunidad, type Tipo } from '@/lib/tipos'
import { Guardar } from './Guardar'

const TONOS: Record<Tipo, string> = { empleo: 'var(--color-rojo)', beca: 'var(--color-azul)', curso: 'var(--color-mostaza)', formacion: 'var(--color-verde)' }
/** El color dice qué es; el número, qué día cierra. El texto de al lado repite ambas cosas. */
export function Estampilla({ o, sello }: { o: Oportunidad; sello?: string }) {
  return (
    <div className="relative shrink-0 select-none" aria-hidden="true">
      <div className="estampilla" style={{ '--tono': TONOS[o.tipo] } as React.CSSProperties}>
        <div className="flex h-full flex-col items-center justify-center border border-white/70 leading-none"><span className="text-[2.1rem] font-bold tabular-nums">{Number(o.cierra.slice(8))}</span><span className="mt-1 font-semibold">{mesCorto(o.cierra)}</span></div>
      </div>
      {sello && <svg viewBox="0 0 130 80" className="absolute top-5 right-9 w-24 -rotate-12 sm:top-3 sm:w-32 text-tinta"><g fill="none" stroke="currentColor" strokeWidth="2.5"><circle cx="38" cy="40" r="33" /><circle cx="38" cy="40" r="26" strokeWidth="1.2" /><path d="M72 22q9-7 18 0t18 0 18 0M74 34q9-7 18 0t18 0 18 0M74 46q9-7 18 0t18 0 18 0M72 58q9-7 18 0t18 0 18 0" /></g><text x="38" y="38" textAnchor="middle" fontSize="18" fontWeight="700" fill="currentColor">{Number(sello.slice(8))}</text><text x="38" y="54" textAnchor="middle" fontSize="14" fontWeight="600" fill="currentColor">{mesCorto(sello)}</text></svg>}
    </div>
  )
}

export function Fila({ o, hoy, guardada, postulada, encaje }: { o: Oportunidad; hoy: string; guardada: boolean; postulada?: boolean; encaje?: Encaje }) {
  const pronto = faltan(o.cierra, hoy)
  return (
    <li className="relative flex gap-4 bg-papel p-4 sm:gap-6 sm:p-5">
      <Estampilla o={o} />
      <div className="min-w-0 flex-1">
        <h3 className="text-xl leading-snug font-bold"><Link href={`/o/${o.id}`} className="underline-offset-4 after:absolute after:inset-0 hover:underline">{o.titulo}</Link></h3>
        <p className="mt-0.5">{TIPOS[o.tipo]} de {o.organizacion}</p>
        <p className="text-gris">{lugarDe(o)}</p>
        <p className="mt-2 flex flex-wrap gap-x-5 gap-y-1 font-semibold"><span>{pagoDe(o)}</span><span className={/hoy|mañana|en [2-7] /.test(pronto) ? 'text-rojo' : ''}>{pronto}</span>
          {postulada ? <span className="text-verde">Ya te postulaste</span> : encaje && <span className="font-normal">Cumples {encaje.cumplidos} de {encaje.requisitos.length} requisitos</span>}</p>
      </div>
      <Guardar id={o.id} titulo={o.titulo} guardada={guardada} />
    </li>
  )
}
