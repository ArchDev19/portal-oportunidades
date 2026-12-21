/** Los días viajan como texto AAAA-MM-DD. «Hoy» es el de Colombia, donde están las convocatorias. */
export const hoyAqui = () => new Date().toLocaleDateString('en-CA', { timeZone: 'America/Bogota' })
export const mas = (dia: string, n: number) => new Date(Date.parse(dia) + n * 864e5).toISOString().slice(0, 10)
export const diasHasta = (dia: string, hoy: string) => Math.round((Date.parse(dia) - Date.parse(hoy)) / 864e5)
const f = (o: Intl.DateTimeFormatOptions) => { const x = new Intl.DateTimeFormat('es-CO', { timeZone: 'UTC', ...o }); return (d: string) => x.format(new Date(d)) }
export const largo = f({ weekday: 'long', day: 'numeric', month: 'long' })
export const mesCorto = (d: string) => f({ month: 'short' })(d).replace('.', '')
export function faltan(cierra: string, hoy: string): string {
  const n = diasHasta(cierra, hoy)
  return n < 0 ? 'Ya cerró' : n === 0 ? 'Cierra hoy' : n === 1 ? 'Cierra mañana' : `Cierra en ${n} días`
}
