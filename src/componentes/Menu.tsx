'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'

export function Menu({ guardadas, postulaciones }: { guardadas: number; postulaciones: number }) {
  const ruta = usePathname()
  const enlace = (a: string, t: string, n = 0) => {
    const aqui = a === '/' ? ruta === '/' || ruta.startsWith('/o/') : ruta === a
    return <Link href={a} aria-current={aqui ? 'page' : undefined} className={`py-2.5 font-semibold whitespace-nowrap sm:text-lg underline-offset-8 hover:underline ${aqui ? 'underline decoration-rojo decoration-4' : ''}`}>{t}{n > 0 && <span className="font-normal"> ({n})</span>}</Link>
  }
  return (
    <header className="mx-auto flex max-w-7xl flex-wrap items-center gap-x-6 px-4 pt-5 sm:px-8">
      <Link href="/" className="mr-auto text-3xl font-extrabold tracking-tight text-rojo">Abierta</Link>
      {/* En el móvil, el perfil sube junto a la marca y los demás ocupan su propia línea. */}
      <nav aria-label="Principal" className="contents">
        <div className="order-2 flex justify-between gap-x-3 max-sm:basis-full sm:gap-x-6 sm:order-1">{enlace('/', 'Explorar')}{enlace('/guardadas', 'Guardadas', guardadas)}{enlace('/postulaciones', 'Postulaciones', postulaciones)}</div>
        <div className="order-1 flex sm:order-2">{enlace('/perfil', 'Tu perfil')}</div>
      </nav>
    </header>
  )
}
