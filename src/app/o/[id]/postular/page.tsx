import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound, redirect } from 'next/navigation'
import { Postularme } from '@/componentes/Postularme'
import { faltan } from '@/lib/fechas'
import { contexto } from '@/lib/servidor/sesion'

export const metadata: Metadata = { title: 'Postularme' }
export default async function Pagina({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params, c = await contexto(), o = c.todas.find((x) => x.id === id) ?? notFound()
  if (c.postulaciones.some((p) => p.oportunidadId === id)) redirect('/postulaciones')
  return (
    <div className="mx-auto max-w-2xl">
      <p className="text-lg"><Link href={`/o/${id}`} className="enlace">{o.titulo}</Link>, {o.organizacion}</p>
      <h1 className="mt-1 text-4xl font-extrabold tracking-tight sm:text-5xl">Tu postulación</h1>
      <p className="mt-3 text-lg">{faltan(o.cierra, c.hoy)}. Es una demostración: se guarda en tu seguimiento y no se envía a ninguna organización.</p>
      <Postularme id={id} tipo={o.tipo} perfil={c.perfil} />
    </div>
  )
}
