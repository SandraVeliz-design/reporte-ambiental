import { COMPOST, ORIGENES, RECIBIDO } from './calculos.js'
import { CONFIG_INICIAL } from './respaldo.js'

// Datos inventados. No describen a ninguna municipalidad ni a personas reales.
// La semilla fija hace que siempre salgan los mismos números.
function crearAzar(semilla) {
  let s = semilla
  return () => { s = (s * 16807) % 2147483647; return s / 2147483647 }
}

const ESPECIES = ['Molle', 'Tara', 'Huaranguay', 'Ficus', 'Ponciana', 'Jacarandá']
const ZONAS = ['Zona A', 'Zona B', 'Zona C', 'Zona D']

export function crearDatosEjemplo() {
  const azar = crearAzar(2026)
  const entre = (min, max) => Math.round(min + azar() * (max - min))
  const base = { Mercados: [420, 640], Viviendas: [180, 330], 'Parques y jardines': [240, 420] }
  const movimientos = []
  const agregar = (fecha, tipo, origen, kg) =>
    movimientos.push({ id: `m${movimientos.length + 1}`, fecha, tipo, origen, kg })

  for (let mes = 1; mes <= 12; mes++) {
    const fecha = (dia) => `2026-${String(mes).padStart(2, '0')}-${String(dia).padStart(2, '0')}`
    const crecimiento = 1 + mes * 0.025
    ;[5, 12, 19, 26].forEach((dia) => ORIGENES.forEach((origen) =>
      agregar(fecha(dia), RECIBIDO, origen, Math.round(entre(...base[origen]) * crecimiento))))
    // El compost tarda en madurar: los primeros meses rinden menos.
    ;[14, 28].forEach((dia) =>
      agregar(fecha(dia), COMPOST, '', Math.round(entre(480, 640) * Math.min(1, 0.4 + mes * 0.12) * crecimiento)))
  }

  const arboles = Array.from({ length: 48 }, (_, i) => {
    const suerte = azar()
    return {
      id: `a${i + 1}`,
      codigo: `ARB-${String(i + 1).padStart(3, '0')}`,
      especie: ESPECIES[Math.floor(azar() * ESPECIES.length)],
      zona: ZONAS[Math.floor(azar() * ZONAS.length)],
      estado: suerte < 0.62 ? 'Bueno' : suerte < 0.88 ? 'Regular' : 'Malo',
      altura: entre(15, 90) / 10,
    }
  })

  const viviendas = [
    { zona: 'Zona A', meta: 320, empadronadas: 288 },
    { zona: 'Zona B', meta: 280, empadronadas: 196 },
    { zona: 'Zona C', meta: 350, empadronadas: 161 },
    { zona: 'Zona D', meta: 250, empadronadas: 215 },
  ]
  const config = { organizacion: 'Planta de compostaje de ejemplo', responsable: '', metaMensual: 5500 }
  return { esEjemplo: true, movimientos, arboles, viviendas, config }
}

export const crearDatosVacios = () => ({
  esEjemplo: false,
  movimientos: [],
  arboles: [],
  viviendas: [],
  config: { ...CONFIG_INICIAL },
})
