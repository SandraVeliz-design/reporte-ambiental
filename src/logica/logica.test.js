import { describe, expect, it } from 'vitest'
import { COMPOST, RECIBIDO, aniosConDatos, conclusiones, pendientes, avance, avanceTotal, contarPorEstado, mesAnterior, porMes, rendimiento, reporteDelMes, variacion } from './calculos.js'
import { aCsv, leerFecha, leerMovimientos, movimientosACsv, separarRepetidos } from './csv.js'
import { crearDatosEjemplo, crearDatosVacios } from './datosEjemplo.js'
import { crearRespaldo, leerRespaldo, revisarDatos } from './respaldo.js'

const datos = [
  { fecha: '2026-01-05', tipo: RECIBIDO, origen: 'Mercados', kg: 100 },
  { fecha: '2026-02-05', tipo: RECIBIDO, origen: 'Mercados', kg: 150 },
  { fecha: '2026-02-06', tipo: RECIBIDO, origen: 'Viviendas', kg: 50 },
  { fecha: '2026-02-20', tipo: COMPOST, origen: '', kg: 50 },
]

describe('cálculos', () => {
  it('agrupa por mes', () => expect(porMes(datos)).toEqual([
    { mes: '2026-01', recibido: 100, compost: 0 },
    { mes: '2026-02', recibido: 200, compost: 50 },
  ]))
  it('calcula el rendimiento y evita dividir entre cero', () => {
    expect(rendimiento(datos.slice(1))).toBe(25)
    expect(rendimiento([])).toBeNull()
    expect(rendimiento([datos[3]])).toBeNull()
  })
  it('compara con el mes anterior', () => {
    const r = reporteDelMes(datos, '2026-02')
    expect(r.cambioRecibido).toBe(100)
    expect(r.cambioCompost).toBeNull()
    expect(r.origenes[0]).toEqual({ origen: 'Mercados', kg: 150 })
  })
  it('cruza el cambio de año', () => expect(mesAnterior('2027-01')).toBe('2026-12'))
  it('mide variaciones negativas', () => expect(variacion(75, 100)).toBe(-25))
  it('calcula el avance, también con meta cero', () => {
    expect(avance({ meta: 0, empadronadas: 0 })).toBe(0)
    expect(avanceTotal([{ meta: 100, empadronadas: 50 }, { meta: 300, empadronadas: 50 }]).porcentaje).toBe(25)
  })
})

describe('CSV', () => {
  it('exporta e importa los mismos datos', () => {
    const { registros, errores } = leerMovimientos(movimientosACsv(datos))
    expect(errores).toEqual([])
    expect(registros).toEqual(datos)
  })
  it('acepta coma como separador, fecha peruana y decimales', () => {
    expect(leerMovimientos('Fecha,Tipo,Origen,Kg\n5/3/2026,residuo recibido,mercados,12.5').registros)
      .toEqual([{ fecha: '2026-03-05', tipo: RECIBIDO, origen: 'Mercados', kg: 12.5 }])
    expect(leerMovimientos(`fecha;tipo;origen;kg\r\n2026-03-05;${COMPOST};;12,5\r\n`).registros[0].kg).toBe(12.5)
  })
  it('informa las filas malas y conserva las buenas', () => {
    const r = leerMovimientos(`fecha;tipo;origen;kg\n2026-02-30;${RECIBIDO};Mercados;10\n2026-02-01;${RECIBIDO};Mercados;-4\n2026-02-01;${RECIBIDO};Mercados;8`)
    expect(r.registros).toHaveLength(1)
    expect(r.errores.map((e) => e.slice(0, 6))).toEqual(['Fila 2', 'Fila 3'])
  })
  it('avisa si faltan columnas', () => expect(leerMovimientos('a;b\n1;2').errores[0]).toContain('fecha'))
  it('rechaza fechas imposibles', () => expect(leerFecha('31/02/2026')).toBeNull())
  it('neutraliza fórmulas y protege comillas', () => {
    expect(aCsv([{ x: '=1+1' }, { x: 'a;"b"' }], ['x'])).toBe('x\n\'=1+1\n"a;""b"""')
  })
})

describe('datos de ejemplo', () => {
  it('son siempre iguales y completos', () => {
    const d = crearDatosEjemplo()
    expect(d).toEqual(crearDatosEjemplo())
    expect(porMes(d.movimientos)).toHaveLength(12)
    expect(contarPorEstado(d.arboles).reduce((t, e) => t + e.cantidad, 0)).toBe(48)
  })
})

describe('conclusiones y pendientes', () => {
  const base = {
    movimientos: datos,
    arboles: [{ codigo: 'A1', estado: 'Malo' }, { codigo: 'A2', estado: 'Bueno' }],
    viviendas: [{ zona: 'Norte', meta: 100, empadronadas: 80 }, { zona: 'Sur', meta: 100, empadronadas: 30 }],
    config: { metaMensual: 250 },
  }
  it('describe el mes con los datos calculados', () => {
    const t = conclusiones(base, '2026-02').join(' ')
    expect(t).toContain('200 kg')
    expect(t).toContain('mercados, con 75 %')
    expect(t).toContain('No se alcanzó la meta mensual de 250 kg: se llegó al 80 %')
    expect(t).toContain('1 árbol en mal estado')
    expect(t).toContain('es Sur, con 30 %')
    expect(t).not.toContain('mes anterior')
  })
  it('lista lo que falta atender', () =>
    expect(pendientes(base).map((p) => p.pagina)).toEqual(['residuos', 'areas', 'viviendas']))
  it('no inventa nada sin datos', () => {
    expect(conclusiones(crearDatosVacios(), '2026-01')).toEqual([])
    expect(pendientes(crearDatosVacios())).toEqual([])
    expect(aniosConDatos([])).toEqual([])
  })
})

describe('copia de seguridad', () => {
  it('se restaura igual', () => {
    const d = crearDatosEjemplo()
    expect(leerRespaldo(crearRespaldo(d))).toEqual(d)
    expect(leerRespaldo(crearRespaldo(crearDatosVacios()))).toEqual(crearDatosVacios())
  })
  it('rechaza archivos ajenos o dañados', () => {
    expect(leerRespaldo('hola')).toBeNull()
    expect(leerRespaldo('{"datos":{}}')).toBeNull()
    const d = crearDatosEjemplo()
    expect(revisarDatos({ ...d, movimientos: [{ ...d.movimientos[0], kg: -1 }] })).toBeNull()
    expect(revisarDatos({ ...d, arboles: [d.arboles[0], d.arboles[0]] })).toBeNull()
  })
  it('acepta los datos guardados por la versión anterior, sin configuración', () => {
    const { config, ...viejo } = crearDatosEjemplo()
    expect(revisarDatos(viejo).config.metaMensual).toBe(0)
  })
})

it('no vuelve a cargar registros que ya existen', () => {
  const nuevo = { fecha: '2026-03-01', tipo: RECIBIDO, origen: 'Mercados', kg: 9 }
  expect(separarRepetidos([datos[0], nuevo], datos)).toEqual({ registros: [nuevo], repetidos: 1 })
})
