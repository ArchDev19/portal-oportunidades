'use client'
import { zodResolver } from '@hookform/resolvers/zod'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import { useForm, useWatch, type DefaultValues } from 'react-hook-form'
import { postular } from '@/app/acciones'
import { Postulacion, type Perfil, type Tipo } from '@/lib/tipos'
import { Campo, Grupo, PorCorregir } from './Formulario'

const DISPONIBLE = { ya: 'De inmediato', quince: 'En quince días', mes: 'En un mes o más' }
export function Postularme({ id, tipo, perfil }: { id: string; tipo: Tipo; perfil: Perfil | null }) {
  const router = useRouter(), llave = `borrador:${id}`
  const [intento, setIntento] = useState(0), [recuperado, setRecuperado] = useState(false)
  const inicial: DefaultValues<Postulacion> = { nombre: perfil?.nombre ?? '', correo: perfil?.correo ?? '', telefono: '', motivo: '', enlace: '' }
  const { register, handleSubmit, setError, reset, control, formState: { errors, isSubmitting, isDirty } } = useForm<Postulacion>({ resolver: zodResolver(Postulacion), defaultValues: inicial, shouldFocusError: false })
  const valores = useWatch({ control }), largo = (valores.motivo ?? '').trim().length

  // El borrador vive solo en este navegador.
  useEffect(() => {
    const previo = localStorage.getItem(llave)
    if (!previo) return
    try { reset({ ...inicial, ...(JSON.parse(previo) as object) }, { keepDefaultValues: true }); setRecuperado(true) } catch { localStorage.removeItem(llave) }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- solo al abrir
  }, [])
  useEffect(() => { if (isDirty) localStorage.setItem(llave, JSON.stringify({ ...valores, acepta: undefined })) }, [valores, isDirty, llave])

  const enviar = handleSubmit(async (datos) => {
    const r = await postular(id, datos).catch(() => ({ ok: false as const, mensaje: 'No hay conexión. Tu borrador está guardado: inténtalo de nuevo' }))
    if (!r.ok) { setError('root', { message: r.mensaje }); return setIntento((n) => n + 1) }
    localStorage.removeItem(llave)
    router.push('/postulaciones?nueva=1')
  }, () => setIntento((n) => n + 1))
  return (
    <form onSubmit={enviar} noValidate className="mt-6 grid gap-7 bg-papel p-6 sm:p-9">
      <PorCorregir errores={errors} intento={intento} />
      {recuperado && <p role="status" className="flex flex-wrap items-center justify-between gap-2 bg-cielo p-3">Recuperamos lo que habías escrito.<button type="button" className="enlace" onClick={() => { localStorage.removeItem(llave); reset(inicial); setRecuperado(false) }}>Empezar de cero</button></p>}
      <Campo nombre="nombre" etiqueta="Nombre completo" error={errors.nombre?.message}>{(a) => <input {...a} {...register('nombre')} autoComplete="name" className="campo" />}</Campo>
      <div className="grid gap-7 sm:grid-cols-2">
        <Campo nombre="correo" etiqueta="Correo" error={errors.correo?.message}>{(a) => <input {...a} {...register('correo')} type="email" autoComplete="email" className="campo" />}</Campo>
        <Campo nombre="telefono" etiqueta="Teléfono" error={errors.telefono?.message}>{(a) => <input {...a} {...register('telefono')} type="tel" autoComplete="tel" className="campo" />}</Campo>
      </div>
      <Campo nombre="motivo" etiqueta={tipo === 'beca' ? '¿Qué harías con esta beca?' : '¿Por qué te interesa?'} ayuda="Entre 80 y 1.500 letras. Un ejemplo concreto vale más que una lista de cualidades." error={errors.motivo?.message}>
        {(a) => <><textarea {...a} {...register('motivo')} rows={7} className="campo field-sizing-content min-h-44" /><p className="text-gris">{largo < 80 ? `Faltan ${80 - largo} letras` : `${largo} letras`}</p></>}</Campo>
      <Campo nombre="enlace" etiqueta="Enlace a tu trabajo o tu hoja de vida" opcional error={errors.enlace?.message}>{(a) => <input {...a} {...register('enlace')} type="url" inputMode="url" placeholder="https://" className="campo" />}</Campo>
      <Grupo nombre="disponible" titulo="¿Cuándo puedes empezar?" error={errors.disponible?.message}><div className="flex flex-wrap gap-x-7 gap-y-1">{Object.entries(DISPONIBLE).map(([v, t]) => <label key={v} className="flex min-h-10 items-center gap-2.5"><input type="radio" value={v} {...register('disponible')} className="marca" />{t}</label>)}</div></Grupo>
      <Grupo nombre="acepta" titulo="Confirmación" error={errors.acepta?.message}><label className="flex min-h-10 items-center gap-2.5"><input type="checkbox" {...register('acepta')} className="marca" />La información es mía y es cierta</label></Grupo>
      <button className="boton justify-self-start" disabled={isSubmitting}>{isSubmitting ? 'Guardando…' : 'Guardar postulación'}</button>
    </form>
  )
}
