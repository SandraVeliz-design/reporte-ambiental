import { Bar, BarChart, CartesianGrid, Legend, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { Button, Popconfirm } from 'antd'
import { DeleteOutlined, EditOutlined } from '@ant-design/icons'
import { mesCorto, nombreMes } from './logica/calculos.js'
import { kg, n } from './formato.js'

export const COLOR_RESIDUO = '#b5651d'
export const COLOR_COMPOST = '#1f9d6b'

export const Hoja = () => (
  <span className="anticon" aria-hidden="true">
    <svg viewBox="0 0 24 24" width="1em" height="1em" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
      <path d="M5 19C4 10 9 4 20 4c0 11-6 16-13 14" /><path d="M4 21c2-5 5-8 10-11" />
    </svg>
  </span>
)

export const Encabezado = ({ titulo, texto, children }) => (
  <header className="encabezado no-imprimir">
    <div><h1>{titulo}</h1>{texto && <p>{texto}</p>}</div>
    {children && <div className="acciones">{children}</div>}
  </header>
)

export const Indicador = ({ titulo, valor, unidad, detalle }) => (
  <div className="indicador">
    <dt>{titulo}</dt>
    <dd><strong>{valor}</strong>{unidad && <span className="unidad">{unidad}</span>}</dd>
    {detalle && <dd className="detalle">{detalle}</dd>}
  </div>
)

export const Acciones = ({ nombre, editar, quitar }) => (
  <span className="acciones-fila">
    <Button type="text" size="small" icon={<EditOutlined />} aria-label={`Editar ${nombre}`} title="Editar" onClick={editar} />
    <Popconfirm title="¿Eliminar este registro?" okText="Eliminar" cancelText="Cancelar" okButtonProps={{ danger: true }} onConfirm={quitar}>
      <Button type="text" size="small" icon={<DeleteOutlined />} aria-label={`Eliminar ${nombre}`} title="Eliminar" />
    </Popconfirm>
  </span>
)

export function GraficoMensual({ filas, meta }) {
  const eje = { fill: '#59665e', fontSize: 13 }
  return (
    <div role="img" aria-label="Kilos de residuo recibido y compost producido por mes. Los valores están en la tabla.">
      <ResponsiveContainer width="100%" height={300}>
        <BarChart data={filas} barGap={2} margin={{ top: 8, right: 4, left: 0, bottom: 0 }}>
          <CartesianGrid vertical={false} stroke="#e6ebe7" />
          <XAxis dataKey="mes" tickFormatter={mesCorto} tickLine={false} axisLine={{ stroke: '#c5cec8' }} tick={eje} />
          <YAxis tickFormatter={n} tickLine={false} axisLine={false} width={52} tick={eje} />
          <Tooltip cursor={{ fill: 'rgba(23,96,63,.06)' }} labelFormatter={nombreMes} formatter={(v, nombre) => [kg(v), nombre]} itemStyle={{ color: '#18241d' }} contentStyle={{ borderRadius: 8, borderColor: '#d3dad5' }} />
          <Legend verticalAlign="top" align="left" wrapperStyle={{ paddingBottom: 14 }} iconType="circle" iconSize={10} formatter={(t) => <span className="leyenda">{t}</span>} />
          <Bar dataKey="recibido" name="Residuo recibido" fill={COLOR_RESIDUO} maxBarSize={18} radius={[4, 4, 0, 0]} isAnimationActive={false} />
          <Bar dataKey="compost" name="Compost" fill={COLOR_COMPOST} maxBarSize={18} radius={[4, 4, 0, 0]} isAnimationActive={false} />
          {meta > 0 && <ReferenceLine y={meta} stroke="#59665e" strokeWidth={1.5} strokeDasharray="6 4" ifOverflow="extendDomain" />}
        </BarChart>
      </ResponsiveContainer>
      {meta > 0 && <p className="nota-grafico"><span className="trazo" />Meta de residuo recibido: {kg(meta)} al mes</p>}
    </div>
  )
}

/** Barras horizontales de una sola serie, con el valor escrito al lado. */
export function Barras({ filas, formato = n, color = COLOR_COMPOST, maximo = Math.max(...filas.map((f) => f.valor), 1) }) {
  return (
    <ul className="barras">
      {filas.map((f) => (
        <li key={f.nombre}>
          <span>{f.nombre}</span>
          <b>{formato(f.valor)}</b>
          <span className="pista"><span className="barra" style={{ width: `${(f.valor / maximo) * 100}%`, background: color }} /></span>
        </li>
      ))}
    </ul>
  )
}
