'use client'
import { zodResolver } from '@hookform/resolvers/zod'
import Link from 'next/link'
import { useState } from 'react'
import { useController, useForm, type Control } from 'react-hook-form'
import { guardarPerfil } from '@/app/acciones'
import { AREAS, dinero, INGLES, llaves, NIVELES, Perfil } from '@/lib/tipos'
import { Campo, Grupo, PorCorregir } from './Formulario'

const numero = { setValueAs: (v: string | number) => (v === '' ? Number.NaN : Number(v)) }
export function EditarPerfil({ perfil, ciudades, habilidades }: { perfil: Perfil | null; ciudades: string[]; habilidades: string[] }) {
  const [intento, setIntento] = useState(0), [guardado, setGuardado] = useState(false)
  const { register, handleSubmit, setError, control, formState: { errors, isSubmitting } } = useForm<Perfil>({
    resolver: zodResolver(Perfil), shouldFocusError: false, defaultValues: perfil ?? { nombre: '', correo: '', ciudad: '', remoto: true, experiencia: 0, areas: [], habilidades: [], ingles: '', pagoMinimo: 0 },
  })
  const enviar = handleSubmit(async (datos) => {
    const r = await guardarPerfil(datos).catch(() => ({ ok: false as const, mensaje: 'No hay conexión. Inténtalo de nuevo' }))
    if (r.ok) return setGuardado(true)
    setError('root', { message: r.mensaje })
    setIntento((n) => n + 1)
  }, () => setIntento((n) => n + 1))
  return (
    <form onSubmit={enviar} onChange={() => setGuardado(false)} noValidate className="mt-6 grid gap-7 bg-papel p-6 sm:p-9">
      <PorCorregir errores={errors} intento={intento} />
      <div className="grid gap-7 sm:grid-cols-2">
        <Campo nombre="nombre" etiqueta="Nombre completo" error={errors.nombre?.message}>{(a) => <input {...a} {...register('nombre')} autoComplete="name" className="campo" />}</Campo>
        <Campo nombre="correo" etiqueta="Correo" error={errors.correo?.message}>{(a) => <input {...a} {...register('correo')} type="email" autoComplete="email" className="campo" />}</Campo>
        <Campo nombre="nivel" etiqueta="Estudios terminados" error={errors.nivel?.message}>{(a) => <select {...a} {...register('nivel')} defaultValue={perfil?.nivel ?? ''} className="campo"><option value="" disabled>Elige uno</option>{llaves(NIVELES).map((n) => <option key={n} value={n}>{NIVELES[n]}</option>)}</select>}</Campo>
        <Campo nombre="experiencia" etiqueta="Años de experiencia" error={errors.experiencia?.message}>{(a) => <input {...a} {...register('experiencia', numero)} inputMode="numeric" className="campo" />}</Campo>
      </div>
      <Grupo nombre="areas" titulo="Áreas que te interesan" error={errors.areas?.message}><div className="grid gap-x-6 sm:grid-cols-2">{llaves(AREAS).map((k) => <label key={k} className="flex min-h-10 items-center gap-2.5"><input type="checkbox" value={k} {...register('areas')} className="marca" />{AREAS[k]}</label>)}</div></Grupo>
      <Habilidades control={control} sugeridas={habilidades} />
      <div className="grid gap-7 sm:grid-cols-2">
        <Campo nombre="ciudad" etiqueta="Ciudad" opcional error={errors.ciudad?.message}>{(a) => <><input {...a} {...register('ciudad')} list="ciudades" autoComplete="address-level2" className="campo" /><datalist id="ciudades">{ciudades.map((c) => <option key={c} value={c} />)}</datalist></>}</Campo>
        <Campo nombre="ingles" etiqueta="Nivel de inglés" opcional error={errors.ingles?.message}>{(a) => <select {...a} {...register('ingles')} className="campo"><option value="">No lo sé o no hablo</option>{INGLES.map((n) => <option key={n}>{n}</option>)}</select>}</Campo>
        <Campo nombre="pagoMinimo" etiqueta="Pago mensual mínimo" opcional error={errors.pagoMinimo?.message}>{(a) => <select {...a} {...register('pagoMinimo', numero)} className="campo"><option value="0">Sin mínimo</option>{[1.5, 2.5, 4, 6].map((n) => <option key={n} value={n * 1e6}>{dinero(n * 1e6)}</option>)}</select>}</Campo>
        <label className="flex min-h-11 items-center gap-2.5 self-end"><input type="checkbox" {...register('remoto')} className="marca" />También me sirve remoto</label>
      </div>
      <div className="flex flex-wrap items-center gap-4"><button className="boton" disabled={isSubmitting}>{isSubmitting ? 'Guardando…' : 'Guardar perfil'}</button>
        <p role="status">{guardado && <>Perfil guardado. <Link href="/" className="enlace">Ver oportunidades para ti</Link></>}</p></div>
    </form>
  )
}

function Habilidades({ control, sugeridas }: { control: Control<Perfil>; sugeridas: string[] }) {
  const { field: { value, onChange }, fieldState: { error } } = useController({ control, name: 'habilidades' })
  const [texto, setTexto] = useState(''), [aviso, setAviso] = useState('')
  const agregar = (t = texto) => {
    const nuevas = t.split(',').map((x) => x.trim()).filter((x) => x && !value.some((v) => v.toLowerCase() === x.toLowerCase()))
    setTexto('')
    if (!nuevas.length) return
    onChange([...value, ...nuevas])
    setAviso(`Agregaste ${nuevas.join(', ')}`)
  }
  return (
    <div className="grid gap-3">
      <Campo nombre="habilidades" etiqueta="Lo que sabes hacer" opcional ayuda="Escribe una y pulsa Enter. También puedes separarlas con comas." error={error?.message}>
        {(a) => <div className="flex gap-2"><input {...a} value={texto} list="sugeridas" autoComplete="off" maxLength={200} className="campo" onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); agregar() } }}
          onChange={(e) => { const t = e.target.value; if (t.endsWith(',') || (!(e.nativeEvent as InputEvent).inputType && sugeridas.includes(t))) agregar(t); else setTexto(t) }} onBlur={() => agregar()} /><button type="button" className="boton-claro" onClick={() => agregar()}>Agregar</button><datalist id="sugeridas">{sugeridas.filter((s) => !value.includes(s)).map((s) => <option key={s} value={s} />)}</datalist></div>}
      </Campo>
      <p role="status" className="sr-only">{aviso}</p>
      {value.length > 0 && <ul aria-label="Habilidades agregadas" className="flex flex-wrap gap-2">{value.map((h) => <li key={h}><button type="button" aria-label={`Quitar ${h}`} onClick={() => { onChange(value.filter((x) => x !== h)); setAviso(`Quitaste ${h}`); document.getElementById('campo-habilidades')?.focus() }} className="inline-flex min-h-9 items-center gap-2 rounded-full bg-tinta px-4 font-semibold text-white hover:bg-rojo">{h}<span aria-hidden="true">×</span></button></li>)}</ul>}
    </div>
  )
}
