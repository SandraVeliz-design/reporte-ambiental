import { ESTADOS, ORIGENES, RECIBIDO, TIPOS } from './calculos.js'
import { leerFecha } from './csv.js'

export const CONFIG_INICIAL = { organizacion: '', responsable: '', metaMensual: 0 }

const esTexto = (v) => typeof v === 'string' && v.trim() !== ''
const esEntero = (v) => Number.isInteger(v) && v >= 0
const unicos = (lista) => new Set(lista).size === lista.length

const movimientoValido = (r) => esTexto(r?.id) && esTexto(r.fecha) && leerFecha(r.fecha) === r.fecha &&
  TIPOS.includes(r.tipo) && (r.tipo !== RECIBIDO || ORIGENES.includes(r.origen)) && Number.isFinite(r.kg) && r.kg > 0
const arbolValido = (a) => esTexto(a?.id) && esTexto(a.codigo) && esTexto(a.especie) && esTexto(a.zona) &&
  ESTADOS.includes(a.estado) && Number.isFinite(a.altura) && a.altura > 0
const viviendaValida = (v) => esTexto(v?.zona) && esEntero(v.meta) && esEntero(v.empadronadas) && v.empadronadas <= v.meta

/** Revisa una copia completa. Devuelve los datos limpios o null si algo no es válido. */
export function revisarDatos(d) {
  if (!d || !Array.isArray(d.movimientos) || !Array.isArray(d.arboles) || !Array.isArray(d.viviendas)) return null
  if (!d.movimientos.every(movimientoValido) || !d.arboles.every(arbolValido) || !d.viviendas.every(viviendaValida)) return null
  if (![d.movimientos.map((r) => r.id), d.arboles.map((a) => a.id), d.viviendas.map((v) => v.zona)].every(unicos)) return null
  const c = d.config ?? {}
  return {
    esEjemplo: d.esEjemplo === true,
    movimientos: d.movimientos,
    arboles: d.arboles,
    viviendas: d.viviendas,
    config: {
      organizacion: typeof c.organizacion === 'string' ? c.organizacion : '',
      responsable: typeof c.responsable === 'string' ? c.responsable : '',
      metaMensual: Number.isFinite(c.metaMensual) && c.metaMensual > 0 ? c.metaMensual : 0,
    },
  }
}

export const crearRespaldo = (datos) => JSON.stringify({ aplicacion: 'reporte-ambiental', version: 1, datos }, null, 2)

export function leerRespaldo(texto) {
  try {
    const copia = JSON.parse(texto)
    return copia?.aplicacion === 'reporte-ambiental' ? revisarDatos(copia.datos) : null
  } catch { return null }
}
