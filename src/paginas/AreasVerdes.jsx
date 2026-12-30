import { useState } from 'react'
import { App as AntApp, Button, Drawer, Empty, Form, Input, InputNumber, Select, Table, Tag } from 'antd'
import { CheckCircleOutlined, DownloadOutlined, ExclamationCircleOutlined, PlusOutlined, WarningOutlined } from '@ant-design/icons'
import { ESTADOS, contarPorEstado } from '../logica/calculos.js'
import { aCsv, descargarCsv } from '../logica/csv.js'
import { Acciones, Encabezado, Indicador } from '../componentes.jsx'
import { n } from '../formato.js'

const ESTILO = {
  Bueno: { color: 'green', icon: <CheckCircleOutlined /> },
  Regular: { color: 'gold', icon: <ExclamationCircleOutlined /> },
  Malo: { color: 'red', icon: <WarningOutlined /> },
}
const opciones = (lista) => lista.map((value) => ({ value, label: value }))

export default function AreasVerdes({ datos, agregar, editar, quitar }) {
  const { message } = AntApp.useApp()
  const [form] = Form.useForm()
  const [abierto, setAbierto] = useState(false)
  const [editando, setEditando] = useState(null)
  const [busqueda, setBusqueda] = useState('')
  const [zona, setZona] = useState()
  const [estado, setEstado] = useState()
  const zonas = datos.viviendas.map((v) => v.zona)
  const total = datos.arboles.length

  const filas = datos.arboles.filter((a) => (!zona || a.zona === zona) && (!estado || a.estado === estado) &&
    a.codigo.toLowerCase().includes(busqueda.trim().toLowerCase()))

  const abrir = (arbol) => {
    setEditando(arbol)
    form.resetFields()
    form.setFieldsValue(arbol ?? { zona: zonas[0], estado: ESTADOS[0] })
    setAbierto(true)
  }
  const guardar = (v) => {
    const fila = { ...v, codigo: v.codigo.trim().toUpperCase(), especie: v.especie.trim() }
    if (editando) editar('arboles', editando.id, fila)
    else agregar('arboles', [fila])
    message.success(editando ? 'Cambios guardados' : 'Árbol guardado')
    setAbierto(false)
  }
  const codigoLibre = (_, valor) =>
    datos.arboles.some((a) => a.id !== editando?.id && a.codigo === valor?.trim().toUpperCase())
      ? Promise.reject(new Error('Ese código ya existe')) : Promise.resolve()

  return (
    <>
      <Encabezado titulo="Inventario de árboles" texto="Dónde está cada árbol y cuáles necesitan atención.">
        <Button type="primary" icon={<PlusOutlined />} disabled={!zonas.length} onClick={() => abrir(null)}>Nuevo árbol</Button>
      </Encabezado>
      {!zonas.length && <section className="panel"><Empty description="Primero crea las zonas donde trabajas."><Button href="#viviendas">Crear zonas</Button></Empty></section>}

      <dl className="indicadores">
        <Indicador titulo="Árboles registrados" valor={n(total)} />
        {contarPorEstado(datos.arboles).map((e) => <Indicador key={e.estado} titulo={`En estado ${e.estado.toLowerCase()}`} valor={n(e.cantidad)} detalle={total ? `${n((e.cantidad / total) * 100)} % del total` : undefined} />)}
      </dl>

      <section className="panel sin-relleno">
        <div className="filtros">
          <Input.Search allowClear placeholder="Buscar por código" aria-label="Buscar por código" value={busqueda} onChange={(e) => setBusqueda(e.target.value)} />
          <Select allowClear placeholder="Todas las zonas" aria-label="Filtrar por zona" value={zona} onChange={setZona} options={opciones(zonas)} />
          <Select allowClear placeholder="Todos los estados" aria-label="Filtrar por estado" value={estado} onChange={setEstado} options={opciones(ESTADOS)} />
          <Button icon={<DownloadOutlined />} disabled={!filas.length} onClick={() => descargarCsv('arboles.csv', aCsv(filas, ['codigo', 'especie', 'zona', 'estado', 'altura']))}>Exportar CSV</Button>
        </div>
        <Table rowKey="id" size="middle" dataSource={filas} scroll={{ x: 640 }} pagination={{ pageSize: 12, showSizeChanger: false, hideOnSinglePage: true }}
          locale={{ emptyText: 'No hay árboles para mostrar' }} columns={[
            { title: 'Código', dataIndex: 'codigo', render: (c) => <b className="codigo">{c}</b> },
            { title: 'Especie', dataIndex: 'especie' },
            { title: 'Zona', dataIndex: 'zona' },
            { title: 'Estado', dataIndex: 'estado', render: (e) => <Tag {...ESTILO[e]}>{e}</Tag> },
            { title: 'Altura', dataIndex: 'altura', align: 'right', render: (a) => `${n(a)} m` },
            { title: '', key: 'x', width: 96, align: 'right', render: (_, a) => <Acciones nombre={a.codigo} editar={() => abrir(a)} quitar={() => quitar('arboles', a.id)} /> },
          ]} />
      </section>

      <Drawer title={editando ? `Editar ${editando.codigo}` : 'Nuevo árbol'} open={abierto} onClose={() => setAbierto(false)} width={400} forceRender
        footer={<div className="pie-panel"><Button onClick={() => setAbierto(false)}>Cancelar</Button><Button type="primary" onClick={form.submit}>Guardar</Button></div>}>
        <Form form={form} layout="vertical" onFinish={guardar} requiredMark={false}>
          <Form.Item name="codigo" label="Código" rules={[{ required: true, whitespace: true, message: 'Escribe el código' }, { validator: codigoLibre }]}><Input maxLength={20} placeholder="ARB-049" /></Form.Item>
          <Form.Item name="especie" label="Especie" rules={[{ required: true, whitespace: true, message: 'Escribe la especie' }]}><Input maxLength={60} /></Form.Item>
          <Form.Item name="zona" label="Zona" rules={[{ required: true, message: 'Elige la zona' }]}><Select options={opciones(zonas)} /></Form.Item>
          <Form.Item name="estado" label="Estado"><Select options={opciones(ESTADOS)} /></Form.Item>
          <Form.Item name="altura" label="Altura" rules={[{ required: true, message: 'Escribe la altura' }]}><InputNumber min={0.1} max={60} precision={1} decimalSeparator="." suffix="m" /></Form.Item>
        </Form>
      </Drawer>
    </>
  )
}
