import { useState } from 'react'
import { Button, Empty, Input, Select } from 'antd'
import { PrinterOutlined } from '@ant-design/icons'
import { avance, avanceTotal, conclusiones, contarPorEstado, mesCorto, mesesConDatos, nombreMes, porMes, reporteDelMes } from '../logica/calculos.js'
import { COLOR_COMPOST, COLOR_RESIDUO, Encabezado, Hoja } from '../componentes.jsx'
import { cambio, kg, n, pct } from '../formato.js'

/** Gráfico simple para papel: siempre cabe en la hoja y escribe cada valor. */
function UltimosMeses({ filas }) {
  const maximo = Math.max(...filas.map((f) => Math.max(f.recibido, f.compost)), 1)
  const columna = (valor, color) => (
    <span className="columna"><small>{n(Math.round(valor))}</small><i style={{ height: `${(valor / maximo) * 82}px`, background: color }} /></span>
  )
  return (
    <figure className="historico">
      <figcaption>
        <span className="con-punto"><i style={{ background: COLOR_RESIDUO }} />Residuo recibido (kg)</span>
        <span className="con-punto"><i style={{ background: COLOR_COMPOST }} />Compost (kg)</span>
      </figcaption>
      <div>{filas.map((f) => <span key={f.mes} className="mes"><span>{columna(f.recibido, COLOR_RESIDUO)}{columna(f.compost, COLOR_COMPOST)}</span>{mesCorto(f.mes)}</span>)}</div>
    </figure>
  )
}

export default function Reporte({ datos }) {
  const { movimientos, arboles, viviendas, config } = datos
  const meses = mesesConDatos(movimientos).reverse()
  const [elegido, setElegido] = useState()
  const [notas, setNotas] = useState('')
  if (!meses.length) {
    return (
      <>
        <Encabezado titulo="Reporte mensual" />
        <section className="panel"><Empty description="Registra residuos para generar el primer reporte."><Button href="#residuos">Registrar residuos</Button></Empty></section>
      </>
    )
  }

  const mes = meses.includes(elegido) ? elegido : meses[0]
  const r = reporteDelMes(movimientos, mes)
  const total = avanceTotal(viviendas)

  return (
    <>
      <Encabezado titulo="Reporte mensual" texto="Listo para imprimir o enviar en PDF.">
        <Select aria-label="Mes del reporte" value={mes} onChange={setElegido} options={meses.map((m) => ({ value: m, label: nombreMes(m) }))} />
        <Button type="primary" icon={<PrinterOutlined />} onClick={() => window.print()}>Imprimir o guardar PDF</Button>
      </Encabezado>
      <label className="observaciones no-imprimir">Observaciones para este reporte
        <Input.TextArea value={notas} maxLength={600} autoSize={{ minRows: 2, maxRows: 5 }} onChange={(e) => setNotas(e.target.value)} />
      </label>

      <article className="hoja">
        <header>
          <div><p>{config.organizacion || 'Organización sin nombre'}</p><h2>Reporte ambiental, {nombreMes(mes)}</h2></div>
          <Hoja />
        </header>
        {datos.esEjemplo && <p className="aviso">Datos de ejemplo. No corresponden a una operación real.</p>}

        <h3>Conclusiones</h3>
        <ul className="conclusiones">{conclusiones(datos, mes).map((c) => <li key={c}>{c}</li>)}</ul>

        <h3>Residuos y compost</h3>
        <table>
          <thead><tr><th>Indicador</th><th className="num">Valor</th><th>Referencia</th></tr></thead>
          <tbody>
            <tr><td>Residuo recibido</td><td className="num">{kg(r.recibido)}</td><td>{cambio(r.cambioRecibido)}</td></tr>
            <tr><td>Compost producido</td><td className="num">{kg(r.compost)}</td><td>{cambio(r.cambioCompost)}</td></tr>
            <tr><td>Rendimiento del mes</td><td className="num">{pct(r.rendimiento)}</td><td>Compost por cada 100 kg recibidos</td></tr>
          </tbody>
        </table>
        <UltimosMeses filas={porMes(movimientos).filter((f) => f.mes <= mes).slice(-6)} />

        <div className="hoja-columnas">
          <section>
            <h3>Origen del residuo</h3>
            <table><tbody>{r.origenes.map((o) => <tr key={o.origen}><td>{o.origen}</td><td className="num">{kg(o.kg)}</td><td className="num">{r.recibido ? pct((o.kg / r.recibido) * 100) : 'Sin dato'}</td></tr>)}</tbody></table>
          </section>
          <section>
            <h3>Estado del arbolado</h3>
            <table><tbody>{contarPorEstado(arboles).map((e) => <tr key={e.estado}><td>{e.estado}</td><td className="num">{n(e.cantidad)}</td></tr>)}</tbody></table>
          </section>
        </div>

        {viviendas.length > 0 && (
          <>
            <h3>Empadronamiento de viviendas</h3>
            <table>
              <thead><tr><th>Zona</th><th className="num">Empadronadas</th><th className="num">Meta</th><th className="num">Avance</th></tr></thead>
              <tbody>
                {viviendas.map((v) => <tr key={v.zona}><td>{v.zona}</td><td className="num">{n(v.empadronadas)}</td><td className="num">{n(v.meta)}</td><td className="num">{avance(v)} %</td></tr>)}
                <tr className="total"><td>Total</td><td className="num">{n(total.empadronadas)}</td><td className="num">{n(total.meta)}</td><td className="num">{total.porcentaje} %</td></tr>
              </tbody>
            </table>
          </>
        )}

        {notas.trim() && <><h3>Observaciones</h3><p className="notas">{notas}</p></>}
        <footer>
          <p>El arbolado y el empadronamiento muestran la situación a la fecha de emisión. El compost tarda en madurar, por lo que el rendimiento de un solo mes es referencial.</p>
          <p className="firma">{config.responsable || 'Responsable'}<br />Emitido el {new Date().toLocaleDateString('es-PE')}</p>
        </footer>
      </article>
    </>
  )
}
