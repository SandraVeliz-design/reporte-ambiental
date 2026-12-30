export const RECIBIDO = 'Residuo recibido'
export const COMPOST = 'Compost producido'
export const TIPOS = [RECIBIDO, COMPOST]
export const ORIGENES = ['Mercados', 'Viviendas', 'Parques y jardines']
export const ESTADOS = ['Bueno', 'Regular', 'Malo']

const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio',
  'agosto', 'setiembre', 'octubre', 'noviembre', 'diciembre']

const redondear = (n) => Math.round(n * 100) / 100

export const mesDe = (fecha) => fecha.slice(0, 7)

export function nombreMes(mes) {
  const [anio, m] = mes.split('-')
  return `${MESES[Number(m) - 1]} de ${anio}`
}

export const mesCorto = (mes) => MESES[Number(mes.slice(5)) - 1].slice(0, 3)

export const mesAnterior = (mes) => {
  const [anio, m] = mes.split('-').map(Number)
  return m === 1 ? `${anio - 1}-12` : `${anio}-${String(m - 1).padStart(2, '0')}`
}

export const sumarKg = (movimientos, tipo) =>
  redondear(movimientos.filter((r) => r.tipo === tipo).reduce((t, r) => t + r.kg, 0))

/** Compost obtenido por cada 100 kg de residuo. null si no hay residuo recibido. */
export function rendimiento(movimientos) {
  const recibido = sumarKg(movimientos, RECIBIDO)
  return recibido === 0 ? null : redondear((sumarKg(movimientos, COMPOST) / recibido) * 100)
}

export const mesesConDatos = (movimientos) =>
  [...new Set(movimientos.map((r) => mesDe(r.fecha)))].sort()

export const porMes = (movimientos) =>
  mesesConDatos(movimientos).map((mes) => {
    const delMes = movimientos.filter((r) => mesDe(r.fecha) === mes)
    return { mes, recibido: sumarKg(delMes, RECIBIDO), compost: sumarKg(delMes, COMPOST) }
  })

export const porOrigen = (movimientos) =>
  ORIGENES.map((origen) => ({
    origen,
    kg: sumarKg(movimientos.filter((r) => r.origen === origen), RECIBIDO),
  })).sort((a, b) => b.kg - a.kg)

/** Cambio porcentual. null si no hay valor anterior con el que comparar. */
export const variacion = (actual, anterior) =>
  !anterior ? null : redondear(((actual - anterior) / anterior) * 100)

export const contarPorEstado = (arboles) =>
  ESTADOS.map((estado) => ({ estado, cantidad: arboles.filter((a) => a.estado === estado).length }))

export const contarPorEspecie = (arboles) => {
  const cuenta = {}
  arboles.forEach((a) => { cuenta[a.especie] = (cuenta[a.especie] || 0) + 1 })
  return Object.entries(cuenta)
    .map(([especie, cantidad]) => ({ especie, cantidad }))
    .sort((a, b) => b.cantidad - a.cantidad || a.especie.localeCompare(b.especie))
}

export const avance = ({ meta, empadronadas }) =>
  meta > 0 ? Math.round((empadronadas / meta) * 100) : 0

export function avanceTotal(viviendas) {
  const meta = viviendas.reduce((t, v) => t + v.meta, 0)
  const empadronadas = viviendas.reduce((t, v) => t + v.empadronadas, 0)
  return { meta, empadronadas, porcentaje: avance({ meta, empadronadas }) }
}

export function reporteDelMes(movimientos, mes) {
  const delMes = movimientos.filter((r) => mesDe(r.fecha) === mes)
  const previo = movimientos.filter((r) => mesDe(r.fecha) === mesAnterior(mes))
  const recibido = sumarKg(delMes, RECIBIDO)
  const compost = sumarKg(delMes, COMPOST)
  return {
    recibido,
    compost,
    rendimiento: rendimiento(delMes),
    origenes: porOrigen(delMes),
    cambioRecibido: variacion(recibido, sumarKg(previo, RECIBIDO)),
    cambioCompost: variacion(compost, sumarKg(previo, COMPOST)),
  }
}

export const aniosConDatos = (movimientos) =>
  [...new Set(movimientos.map((r) => r.fecha.slice(0, 4)))].sort().reverse()

const texto = (n) => new Intl.NumberFormat('es-PE', { maximumFractionDigits: 1 }).format(n)

/** Frases del reporte. Solo afirman lo que se puede calcular con los datos. */
export function conclusiones({ movimientos, arboles, viviendas, config }, mes) {
  const r = reporteDelMes(movimientos, mes)
  const frases = []
  if (r.recibido > 0) {
    const mayor = r.origenes[0]
    frases.push(`Se recibieron ${texto(r.recibido)} kg de residuo orgánico. El principal origen fue ${mayor.origen.toLowerCase()}, con ${texto((mayor.kg / r.recibido) * 100)} % del total.`)
  }
  if (config.metaMensual > 0) {
    const parte = (r.recibido / config.metaMensual) * 100
    frases.push(parte >= 100
      ? `Se alcanzó la meta mensual de ${texto(config.metaMensual)} kg (${texto(parte)} %).`
      : `No se alcanzó la meta mensual de ${texto(config.metaMensual)} kg: se llegó al ${texto(parte)} %.`)
  }
  if (r.cambioCompost !== null) {
    frases.push(r.cambioCompost === 0
      ? 'La producción de compost fue igual a la del mes anterior.'
      : `La producción de compost ${r.cambioCompost > 0 ? 'subió' : 'bajó'} ${texto(Math.abs(r.cambioCompost))} % frente al mes anterior.`)
  }
  const malos = arboles.filter((a) => a.estado === 'Malo').length
  if (malos) frases.push(`Hay ${malos} ${malos === 1 ? 'árbol' : 'árboles'} en mal estado que requieren revisión.`)
  const conMeta = viviendas.filter((v) => v.meta > 0)
  if (conMeta.length > 1) {
    const menor = [...conMeta].sort((a, b) => avance(a) - avance(b))[0]
    frases.push(`La zona con menor avance de empadronamiento es ${menor.zona}, con ${avance(menor)} %.`)
  }
  return frases
}

/** Pendientes que conviene mirar primero. */
export function pendientes({ movimientos, arboles, viviendas, config }) {
  const lista = []
  const ultimo = mesesConDatos(movimientos).at(-1)
  if (ultimo && config.metaMensual > 0) {
    const falta = redondear(config.metaMensual - reporteDelMes(movimientos, ultimo).recibido)
    if (falta > 0) lista.push({ pagina: 'residuos', titulo: `Faltaron ${texto(falta)} kg para la meta`, detalle: `Residuo recibido en ${nombreMes(ultimo)}` })
  }
  const malos = arboles.filter((a) => a.estado === 'Malo')
  if (malos.length) {
    const codigos = malos.slice(0, 3).map((a) => a.codigo).join(', ')
    lista.push({ pagina: 'areas', titulo: `${malos.length} ${malos.length === 1 ? 'árbol' : 'árboles'} en mal estado`, detalle: malos.length > 3 ? `${codigos} y ${malos.length - 3} más` : codigos })
  }
  viviendas.filter((v) => v.meta > 0 && avance(v) < 50).forEach((v) =>
    lista.push({ pagina: 'viviendas', titulo: `${v.zona} va al ${avance(v)} %`, detalle: `Faltan ${texto(v.meta - v.empadronadas)} viviendas` }))
  return lista
}
