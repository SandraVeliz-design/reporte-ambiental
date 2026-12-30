import { useState } from 'react'
import { Alert, App as AntApp, Button, DatePicker, Drawer, Form, InputNumber, Segmented, Select, Table, Upload } from 'antd'
import { DownloadOutlined, PlusOutlined, UploadOutlined } from '@ant-design/icons'
import dayjs from 'dayjs'
import { COMPOST, ORIGENES, RECIBIDO, TIPOS, mesDe, mesesConDatos, nombreMes, sumarKg } from '../logica/calculos.js'
import { descargarCsv, leerMovimientos, movimientosACsv, separarRepetidos } from '../logica/csv.js'
import { Acciones, COLOR_COMPOST, COLOR_RESIDUO, Encabezado } from '../componentes.jsx'
import { fecha, kg } from '../formato.js'

const opciones = (lista) => lista.map((value) => ({ value, label: value }))

export default function Residuos({ datos, agregar, editar, quitar }) {
  const { message } = AntApp.useApp()
  const [form] = Form.useForm()
  const tipo = Form.useWatch('tipo', form)
  const [abierto, setAbierto] = useState(false)
  const [editando, setEditando] = useState(null)
  const [mes, setMes] = useState()
  const [verTipo, setVerTipo] = useState('Todo')
  const [errores, setErrores] = useState([])

  const abrir = (registro) => {
    setEditando(registro)
    form.setFieldsValue(registro
      ? { ...registro, fecha: dayjs(registro.fecha), origen: registro.origen || ORIGENES[0] }
      : { fecha: dayjs(), tipo: RECIBIDO, origen: ORIGENES[0], kg: null })
    setAbierto(true)
  }

  const guardar = (v) => {
    const fila = { fecha: v.fecha.format('YYYY-MM-DD'), tipo: v.tipo, origen: v.tipo === RECIBIDO ? v.origen : '', kg: v.kg }
    if (editando) editar('movimientos', editando.id, fila)
    else agregar('movimientos', [fila])
    message.success(editando ? 'Cambios guardados' : 'Registro guardado')
    setAbierto(false)
  }

  const importar = async (archivo) => {
    const leido = leerMovimientos(await archivo.text())
    const { registros, repetidos } = separarRepetidos(leido.registros, datos.movimientos)
    setErrores(leido.errores)
    if (registros.length) { agregar('movimientos', registros); message.success(`Registros agregados: ${registros.length}`) }
    if (repetidos) message.info(`Registros que ya existían y no se repitieron: ${repetidos}`)
  }

  const filas = datos.movimientos
    .filter((r) => (!mes || mesDe(r.fecha) === mes) && (verTipo === 'Todo' || r.tipo === (verTipo === 'Residuo' ? RECIBIDO : COMPOST)))
    .sort((a, b) => b.fecha.localeCompare(a.fecha))

  return (
    <>
      <Encabezado titulo="Residuos y compost" texto="Lo que entra a la planta y lo que sale convertido en compost.">
        <Upload accept=".csv" showUploadList={false} beforeUpload={(a) => { importar(a); return false }}><Button icon={<UploadOutlined />}>Importar CSV</Button></Upload>
        <Button type="primary" icon={<PlusOutlined />} onClick={() => abrir(null)}>Nuevo registro</Button>
      </Encabezado>

      {errores.length > 0 && (
        <Alert type="error" showIcon closable onClose={() => setErrores([])} message={`Filas que no se cargaron: ${errores.length}`}
          description={<><ul>{errores.slice(0, 8).map((e) => <li key={e}>{e}</li>)}{errores.length > 8 && <li>Y {errores.length - 8} más.</li>}</ul><p>El archivo necesita las columnas fecha, tipo, origen y kg. Exporta uno para usarlo de modelo.</p></>} />
      )}

      <section className="panel sin-relleno">
        <div className="filtros">
          <Segmented options={['Todo', 'Residuo', 'Compost']} value={verTipo} onChange={setVerTipo} />
          <Select allowClear placeholder="Todos los meses" aria-label="Filtrar por mes" value={mes} onChange={setMes}
            options={mesesConDatos(datos.movimientos).reverse().map((m) => ({ value: m, label: nombreMes(m) }))} />
          <Button icon={<DownloadOutlined />} disabled={!filas.length} onClick={() => descargarCsv('residuos.csv', movimientosACsv(filas))}>Exportar CSV</Button>
          <p className="totales">Recibido <b>{kg(sumarKg(filas, RECIBIDO))}</b> Compost <b>{kg(sumarKg(filas, COMPOST))}</b></p>
        </div>
        <Table rowKey="id" size="middle" dataSource={filas} scroll={{ x: 600 }} pagination={{ pageSize: 12, showSizeChanger: false, hideOnSinglePage: true }}
          locale={{ emptyText: 'No hay registros para mostrar' }} columns={[
            { title: 'Fecha', dataIndex: 'fecha', width: 130, render: fecha },
            { title: 'Tipo', dataIndex: 'tipo', render: (t) => <span className="con-punto"><i style={{ background: t === RECIBIDO ? COLOR_RESIDUO : COLOR_COMPOST }} />{t}</span> },
            { title: 'Origen', dataIndex: 'origen', render: (o) => o || <span className="tenue">No aplica</span> },
            { title: 'Cantidad', dataIndex: 'kg', align: 'right', render: kg },
            { title: '', key: 'x', width: 96, align: 'right', render: (_, r) => <Acciones nombre={`registro del ${fecha(r.fecha)}`} editar={() => abrir(r)} quitar={() => quitar('movimientos', r.id)} /> },
          ]} />
      </section>

      <Drawer title={editando ? 'Editar registro' : 'Nuevo registro'} open={abierto} onClose={() => setAbierto(false)} width={400} forceRender
        footer={<div className="pie-panel"><Button onClick={() => setAbierto(false)}>Cancelar</Button><Button type="primary" onClick={form.submit}>Guardar</Button></div>}>
        <Form form={form} layout="vertical" onFinish={guardar} requiredMark={false}>
          <Form.Item name="tipo" label="Tipo"><Select options={opciones(TIPOS)} /></Form.Item>
          <Form.Item name="fecha" label="Fecha" rules={[{ required: true, message: 'Elige la fecha' }]}><DatePicker format="DD/MM/YYYY" disabledDate={(d) => d.isAfter(dayjs(), 'day')} /></Form.Item>
          <Form.Item name="origen" label="Origen" hidden={tipo === COMPOST}><Select options={opciones(ORIGENES)} /></Form.Item>
          <Form.Item name="kg" label="Cantidad" rules={[{ required: true, message: 'Escribe los kilos' }]}><InputNumber min={0.1} max={100000} precision={1} decimalSeparator="." suffix="kg" /></Form.Item>
        </Form>
      </Drawer>
    </>
  )
}
