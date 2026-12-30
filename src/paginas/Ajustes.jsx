import { App as AntApp, Button, Input, InputNumber, Upload } from 'antd'
import { DownloadOutlined, UploadOutlined } from '@ant-design/icons'
import { descargar } from '../logica/csv.js'
import { crearRespaldo, leerRespaldo } from '../logica/respaldo.js'
import { Encabezado } from '../componentes.jsx'

export default function Ajustes({ datos, configurar, reemplazar, vaciar, cargarEjemplo }) {
  const { message, modal } = AntApp.useApp()
  const { config } = datos
  const hoy = new Date().toLocaleDateString('sv-SE')

  const confirmar = (title, content, okText, onOk) => modal.confirm({ title, content, okText, cancelText: 'Cancelar', onOk })
  const restaurar = async (archivo) => {
    const copia = leerRespaldo(await archivo.text())
    if (!copia) return message.error('Ese archivo no es una copia válida de esta aplicación.')
    confirmar('¿Restaurar esta copia?', `Tiene ${copia.movimientos.length} registros de residuos y ${copia.arboles.length} árboles. Reemplazará los datos actuales.`, 'Restaurar copia', () => { reemplazar(copia); message.success('Copia restaurada') })
  }

  return (
    <>
      <Encabezado titulo="Ajustes" texto="Datos del reporte y copias de seguridad." />
      <div className="mitades">
        <section className="panel campos">
          <h2>Tu organización</h2>
          <label>Nombre<Input value={config.organizacion} maxLength={80} placeholder="Aparece en el reporte" onChange={(e) => configurar({ organizacion: e.target.value })} /></label>
          <label>Responsable del reporte<Input value={config.responsable} maxLength={80} placeholder="Nombre y cargo" onChange={(e) => configurar({ responsable: e.target.value })} /></label>
          <label>Meta mensual de residuo recibido<InputNumber value={config.metaMensual} min={0} max={10000000} precision={0} suffix="kg" onChange={(v) => configurar({ metaMensual: v ?? 0 })} /><small>Escribe 0 si no tienes una meta.</small></label>
        </section>
        <section className="panel">
          <h2>Copia de seguridad</h2>
          <p>Los datos están solo en este navegador. Descarga una copia cada semana y guárdala en otro lugar.</p>
          <div className="acciones">
            <Button type="primary" icon={<DownloadOutlined />} onClick={() => descargar(`reporte-ambiental-${hoy}.json`, crearRespaldo(datos), 'application/json')}>Descargar copia</Button>
            <Upload accept=".json" showUploadList={false} beforeUpload={(a) => { restaurar(a); return false }}><Button icon={<UploadOutlined />}>Restaurar copia</Button></Upload>
          </div>
          <h2 className="separado">Reiniciar</h2>
          <div className="acciones">
            <Button onClick={() => confirmar('¿Cargar los datos de ejemplo?', 'Reemplazarán los datos actuales. Descarga una copia si quieres conservarlos.', 'Cargar ejemplo', cargarEjemplo)}>Cargar ejemplo</Button>
            <Button danger onClick={() => confirmar('¿Borrar todos los datos?', 'No se puede deshacer. Descarga una copia si quieres conservarlos.', 'Borrar datos', vaciar)}>Borrar datos</Button>
          </div>
        </section>
      </div>
      <p><a href="#proyecto">Sobre el proyecto: objetivo, caso de uso y límites</a></p>
    </>
  )
}
