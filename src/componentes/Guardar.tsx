'use client'
import { useFormStatus } from 'react-dom'
import { alternarGuardada } from '@/app/acciones'

/** Es un formulario: funciona aunque el JavaScript no haya cargado todavía. */
export function Guardar({ id, titulo, guardada, conTexto }: { id: string; titulo: string; guardada: boolean; conTexto?: boolean }) {
  return <form action={alternarGuardada.bind(null, id)} className="relative"><Boton titulo={titulo} guardada={guardada} conTexto={conTexto} /></form>
}
function Boton({ titulo, guardada, conTexto }: { titulo: string; guardada: boolean; conTexto?: boolean }) {
  const { pending } = useFormStatus(), si = pending ? !guardada : guardada // cambia ya, sin esperar al servidor
  return (
    <button aria-pressed={si} aria-label={conTexto ? undefined : `Guardar ${titulo}`} className={conTexto ? 'boton-claro w-full gap-2' : 'grid size-11 place-items-center rounded-full hover:bg-cielo'}>
      <svg viewBox="0 0 24 24" className="size-7" fill={si ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2" strokeLinejoin="round" aria-hidden="true"><path d="M6 3h12v18l-6-5-6 5z" /></svg>{conTexto && (si ? 'Guardada' : 'Guardar')}
    </button>
  )
}
