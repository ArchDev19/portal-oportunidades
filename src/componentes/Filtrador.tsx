'use client'
import { useRouter } from 'next/navigation'
import { useEffect, useRef, type FormEvent, type ReactNode } from 'react'
import { aDireccion, leerFiltros, type Filtros } from '@/lib/filtros'

/** Sin JavaScript es un formulario normal con su botón. Con JavaScript, además, filtra al tocar cada opción.
 *  Los controles están repartidos por la página y se unen con `form="filtros"`: envolverla toda dejaría unos formularios dentro de otros. */
export function Filtrador({ filtros, children }: { filtros: Filtros; children: ReactNode }) {
  const ref = useRef<HTMLFormElement>(null), router = useRouter(), espera = useRef<ReturnType<typeof setTimeout>>(undefined)
  const direccion = aDireccion(filtros)
  // Si los filtros cambian desde fuera («Atrás», «Quitar filtros»), los controles se ponen al día.
  useEffect(() => {
    const p = new URLSearchParams(direccion.slice(2))
    for (const c of ref.current?.elements ?? []) {
      if (c instanceof HTMLInputElement && c.type === 'checkbox') c.checked = p.getAll(c.name).includes(c.value)
      else if ((c instanceof HTMLSelectElement || c instanceof HTMLInputElement) && c.name && c !== document.activeElement) c.value = p.get(c.name) ?? ''
    }
  }, [direccion])
  const ir = () => {
    clearTimeout(espera.current)
    const datos: Record<string, string[]> = {}
    for (const [k, v] of new FormData(ref.current!)) (datos[k] ??= []).push(String(v))
    router.push(aDireccion(leerFiltros(datos)), { scroll: false })
  }
  const cambio = (e: FormEvent) => {
    const control = e.target as HTMLInputElement
    if (control.form !== ref.current) return
    clearTimeout(espera.current)
    espera.current = setTimeout(ir, control.type === 'search' ? 350 : 0)
  }
  return <div onChange={cambio}><form ref={ref} id="filtros" action="/" onSubmit={(e) => { e.preventDefault(); ir() }} />{children}</div>
}
