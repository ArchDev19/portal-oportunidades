import type { Metadata } from 'next'
import Link from 'next/link'
import { Fila } from '@/componentes/Piezas'
import { encajar } from '@/lib/encaje'
import { contexto } from '@/lib/servidor/sesion'

export const metadata: Metadata = { title: 'Guardadas' }
export default async function Guardadas() {
  const { todas, guardadas, hoy, perfil, postulaciones } = await contexto(), enviadas = new Set(postulaciones.map((p) => p.oportunidadId))
  const lista = todas.filter((o) => guardadas.has(o.id)).sort((a, b) => a.cierra.localeCompare(b.cierra))
  return (
    <>
      <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl">Guardadas</h1>
      {lista.length ? <><p className="mt-3 text-lg">Primero, las que cierran antes.</p><ul className="mt-6 grid gap-3">{lista.map((o) => <Fila key={o.id} o={o} hoy={hoy} guardada postulada={enviadas.has(o.id)} encaje={perfil ? encajar(o, perfil) : undefined} />)}</ul></>
        : <div className="mt-6 bg-papel p-8"><p className="text-xl font-bold">Todavía no guardas ninguna.</p><p className="mt-1 mb-5">Toca la cinta junto a una oportunidad para tenerla aquí y ver cuándo cierra.</p><Link href="/" className="boton">Explorar oportunidades</Link></div>}
    </>
  )
}
