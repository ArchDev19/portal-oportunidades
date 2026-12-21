import Link from 'next/link'

export default function NoEsta() {
  return <div className="mx-auto max-w-2xl bg-papel p-8"><h1 className="text-4xl font-extrabold">Esta página no existe</h1><p className="mt-3 mb-6 text-lg">Puede que la convocatoria se haya retirado.</p><Link href="/" className="boton">Explorar oportunidades</Link></div>
}
