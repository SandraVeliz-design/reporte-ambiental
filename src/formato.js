const numero = new Intl.NumberFormat('es-PE', { maximumFractionDigits: 1, useGrouping: true })
export const n = (valor) => numero.format(valor)
export const kg = (valor) => `${n(valor)} kg`
export const pct = (valor) => (valor === null ? 'Sin dato' : `${n(valor)} %`)
export const cambio = (valor) =>
  valor === null ? 'Sin mes anterior para comparar' : `${valor > 0 ? '+' : ''}${n(valor)} % frente al mes anterior`
export const fecha = (iso) => iso.split('-').reverse().join('/')
