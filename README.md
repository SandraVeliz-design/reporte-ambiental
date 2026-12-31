# Reporte ambiental

Aplicación web para registrar residuos orgánicos, inventariar áreas verdes, seguir el empadronamiento de viviendas y generar un reporte mensual.

Proyecto de investigación aplicada de **Sandra Veliz**. Es un prototipo con **datos inventados**: no usa información de ninguna municipalidad ni de vecinos.

**[Probar la aplicación](https://sandraveliz-design.github.io/reporte-ambiental/)**. Se abre en el navegador, sin instalar nada. Lo que registres queda solo en tu navegador.

## Video

Demostración con voz y subtítulos, 92 segundos.

https://github.com/user-attachments/assets/fff41ba9-a53a-4348-b069-d004dafab936

Si no se reproduce, [descarga el video](docs/video-reporte-ambiental.mp4).

## Objetivo

Ayudar a una planta de compostaje o área ambiental pequeña a reemplazar cuadernos y hojas sueltas por un solo registro, y a tener listo el reporte de cada mes.

La usa **una persona en una computadora**. No comparte datos entre equipos y no reemplaza los sistemas oficiales de declaración de residuos.

## Qué hace

- Muestra indicadores y gráficos de residuo recibido y compost producido.
- Registra, edita y elimina residuos y árboles, con filtros y exportación a CSV.
- Compara cada mes con una meta y lista lo que falta atender.
- Importa residuos desde CSV y explica qué filas tienen errores. No repite registros que ya existen.
- Mide el avance del empadronamiento por zona, solo con cantidades.
- Genera un reporte mensual con conclusiones automáticas, para imprimir o guardar en PDF.

Los datos se guardan solo en el navegador. Si se borran los datos del navegador, se pierden: descarga una copia cada semana.

## Cómo usarla con datos reales

1. Pulsa **Empezar con mis datos** para quitar el ejemplo.
2. En **Ajustes**, escribe la organización, el responsable y la meta mensual.
3. En **Viviendas**, crea las zonas.
4. Registra residuos y árboles, o importa los residuos desde CSV.
5. Descarga la copia de seguridad en **Ajustes**.

Usa solo información que tengas permiso de registrar, y nunca datos personales de vecinos.

## Cómo abrirla

Requiere Node.js 20 o superior.

```powershell
npm install
npm run dev
```

Otros comandos: `npm test` ejecuta las pruebas y `npm run build` crea la versión para publicar en `dist`.

## Cómo está organizada

| Archivo | Qué contiene |
|---|---|
| `src/logica/calculos.js` | Sumas, rendimiento y comparación entre meses |
| `src/logica/csv.js` | Lectura, validación y exportación de CSV |
| `src/logica/respaldo.js` | Copia de seguridad y revisión de los datos |
| `src/logica/datosEjemplo.js` | Datos inventados |
| `src/useDatos.js` | Estado de la aplicación y guardado en el navegador |
| `src/paginas/` | Una pantalla por archivo |
| `src/logica/logica.test.js` | Pruebas de los cálculos, el CSV y las copias |

## Conceptos

- **Rendimiento:** kilos de compost por cada 100 kg de residuo recibido.
- **Límite:** el compost tarda en madurar. El que sale en un mes viene de residuos de meses anteriores, así que el rendimiento mensual es referencial. El acumulado es más confiable.
