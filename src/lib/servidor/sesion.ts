import { cookies, headers } from 'next/headers'
import { cache } from 'react'
import { hoyAqui } from '@/lib/fechas'
import { oportunidades } from '@/lib/oportunidades'
import { crearPersona, leerGuardadas, leerPerfil, leerPostulaciones, personaDe } from './almacen'

/** Todo lo que una página necesita saber de quien la abre. `cache` evita leerlo dos veces en la misma visita. */
export const contexto = cache(async () => {
  const id = personaDe((await cookies()).get('persona')?.value), hoy = hoyAqui()
  return { id, hoy, todas: oportunidades(hoy), perfil: id ? leerPerfil(id) : null, guardadas: id ? leerGuardadas(id) : new Set<string>(), postulaciones: id ? leerPostulaciones(id) : [] }
})
/** Nadie recibe una cookie por mirar: se crea al guardar algo por primera vez. Solo se puede llamar desde una acción. */
export async function asegurarPersona(): Promise<string> {
  const galletas = await cookies(), actual = personaDe(galletas.get('persona')?.value)
  if (actual) return actual
  const { id, clave } = crearPersona()
  galletas.set('persona', clave, { httpOnly: true, sameSite: 'lax', path: '/', maxAge: 31_536_000, secure: (await headers()).get('x-forwarded-proto') === 'https' })
  return id
}
