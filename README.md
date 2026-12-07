# Replato

Prototipo funcional de un banco de alimentos para Lima: conecta excedentes de negocios de comida con comedores populares, ollas comunes y albergues. La interfaz está construida con una estética editorial cálida, sin depender de un backend real.

![Vista principal](shots/01-home-top.png)

## Qué incluye

- **Marketplace público** con búsqueda, filtros por distrito, categoría y refrigeración, orden por vencimiento o cantidad, y paginación progresiva.
- **Detalle de donación** con stock real por alimento, fechas de vencimiento, punto de recojo, mapa referencial y solicitud con cantidades.
- **Panel de donante**: resumen, publicaciones, solicitudes recibidas (aceptar/rechazar) y formulario para publicar una donación con varios alimentos.
- **Panel de organización**: solicitudes enviadas, entregas con vehículo/encargado, inicio y cierre de ruta, incidencias, calificaciones, flota y equipo.
- **Panel de administración**: métricas de la red, stock disponible por detalle, donaciones por estado y distrito, organizaciones, reputación, alertas de vencimiento y exportación CSV.
- **Cómo funciona**: recorrido del proceso, requisitos y modelo relacional.
- **Persistencia local**: la base demo y la sesión viven en `localStorage`; todo se puede restaurar desde el pie de página.

## Stack

- Vite 6 + React 19 + TypeScript
- CSS propio (sin Tailwind)
- `lucide-react` para iconografía
- `playwright-core` para las comprobaciones visuales y funcionales

## Cómo ejecutarlo

```bash
npm install
npm run dev
```

Abre `http://localhost:5173`.

Para generar la build de producción:

```bash
npm run build
npm run preview
```

### Regenerar los datos demo

El archivo `src/data/seed.json` se genera de forma determinista a partir de la lógica de `Llenado_Replato.sql`:

```bash
npm run seed
```

El generador reajusta las fechas activas alrededor del día actual para que la demo se sienta vigente. No requiere conexión a Oracle.

## Cuentas demo

No hay contraseñas: en `#/ingresar` se elige un rol y luego una cuenta del llenado.

| Rol | Primera cuenta sugerida | ID de usuario |
| --- | --- | --- |
| Administración | Equipo de administración | `1` |
| Donante | Supermercados El Trébol | `6` |
| Organización | Comedor Popular Virgen del Carmen | `43` |

La cuenta de donante tiene una solicitud pendiente para probar el flujo de aceptar/rechazar. La cuenta de organización tiene solicitudes activas, una entrega programada y una flota registrada.

## Flujos que puedes probar

1. Buscar “pollo” en el marketplace y abrir una donación.
2. Entrar como organización y solicitar cantidades de una donación.
3. Entrar como donante, aceptar la solicitud pendiente y publicar una donación nueva.
4. Entrar como organización, iniciar una ruta, reportar una incidencia, completar la entrega y calificar.
5. Entrar como administración, verificar una organización, revisar “Por vencer” y exportar el stock a CSV.
6. Restaurar la demo desde el enlace del pie de página.

## Estructura

```
src/
  components/      navbar, footer, tarjetas, diálogos, toasts, imágenes seguras
  data/seed.json   base demo generada (usuarios, donaciones, flota, etc.)
  lib/
    store.tsx      estado global, localStorage y mutaciones del dominio
    selectors.ts   vistas unidas, marketplace, consultas de administración
    format.ts      fechas, números, estados e imágenes por categoría
    router.ts      router basado en hash
  pages/           Home, detalle, login, paneles y “Cómo funciona”
  styles.css       sistema de diseño editorial y reglas responsive
scripts/
  generate-seed.mjs  generador de datos demo
  screenshot.mjs     capturas de QA visual
  qa-flows.mjs       recorrido funcional con Playwright
```

## Datos y alcance

- El esquema y los datos base provienen de `Tablas_Replato.sql`, `Llenado_Replato.sql` y `Consultas_Replato.sql`.
- Esta versión **no se conecta a Oracle**: replica el modelo y el llenado en memoria/localStorage para poder demostrar los flujos sin infraestructura.
- Las mutaciones (solicitudes, entregas, incidencias, calificaciones, verificaciones y donaciones nuevas) se guardan en el navegador.
- Las imágenes son fotografías remotas de Unsplash con un fallback local si no cargan.
- La autenticación es de demostración: se elige una cuenta existente; no se valida contraseña ni se implementa bcrypt.

## QA

Con el servidor de desarrollo activo y Microsoft Edge instalado:

```bash
node scripts/screenshot.mjs   # capturas en shots/
node scripts/qa-flows.mjs     # recorrido funcional de los flujos principales
```

`qa-flows.mjs` cubre búsqueda y filtros, apertura de detalle, aviso para visitantes, login, aceptación de solicitud, alta de donación, solicitud como organización, inicio/cierre de entrega, incidencia, verificación administrativa, exportación CSV y restauración de la demo.

## Estado

- `npm run build` compila correctamente (solo advierte por el tamaño del bundle principal).
- Las capturas y el recorrido funcional se ejecutaron sin errores de consola.
