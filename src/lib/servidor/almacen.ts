import { createHash, randomBytes, randomUUID } from 'node:crypto'
import { mkdirSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { DatabaseSync } from 'node:sqlite'
import { enCurso, type Estado, type Oportunidad, type Paso, type Perfil, type Postulacion, type Respuesta, type Seguimiento } from '@/lib/tipos'

const g = globalThis as unknown as { abierta?: DatabaseSync }
function abrir() {
  const archivo = process.env.BASE ?? join(process.cwd(), 'datos/abierta.db')
  if (archivo !== ':memory:') mkdirSync(dirname(archivo), { recursive: true })
  const db = new DatabaseSync(archivo)
  db.exec(`PRAGMA busy_timeout = 5000; PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON;
    CREATE TABLE IF NOT EXISTS personas (id TEXT PRIMARY KEY, clave TEXT NOT NULL UNIQUE, perfil TEXT) STRICT;
    CREATE TABLE IF NOT EXISTS guardadas (persona TEXT NOT NULL REFERENCES personas ON DELETE CASCADE, oportunidad TEXT NOT NULL, PRIMARY KEY (persona, oportunidad)) STRICT;
    CREATE TABLE IF NOT EXISTS postulaciones (persona TEXT NOT NULL REFERENCES personas ON DELETE CASCADE, oportunidad TEXT NOT NULL, datos TEXT NOT NULL, PRIMARY KEY (persona, oportunidad)) STRICT;
    CREATE TABLE IF NOT EXISTS pasos (n INTEGER PRIMARY KEY, persona TEXT NOT NULL, oportunidad TEXT NOT NULL, estado TEXT NOT NULL, dia TEXT NOT NULL, nota TEXT NOT NULL,
      FOREIGN KEY (persona, oportunidad) REFERENCES postulaciones ON DELETE CASCADE) STRICT;`)
  return db
}
/** Se abre al primer uso: así compilar no toca la base. */
const db = () => (g.abierta ??= abrir())
const todas = <T>(sql: string, ...p: string[]) => db().prepare(sql).all(...p) as T[]
const hacer = (sql: string, ...p: (string | null)[]) => db().prepare(sql).run(...p).changes
const huella = (t: string) => createHash('sha256').update(t).digest('hex')

export function crearPersona(): { id: string; clave: string } {
  const id = randomUUID(), clave = randomBytes(24).toString('base64url')
  hacer('INSERT INTO personas (id, clave) VALUES (?, ?)', id, huella(clave))
  return { id, clave }
}
export const personaDe = (clave: string | undefined) => (clave ? todas<{ id: string }>('SELECT id FROM personas WHERE clave = ?', huella(clave))[0]?.id : undefined)
export const borrarPersona = (id: string) => void hacer('DELETE FROM personas WHERE id = ?', id)

export function leerPerfil(id: string): Perfil | null {
  const p = todas<{ perfil: string | null }>('SELECT perfil FROM personas WHERE id = ?', id)[0]?.perfil
  return p ? (JSON.parse(p) as Perfil) : null
}
export const escribirPerfil = (id: string, p: Perfil) => void hacer('UPDATE personas SET perfil = ? WHERE id = ?', JSON.stringify(p), id)

export const leerGuardadas = (id: string) => new Set(todas<{ oportunidad: string }>('SELECT oportunidad FROM guardadas WHERE persona = ?', id).map((x) => x.oportunidad))
export function alternar(id: string, oportunidad: string) {
  if (!hacer('DELETE FROM guardadas WHERE persona = ? AND oportunidad = ?', id, oportunidad)) hacer('INSERT INTO guardadas VALUES (?, ?)', id, oportunidad)
}

export function postularse(id: string, o: Oportunidad | undefined, datos: Postulacion, hoy: string): Respuesta {
  if (!o) return { ok: false, mensaje: 'Esa oportunidad ya no existe' }
  if (o.cierra < hoy) return { ok: false, mensaje: 'La convocatoria ya cerró' }
  if (!hacer('INSERT INTO postulaciones VALUES (?, ?, ?) ON CONFLICT DO NOTHING', id, o.id, JSON.stringify(datos))) return { ok: false, mensaje: 'Ya te postulaste a esta oportunidad. Revísala en Postulaciones' }
  hacer('INSERT INTO pasos (persona, oportunidad, estado, dia, nota) VALUES (?, ?, ?, ?, ?)', id, o.id, 'enviada', hoy, '')
  return { ok: true }
}
export function avanzarA(id: string, oportunidad: string, p: Paso): Respuesta {
  if (!todas('SELECT 1 FROM postulaciones WHERE persona = ? AND oportunidad = ?', id, oportunidad).length) return { ok: false, mensaje: 'Esa postulación ya no existe' }
  hacer('INSERT INTO pasos (persona, oportunidad, estado, dia, nota) VALUES (?, ?, ?, ?, ?)', id, oportunidad, p.estado, p.dia, p.nota)
  return { ok: true }
}
/** Primero las que siguen en curso; dentro de cada grupo, la de movimiento más reciente. */
export function leerPostulaciones(id: string): Seguimiento[] {
  const pasos = Map.groupBy(todas<Paso & { oportunidad: string; n: number }>('SELECT n, oportunidad, estado, dia, nota FROM pasos WHERE persona = ? ORDER BY n', id), (p) => p.oportunidad)
  return todas<{ oportunidad: string; datos: string }>('SELECT oportunidad, datos FROM postulaciones WHERE persona = ?', id).map((x) => {
    const suyos = pasos.get(x.oportunidad)!
    return { n: suyos.at(-1)!.n, oportunidadId: x.oportunidad, datos: JSON.parse(x.datos) as Postulacion, estado: suyos.at(-1)!.estado as Estado, pasos: suyos.map(({ estado, dia, nota }) => ({ estado, dia, nota })) }
  }).sort((a, b) => Number(enCurso(b.estado)) - Number(enCurso(a.estado)) || b.n - a.n).map(({ n: _n, ...x }) => x)
}
