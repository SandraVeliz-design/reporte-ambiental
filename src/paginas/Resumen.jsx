import { useState } from 'react'
import { Button, Empty, Select, Table } from 'antd'
import { CheckCircleOutlined, RightOutlined } from '@ant-design/icons'
import { COMPOST, RECIBIDO, aniosConDatos, avanceTotal, contarPorEspecie, nombreMes, pendientes, porMes, porOrigen, rendimiento, reporteDelMes, sumarKg } from '../logica/calculos.js'
import { Barras, COLOR_RESIDUO, Encabezado, GraficoMensual, Indicador } from '../componentes.jsx'
import { cambio, kg, n, pct } from '../formato.js'

export default function Resumen({ datos }) {
  const anios = aniosConDatos(datos.movimientos)
  const [elegido, setElegido] = useState()
  const anio = anios.includes(elegido) ? elegido : anios[0]
  const movimientos = datos.movimientos.filter((r) => r.fecha.startsWith(anio))
  const meses = porMes(movimientos)
  const ultimo = meses.at(-1)?.mes
  const r = ultimo && reporteDelMes(datos.movimientos, ultimo)
  const total = avanceTotal(datos.viviendas)
  const porAtender = pendientes(datos)
  const detalle = (valor) => (valor === null ? undefined : `${nombreMes(ultimo).split(' ')[0]}: ${cambio(valor)}`)

  return (
    <>
      <Encabezado titulo="Resumen" texto="Cómo va la planta, el arbolado y el empadronamiento.">
        {anios.length > 1 && <Select aria-label="Año" value={anio} onChange={setElegido} options={anios.map((value) => ({ value, label: value }))} />}
        <Button type="primary" href="#reporte">Ver reporte mensual</Button>
      </Encabezado>

      <dl className="indicadores">
        <Indicador titulo={anio ? `Residuo recibido en ${anio}` : 'Residuo recibido'} valor={n(sumarKg(movimientos, RECIBIDO))} unidad="kg" detalle={r && detalle(r.cambioRecibido)} />
        <Indicador titulo={anio ? `Compost producido en ${anio}` : 'Compost producido'} valor={n(sumarKg(movimientos, COMPOST))} unidad="kg" detalle={r && detalle(r.cambioCompost)} />
        {r && datos.config.metaMensual > 0 && <Indicador titulo={`Meta de ${nombreMes(ultimo).split(' ')[0]}`} valor={pct((r.recibido / datos.config.metaMensual) * 100)} detalle={`${n(r.recibido)} de ${kg(datos.config.metaMensual)}`} />}
        <Indicador titulo="Rendimiento" valor={pct(rendimiento(movimientos))} detalle="Compost por cada 100 kg recibidos" />
        <Indicador titulo="Viviendas empadronadas" valor={pct(total.porcentaje)} detalle={`${n(total.empadronadas)} de ${n(total.meta)}`} />
      </dl>

      <div className="columnas">
        <section className="panel">
          <h2>Residuo y compost por mes</h2>
          {meses.length ? (
            <>
              <GraficoMensual filas={meses} meta={datos.config.metaMensual} />
              <details>
                <summary>Ver los valores en una tabla</summary>
                <Table size="small" rowKey="mes" pagination={false} dataSource={meses} columns={[
                  { title: 'Mes', dataIndex: 'mes', render: nombreMes },
                  { title: 'Recibido', dataIndex: 'recibido', align: 'right', render: kg },
                  { title: 'Compost', dataIndex: 'compost', align: 'right', render: kg },
                ]} />
              </details>
            </>
          ) : <Empty description="Aún no hay residuos registrados."><Button href="#residuos">Registrar residuos</Button></Empty>}
        </section>

        <section className="panel">
          <h2>Por atender</h2>
          {porAtender.length ? (
            <ul className="pendientes">
              {porAtender.map((p) => (
                <li key={p.titulo}><a href={`#${p.pagina}`}><span><b>{p.titulo}</b><small>{p.detalle}</small></span><RightOutlined aria-hidden /></a></li>
              ))}
            </ul>
          ) : <p className="al-dia"><CheckCircleOutlined /> Sin pendientes con los datos registrados.</p>}
        </section>
      </div>

      <div className="mitades">
        <section className="panel">
          <h2>De dónde viene el residuo</h2>
          <Barras formato={kg} color={COLOR_RESIDUO} filas={porOrigen(movimientos).map((o) => ({ nombre: o.origen, valor: o.kg }))} />
        </section>
        <section className="panel">
          <h2>Especies más registradas</h2>
          {datos.arboles.length
            ? <Barras filas={contarPorEspecie(datos.arboles).slice(0, 5).map((e) => ({ nombre: e.especie, valor: e.cantidad }))} />
            : <Empty description="Aún no hay árboles registrados."><Button href="#areas">Registrar árboles</Button></Empty>}
        </section>
      </div>
    </>
  )
}
