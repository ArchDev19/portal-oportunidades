'use client'
import { zodResolver } from '@hookform/resolvers/zod'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { avanzar } from '@/app/acciones'
import { ESTADOS, llaves, Paso, type Estado } from '@/lib/tipos'
import { Campo, PorCorregir } from './Formulario'

const SIGUIENTE: Partial<Record<Estado, Estado>> = { enviada: 'revision', revision: 'entrevista', entrevista: 'aceptada' }
export function Actualizar({ id, estado, hoy }: { id: string; estado: Estado; hoy: string }) {
  const [abierto, setAbierto] = useState(false), [intento, setIntento] = useState(0)
  const valores = { estado: SIGUIENTE[estado] ?? estado, dia: hoy, nota: '' }
  const { register, handleSubmit, setError, reset, formState: { errors, isSubmitting } } = useForm<Paso>({ resolver: zodResolver(Paso), values: valores, shouldFocusError: false })
  const enviar = handleSubmit(async (datos) => {
    const r = await avanzar(id, datos).catch(() => ({ ok: false as const, mensaje: 'No hay conexión. Inténtalo de nuevo' }))
    if (r.ok) { reset(valores); return setAbierto(false) }
    setError('root', { message: r.mensaje })
    setIntento((n) => n + 1)
  }, () => setIntento((n) => n + 1))
  if (!abierto) return <button className="boton-claro" onClick={() => setAbierto(true)}>Anotar una novedad</button>
  return (
    <form onSubmit={enviar} noValidate className="grid w-full gap-5 bg-cielo p-5">
      <PorCorregir errores={errors} intento={intento} />
      <div className="grid gap-5 sm:grid-cols-2">
        <Campo nombre="estado" etiqueta="¿En qué va?" error={errors.estado?.message}>{(a) => <select {...a} {...register('estado')} autoFocus className="campo">{llaves(ESTADOS).map((k) => <option key={k} value={k}>{ESTADOS[k]}</option>)}</select>}</Campo>
        <Campo nombre="dia" etiqueta="Fecha" error={errors.dia?.message}>{(a) => <input {...a} {...register('dia')} type="date" className="campo" />}</Campo>
      </div>
      <Campo nombre="nota" etiqueta="Nota" opcional error={errors.nota?.message}>{(a) => <textarea {...a} {...register('nota')} rows={2} placeholder="Con quién hablaste, qué te pidieron" className="campo" />}</Campo>
      <div className="flex gap-3"><button className="boton" disabled={isSubmitting}>Guardar novedad</button><button type="button" className="boton-claro" onClick={() => setAbierto(false)}>Cancelar</button></div>
    </form>
  )
}
