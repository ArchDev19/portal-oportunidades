import type { Metadata } from 'next'
import { borrarMisDatos } from '@/app/acciones'
import { EditarPerfil } from '@/componentes/EditarPerfil'
import { contexto } from '@/lib/servidor/sesion'

export const metadata: Metadata = { title: 'Tu perfil' }
export default async function Pagina() {
  const { perfil, todas, id } = await contexto(), orden = (l: string[]) => [...new Set(l)].sort((a, b) => a.localeCompare(b, 'es'))
  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl">Tu perfil</h1>
      <p className="mt-3 text-lg">Lo usamos para decirte qué requisitos cumples y qué oportunidades se parecen a lo que buscas.</p>
      <EditarPerfil perfil={perfil} ciudades={orden(todas.map((o) => o.ciudad))} habilidades={orden(todas.flatMap((o) => o.habilidades))} />
      {id && <details className="mt-8"><summary className="font-semibold">Borrar todos tus datos</summary><form action={borrarMisDatos} className="mt-3 grid justify-items-start gap-3"><p>Se borran tu perfil, lo que guardaste y tus postulaciones. No se puede deshacer.</p><button className="boton-claro">Borrar mis datos</button></form></details>}
    </div>
  )
}
