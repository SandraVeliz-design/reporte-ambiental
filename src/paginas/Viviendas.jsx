import { App as AntApp, Button, Form, Input, InputNumber, Popconfirm, Progress, Table } from 'antd'
import { DeleteOutlined, PlusOutlined } from '@ant-design/icons'
import { avance, avanceTotal } from '../logica/calculos.js'
import { COLOR_COMPOST, Encabezado, Indicador } from '../componentes.jsx'
import { n, pct } from '../formato.js'

export default function Viviendas({ datos, agregarZona, cambiarZona, quitarZona }) {
  const { message } = AntApp.useApp()
  const [form] = Form.useForm()
  const total = avanceTotal(datos.viviendas)
  const conArboles = (zona) => datos.arboles.some((a) => a.zona === zona)

  const crear = ({ zona }) => { agregarZona(zona.trim()); form.resetFields() }
  const borrar = (zona) => (conArboles(zona)
    ? message.error(`${zona} tiene árboles registrados. Cámbialos de zona antes de eliminarla.`)
    : quitarZona(zona))
  const zonaLibre = (_, valor) =>
    datos.viviendas.some((v) => v.zona.toLowerCase() === valor?.trim().toLowerCase())
      ? Promise.reject(new Error('Esa zona ya existe')) : Promise.resolve()

  const editar = (campo, etiqueta) => (valor, v) => (
    <InputNumber aria-label={`${etiqueta} de ${v.zona}`} min={0} max={campo === 'empadronadas' ? v.meta : 100000} precision={0} value={valor}
      onChange={(nuevo) => {
        const numero = nuevo ?? 0
        // Si baja la meta, las empadronadas no pueden superarla.
        cambiarZona(v.zona, campo === 'meta' ? { meta: numero, empadronadas: Math.min(v.empadronadas, numero) } : { empadronadas: numero })
      }} />
  )

  return (
    <>
      <Encabezado titulo="Empadronamiento de viviendas" texto="Avance por zona. Solo cantidades: no registres nombres, DNI ni direcciones." />
      <dl className="indicadores">
        <Indicador titulo="Avance total" valor={pct(total.porcentaje)} />
        <Indicador titulo="Viviendas empadronadas" valor={n(total.empadronadas)} detalle={`Meta: ${n(total.meta)}`} />
        <Indicador titulo="Viviendas pendientes" valor={n(total.meta - total.empadronadas)} />
      </dl>
      <section className="panel sin-relleno">
        <Form form={form} className="filtros" onFinish={crear}>
          <Form.Item name="zona" rules={[{ required: true, whitespace: true, message: 'Escribe el nombre de la zona' }, { validator: zonaLibre }]}><Input maxLength={40} placeholder="Nombre de la nueva zona" aria-label="Nombre de la nueva zona" /></Form.Item>
          <Button htmlType="submit" icon={<PlusOutlined />}>Agregar zona</Button>
        </Form>
        <Table rowKey="zona" size="middle" pagination={false} dataSource={datos.viviendas} scroll={{ x: 640 }} locale={{ emptyText: 'Agrega la primera zona para empezar' }} columns={[
          { title: 'Zona', dataIndex: 'zona', render: (z) => <b>{z}</b> },
          { title: 'Meta', dataIndex: 'meta', render: editar('meta', 'Meta') },
          { title: 'Empadronadas', dataIndex: 'empadronadas', render: editar('empadronadas', 'Empadronadas') },
          { title: 'Avance', key: 'avance', width: '34%', render: (_, v) => <Progress percent={avance(v)} status="normal" strokeColor={COLOR_COMPOST} format={(p) => `${p} %`} /> },
          { title: '', key: 'x', width: 56, render: (_, v) => (
            <Popconfirm title={`¿Eliminar ${v.zona}?`} okText="Eliminar" cancelText="Cancelar" okButtonProps={{ danger: true }} onConfirm={() => borrar(v.zona)}>
              <Button type="text" size="small" icon={<DeleteOutlined />} aria-label={`Eliminar ${v.zona}`} title="Eliminar" />
            </Popconfirm>
          ) },
        ]} />
      </section>
    </>
  )
}
