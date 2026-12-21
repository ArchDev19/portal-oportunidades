'use client'
import { useEffect, useRef, type ReactNode } from 'react'
import type { FieldErrors } from 'react-hook-form'

interface Atributos { id: string; 'aria-invalid': boolean; 'aria-describedby': string | undefined }
/** Une etiqueta, ayuda y error con su campo para que un lector de pantalla los anuncie juntos. */
export function Campo({ nombre, etiqueta, ayuda, error, opcional, children }: { nombre: string; etiqueta: string; ayuda?: string; error?: string; opcional?: boolean; children: (a: Atributos) => ReactNode }) {
  const id = `campo-${nombre}`, partes = [ayuda && `${id}-ayuda`, error && `${id}-error`].filter(Boolean).join(' ')
  return (
    <div className="grid gap-1.5">
      <label htmlFor={id} className="text-lg font-semibold">{etiqueta}{opcional && <span className="font-normal text-gris"> (opcional)</span>}</label>
      {ayuda && <p id={`${id}-ayuda`} className="text-gris">{ayuda}</p>}
      {children({ id, 'aria-invalid': !!error, 'aria-describedby': partes || undefined })}
      <Error id={`${id}-error`} texto={error} />
    </div>
  )
}
export function Grupo({ nombre, titulo, ayuda, error, children }: { nombre: string; titulo: string; ayuda?: string; error?: string; children: ReactNode }) {
  const id = `campo-${nombre}`
  return (
    <fieldset id={id} tabIndex={-1} aria-describedby={[ayuda && `${id}-ayuda`, error && `${id}-error`].filter(Boolean).join(' ') || undefined} className="grid gap-2">
      <legend className="mb-1.5 text-lg font-semibold">{titulo}</legend>
      {ayuda && <p id={`${id}-ayuda`} className="text-gris">{ayuda}</p>}
      {children}
      <Error id={`${id}-error`} texto={error} />
    </fieldset>
  )
}
const Error = ({ id, texto }: { id: string; texto?: string }) => (texto ? <p id={id} className="border-l-4 border-rojo pl-2 font-semibold text-rojo">{texto}</p> : null)

/** Al fallar un envío recibe el foco y enlaza a cada campo por corregir. */
export function PorCorregir({ errores, intento }: { errores: FieldErrors; intento: number }) {
  const ref = useRef<HTMLDivElement>(null), atendido = useRef(0)
  // Los errores pueden llegar un instante después del intento: se espera a que el resumen exista.
  useEffect(() => {
    if (intento === atendido.current || !ref.current) return
    atendido.current = intento
    ref.current.focus()
  })
  const lista = Object.entries(errores).map(([k, e]) => [k, (e as { message?: string }).message ?? 'Revisa este dato'] as const)
  if (!lista.length) return null
  return (
    <div ref={ref} tabIndex={-1} role="alert" className="border-4 border-rojo bg-white p-5">
      <h2 className="text-xl font-bold">{lista.length === 1 ? 'Falta corregir un dato' : `Faltan por corregir ${lista.length} datos`}</h2>
      <ul className="mt-2 grid gap-1">{lista.map(([k, m]) => <li key={k}>{k === 'root' ? m : <a className="enlace" href={`#campo-${k}`} onClick={(e) => { e.preventDefault(); document.getElementById(`campo-${k}`)?.focus() }}>{m}</a>}</li>)}</ul>
    </div>
  )
}
