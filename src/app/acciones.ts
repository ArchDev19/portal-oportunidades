'use server'
import { revalidatePath } from 'next/cache'
import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import { hoyAqui } from '@/lib/fechas'
import { oportunidades } from '@/lib/oportunidades'
import { alternar, avanzarA, borrarPersona, escribirPerfil, personaDe, postularse } from '@/lib/servidor/almacen'
import { asegurarPersona } from '@/lib/servidor/sesion'
import { Paso, Perfil, Postulacion, type Respuesta } from '@/lib/tipos'

// El navegador ya validó, pero una acción es una dirección pública: aquí se valida otra vez.
const INVALIDO: Respuesta = { ok: false, mensaje: 'Revisa los datos e inténtalo de nuevo' }
const refrescar = (r: Respuesta) => { revalidatePath('/', 'layout'); return r }

export async function alternarGuardada(id: string): Promise<void> {
  if (!oportunidades(hoyAqui()).some((o) => o.id === id)) return
  alternar(await asegurarPersona(), id)
  revalidatePath('/', 'layout')
}
export async function guardarPerfil(datos: unknown): Promise<Respuesta> {
  const p = Perfil.safeParse(datos)
  if (!p.success) return INVALIDO
  escribirPerfil(await asegurarPersona(), p.data)
  return refrescar({ ok: true })
}
export async function postular(id: string, datos: unknown): Promise<Respuesta> {
  const p = Postulacion.safeParse(datos), hoy = hoyAqui()
  return p.success ? refrescar(postularse(await asegurarPersona(), oportunidades(hoy).find((o) => o.id === id), p.data, hoy)) : INVALIDO
}
export async function avanzar(id: string, datos: unknown): Promise<Respuesta> {
  const p = Paso.safeParse(datos)
  return p.success ? refrescar(avanzarA(await asegurarPersona(), id, p.data)) : INVALIDO
}
export async function borrarMisDatos(): Promise<void> {
  const galletas = await cookies(), id = personaDe(galletas.get('persona')?.value)
  if (id) borrarPersona(id)
  galletas.delete('persona')
  revalidatePath('/', 'layout')
  redirect('/')
}
