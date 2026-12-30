import { useEffect, useState } from 'react'
import { Alert, App as AntApp, Button } from 'antd'
import { AppstoreOutlined, FileTextOutlined, HomeOutlined, InboxOutlined, SettingOutlined } from '@ant-design/icons'
import { useDatos } from './useDatos.js'
import { Hoja } from './componentes.jsx'
import Resumen from './paginas/Resumen.jsx'
import Residuos from './paginas/Residuos.jsx'
import AreasVerdes from './paginas/AreasVerdes.jsx'
import Viviendas from './paginas/Viviendas.jsx'
import Reporte from './paginas/Reporte.jsx'
import Ajustes from './paginas/Ajustes.jsx'
import Proyecto from './paginas/Proyecto.jsx'

const PAGINAS = {
  resumen: { nombre: 'Resumen', icono: <AppstoreOutlined />, Pagina: Resumen },
  residuos: { nombre: 'Residuos', icono: <InboxOutlined />, Pagina: Residuos },
  areas: { nombre: 'Árboles', icono: <Hoja />, Pagina: AreasVerdes },
  viviendas: { nombre: 'Viviendas', icono: <HomeOutlined />, Pagina: Viviendas },
  reporte: { nombre: 'Reporte', icono: <FileTextOutlined />, Pagina: Reporte },
  ajustes: { nombre: 'Ajustes', icono: <SettingOutlined />, Pagina: Ajustes },
  proyecto: { nombre: 'Sobre el proyecto', Pagina: Proyecto },
}

const paginaDeLaUrl = () => {
  const clave = window.location.hash.slice(1)
  return Object.hasOwn(PAGINAS, clave) ? clave : 'resumen'
}

export default function App() {
  const estado = useDatos()
  const { modal } = AntApp.useApp()
  const [pagina, setPagina] = useState(paginaDeLaUrl)
  const { Pagina } = PAGINAS[pagina]

  useEffect(() => {
    const alNavegar = () => { setPagina(paginaDeLaUrl()); window.scrollTo(0, 0) }
    window.addEventListener('hashchange', alNavegar)
    return () => window.removeEventListener('hashchange', alNavegar)
  }, [])

  const empezar = () => modal.confirm({
    title: '¿Empezar con tus datos?',
    content: 'Se quitarán los datos de ejemplo de este navegador.',
    okText: 'Empezar',
    cancelText: 'Cancelar',
    onOk: () => { estado.vaciar(); window.location.hash = 'ajustes' },
  })

  return (
    <div className="marco">
      <aside className="lateral no-imprimir">
        <a className="marca" href="#resumen"><Hoja /><span>Reporte ambiental</span></a>
        <nav aria-label="Secciones">
          {Object.entries(PAGINAS).filter(([, p]) => p.icono).map(([clave, p]) => (
            <a key={clave} href={`#${clave}`} aria-current={clave === pagina ? 'page' : undefined}>{p.icono}<span>{p.nombre}</span></a>
          ))}
        </nav>
        <a className="lateral-pie" href="#proyecto" aria-current={pagina === 'proyecto' ? 'page' : undefined}><b>Sobre el proyecto</b>Sandra Veliz</a>
      </aside>
      <main>
        {estado.datos.esEjemplo && (
          <div className="franja no-imprimir">
            <span>Estás viendo datos de ejemplo.</span>
            <Button size="small" onClick={empezar}>Empezar con mis datos</Button>
          </div>
        )}
        {estado.sinGuardar && (
          <Alert className="no-imprimir" type="warning" showIcon message="Este navegador no permite guardar. Descarga una copia en Ajustes antes de cerrar." />
        )}
        <Pagina {...estado} />
      </main>
    </div>
  )
}
