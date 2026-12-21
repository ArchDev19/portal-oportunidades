# Abierta: portal de empleos, becas, cursos y formación

Reúne oportunidades en un solo lugar y responde las dos preguntas que importan: qué piden y cuándo cierran. Con un perfil,
muestra qué requisitos cumples, cuáles te faltan y por qué te recomienda cada una.

**Next.js 16, React 19, TypeScript, Tailwind CSS 4, React Hook Form, Zod, SQLite**

**Demostración en línea:** https://archdev19.github.io/portafolio-web/demos/portal-oportunidades/ — la misma aplicación, publicada como página estática: el servidor corre dentro del navegador y los datos se guardan solo ahí. Se construye con `npm run build:demo` (el arnés está en `demo/` y las piezas del servidor para el navegador en `src/demo/`).

## Probarlo

```bash
npm install
npm run build && npm start     # http://127.0.0.1:4105
```

Las 30 convocatorias y sus organizaciones son inventadas. Sus fechas se mueven con el día para que siempre haya algo abierto.

## Pruebas

```bash
npm test
```

12 pruebas: filtros, conteos, búsqueda, recomendaciones, validación y privacidad entre personas.

## Cómo está resuelto

**Filtros en la dirección.** Se pueden compartir, guardar y deshacer con «Atrás». Cada opción muestra cuántas oportunidades
quedarían al marcarla, contando los demás filtros.

**Funciona antes que el JavaScript.** Buscar, filtrar y guardar son formularios normales que el servidor atiende. Con
JavaScript, además, filtra mientras escribes.

**Recomendaciones que se explican.** No hay un porcentaje misterioso: «Pide React y CSS, que ya sabes», «Se parece a otras
que guardaste». Lo que ya enviaste o guardaste no se repite.

**Formularios accesibles.** Cada campo tiene su etiqueta, su ayuda y su error asociados. Si algo falla, el foco va a un
resumen con enlaces a cada dato por corregir. El mismo esquema valida en el navegador y en el servidor.

**Borradores.** Lo que escribes en una postulación se conserva en tu navegador hasta que la guardas.

**Privacidad.** Mirar no crea ninguna cookie. El espacio personal nace al guardar algo, y se puede borrar entero desde el perfil.

## Límites

- Las postulaciones se guardan en tu seguimiento, pero no se envían a ninguna organización.
- Las convocatorias están en el código. No hay un panel para publicarlas.
- No hay cuentas: quien borra sus cookies pierde su perfil y sus postulaciones.
