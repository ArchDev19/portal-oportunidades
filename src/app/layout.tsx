import '@fontsource-variable/schibsted-grotesk'
import './globals.css'
import type { Metadata } from 'next'
import { Menu } from '@/componentes/Menu'
import { contexto } from '@/lib/servidor/sesion'
import { enCurso } from '@/lib/tipos'

export const metadata: Metadata = { title: { default: 'Abierta: empleos, becas y cursos', template: '%s, Abierta' }, description: 'Empleos, becas, cursos y formación en un solo lugar, con lo que pide cada uno y cuándo cierra.' }

export default async function Layout({ children }: { children: React.ReactNode }) {
  const { guardadas, postulaciones } = await contexto()
  return (
    <html lang="es"><body>
      <a href="#contenido" className="sr-only focus:not-sr-only focus:absolute focus:z-10 focus:bg-papel focus:p-3">Ir al contenido</a>
      <Menu guardadas={guardadas.size} postulaciones={postulaciones.filter((p) => enCurso(p.estado)).length} />
      <main id="contenido" tabIndex={-1} className="mx-auto max-w-7xl px-4 pt-6 pb-16 outline-none sm:px-8">{children}</main>
      <footer className="mx-auto max-w-7xl px-4 pb-10 text-gris sm:px-8"><p>Las convocatorias y las organizaciones son inventadas para esta demostración.</p></footer>
    </body></html>
  )
}
