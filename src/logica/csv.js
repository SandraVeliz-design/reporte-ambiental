import { COMPOST, ORIGENES, RECIBIDO, TIPOS } from './calculos.js'

const COLUMNAS = ['fecha', 'tipo', 'origen', 'kg']

// Un texto que empieza con = + - @ se ejecutaría como fórmula al abrirlo en Excel.
const celda = (valor) => {
  let texto = String(valor ?? '')
  if (typeof valor === 'string' && /^[=+\-@]/.test(texto)) texto = `'${texto}`
  return /[";\n]/.test(texto) ? `"${texto.replaceAll('"', '""')}"` : texto
}

export const aCsv = (filas, columnas) =>
  [columnas.join(';'), ...filas.map((f) => columnas.map((c) => celda(f[c])).join(';'))].join('\n')

export const movimientosACsv = (movimientos) => aCsv(movimientos, COLUMNAS)

function separarLinea(linea, separador) {
  const celdas = []
  let actual = ''
  let entreComillas = false
  for (let i = 0; i < linea.length; i++) {
    const c = linea[i]
    if (c === '"') {
      if (entreComillas && linea[i + 1] === '"') { actual += '"'; i++ } else entreComillas = !entreComillas
    } else if (c === separador && !entreComillas) { celdas.push(actual); actual = '' } else actual += c
  }
  return [...celdas, actual].map((c) => c.trim())
}

/** Acepta 2026-03-15 y 15/03/2026. Devuelve null si la fecha no existe. */
export function leerFecha(texto) {
  let partes = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(texto)
  if (partes) partes = partes.slice(1)
  else {
    const dmy = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(texto)
    if (!dmy) return null
    partes = [dmy[3], dmy[2], dmy[1]]
  }
  const iso = `${partes[0]}-${partes[1].padStart(2, '0')}-${partes[2].padStart(2, '0')}`
  const fecha = new Date(`${iso}T00:00:00Z`)
  return !Number.isNaN(fecha.getTime()) && fecha.toISOString().startsWith(iso) ? iso : null
}

/** Convierte el CSV en registros. Las filas con errores se informan y no se cargan. */
export function leerMovimientos(texto) {
  const lineas = texto.replace(/^\uFEFF/, '').split(/\r?\n/)
  const separador = lineas[0].includes(';') ? ';' : ','
  const cabecera = separarLinea(lineas[0].toLowerCase(), separador)
  const faltan = COLUMNAS.filter((c) => !cabecera.includes(c))
  if (faltan.length) return { registros: [], errores: [`Faltan estas columnas: ${faltan.join(', ')}.`] }

  const registros = []
  const errores = []
  lineas.slice(1).forEach((linea, i) => {
    if (!linea.trim()) return
    const celdas = separarLinea(linea, separador)
    const dato = (c) => celdas[cabecera.indexOf(c)] ?? ''
    const fecha = leerFecha(dato('fecha'))
    const tipo = TIPOS.find((t) => t.toLowerCase() === dato('tipo').toLowerCase())
    const origen = ORIGENES.find((o) => o.toLowerCase() === dato('origen').toLowerCase())
    const kg = /^\d+([.,]\d+)?$/.test(dato('kg')) ? Number(dato('kg').replace(',', '.')) : 0
    const fallas = []
    if (!fecha) fallas.push('fecha no válida')
    if (!tipo) fallas.push(`el tipo debe ser "${RECIBIDO}" o "${COMPOST}"`)
    if (tipo === RECIBIDO && !origen) fallas.push(`el origen debe ser ${ORIGENES.join(', ')}`)
    if (!(kg > 0)) fallas.push('los kg deben ser un número mayor que cero')
    if (fallas.length) errores.push(`Fila ${i + 2}: ${fallas.join('; ')}.`)
    else registros.push({ fecha, tipo, origen: tipo === RECIBIDO ? origen : '', kg })
  })
  return { registros, errores }
}

const huella = (r) => [r.fecha, r.tipo, r.origen, r.kg].join('|')

/** Evita cargar dos veces el mismo archivo: separa lo que ya estaba registrado. */
export function separarRepetidos(nuevos, existentes) {
  const conocidos = new Set(existentes.map(huella))
  const registros = nuevos.filter((r) => !conocidos.has(huella(r)))
  return { registros, repetidos: nuevos.length - registros.length }
}

export const descargarCsv = (nombre, contenido) => descargar(nombre, '\uFEFF' + contenido, 'text/csv;charset=utf-8')

export function descargar(nombre, contenido, tipo) {
  const url = URL.createObjectURL(new Blob([contenido], { type: tipo }))
  const enlace = Object.assign(document.createElement('a'), { href: url, download: nombre })
  enlace.click()
  URL.revokeObjectURL(url)
}
