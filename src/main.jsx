import React from 'react'
import { createRoot } from 'react-dom/client'
import { App as AntApp, ConfigProvider } from 'antd'
import es from 'antd/locale/es_ES'
import dayjs from 'dayjs'
import 'dayjs/locale/es'
import App from './App.jsx'
import '@fontsource-variable/figtree'
import './estilos.css'

dayjs.locale('es')

const tema = {
  token: {
    colorPrimary: '#17603f',
    colorText: '#18241d',
    colorTextSecondary: '#59665e',
    colorBorder: '#d3dad5',
    colorBorderSecondary: '#e6ebe7',
    borderRadius: 8,
    controlHeight: 38,
    fontSize: 15,
    fontFamily: "'Figtree Variable', 'Segoe UI', sans-serif",
  },
  components: {
    Table: { headerBg: '#fff', headerColor: '#59665e', headerSplitColor: 'transparent', rowHoverBg: '#f6f9f7' },
  },
}

createRoot(document.getElementById('root')).render(
  <ConfigProvider locale={es} theme={tema}>
    <AntApp><App /></AntApp>
  </ConfigProvider>,
)
