import { z } from 'zod'

export const TIPOS = { empleo: 'Empleo', beca: 'Beca', curso: 'Curso', formacion: 'Formación' } as const
export const AREAS = { tecnologia: 'Tecnología', diseno: 'Diseño y comunicación', salud: 'Salud', educacion: 'Educación', administracion: 'Administración y ventas', oficios: 'Oficios y producción', ambiente: 'Ambiente y campo' } as const
export const MODALIDADES = { presencial: 'Presencial', hibrida: 'Híbrida', remota: 'Remota' } as const
export const NIVELES = { bachillerato: 'Bachillerato', tecnico: 'Técnico o tecnólogo', pregrado: 'Pregrado', posgrado: 'Posgrado' } as const
export const INGLES = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'] as const
export const ESTADOS = { enviada: 'Enviada', revision: 'En revisión', entrevista: 'Entrevista o prueba', aceptada: 'Me aceptaron', descartada: 'No quedé', retirada: 'La retiré' } as const

export type Tipo = keyof typeof TIPOS
export type Area = keyof typeof AREAS
export type Modalidad = keyof typeof MODALIDADES
export type Nivel = keyof typeof NIVELES
export type Estado = keyof typeof ESTADOS
export const llaves = <T extends object>(o: T) => Object.keys(o) as [keyof T & string, ...(keyof T & string)[]]
export const enCurso = (e: Estado) => e === 'enviada' || e === 'revision' || e === 'entrevista'

export interface Oportunidad {
  id: string; tipo: Tipo; titulo: string; organizacion: string; area: Area; ciudad: string; modalidad: Modalidad; publicada: string; cierra: string
  /** Pago mensual en pesos, desde y hasta. */
  pago: [number, number] | null
  /** Lo que paga quien participa. 0 es gratis; null cuando no aplica. */
  costo: number | null
  duracion: string; nivel: Nivel; experiencia: number; habilidades: string[]; ingles: (typeof INGLES)[number] | null; resumen: string; detalle: string[]
}

// Los mismos esquemas validan en el navegador y en el servidor.
const texto = (min: number, max: number, falta: string) => z.string().trim().min(min, falta).max(max, `Usa máximo ${max} letras`)
export const Perfil = z.object({
  nombre: texto(2, 80, 'Escribe tu nombre'),
  correo: z.email('Escribe un correo completo, como nombre@ejemplo.com').max(120),
  ciudad: z.string().trim().max(60),
  remoto: z.boolean(),
  nivel: z.enum(llaves(NIVELES), 'Elige tu nivel de estudios'),
  experiencia: z.number('Escribe un número de años').int('Escribe años completos').min(0, 'Escribe 0 o más').max(60, 'Revisa los años'),
  areas: z.array(z.enum(llaves(AREAS))).min(1, 'Elige al menos un área'),
  habilidades: z.array(z.string().trim().min(1).max(40)).max(30, 'Deja máximo 30 habilidades'),
  ingles: z.enum(['', ...INGLES]),
  pagoMinimo: z.number().int().min(0).max(100_000_000),
})
export type Perfil = z.infer<typeof Perfil>

export const Postulacion = z.object({
  nombre: texto(2, 80, 'Escribe tu nombre'),
  correo: z.email('Escribe un correo completo, como nombre@ejemplo.com').max(120),
  telefono: z.string().trim().regex(/^\+?[\d\s()-]{7,20}$/, 'Escribe un teléfono de al menos 7 números'),
  motivo: texto(80, 1500, 'Cuenta un poco más: al menos 80 letras'),
  enlace: z.union([z.literal(''), z.url({ protocol: /^https?$/, error: 'Escribe el enlace completo, empezando por https://' }).max(300)]),
  disponible: z.enum(['ya', 'quince', 'mes'], 'Elige desde cuándo puedes empezar'),
  acepta: z.literal(true, 'Confirma que la información es tuya y es cierta'),
})
export type Postulacion = z.infer<typeof Postulacion>

export const Paso = z.object({ estado: z.enum(llaves(ESTADOS)), dia: z.iso.date('Elige una fecha'), nota: z.string().trim().max(500, 'Usa máximo 500 letras') })
export type Paso = z.infer<typeof Paso>
export interface Seguimiento { oportunidadId: string; datos: Postulacion; estado: Estado; pasos: Paso[] }

export type Respuesta = { ok: true } | { ok: false; mensaje: string }
const pesos = new Intl.NumberFormat('es-CO')
export const dinero = (n: number) => `$${pesos.format(n)}`
export function pagoDe(o: Oportunidad): string {
  if (o.pago) return `${dinero(o.pago[0])}${o.pago[1] > o.pago[0] ? ` a ${dinero(o.pago[1])}` : ''} al mes`
  return o.costo === 0 ? (o.tipo === 'beca' ? 'Cubre todo el valor' : 'Gratis') : o.costo ? `Cuesta ${dinero(o.costo)}` : 'Pago por acordar'
}
export const lugarDe = (o: Oportunidad) => (o.modalidad === 'remota' ? 'Remota' : `${o.ciudad}, ${MODALIDADES[o.modalidad].toLowerCase()}`)
