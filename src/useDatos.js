import { useEffect, useState } from 'react'
import { crearDatosEjemplo, crearDatosVacios } from './logica/datosEjemplo.js'
import { revisarDatos } from './logica/respaldo.js'

const CLAVE = 'reporte-ambiental'

function leerGuardado() {
  try {
    const datos = revisarDatos(JSON.parse(localStorage.getItem(CLAVE)))
    if (datos) return datos
  } catch { /* Si lo guardado está dañado, se vuelve al ejemplo. */ }
  return crearDatosEjemplo()
}

const nuevoId = () => crypto.randomUUID?.() ?? `${Date.now()}-${Math.random()}`

/** Datos de la aplicación. Se guardan solo en el navegador de quien la usa. */
export function useDatos() {
  const [datos, setDatos] = useState(leerGuardado)
  const [sinGuardar, setSinGuardar] = useState(false)

  useEffect(() => {
    try { localStorage.setItem(CLAVE, JSON.stringify(datos)); setSinGuardar(false) } catch { setSinGuardar(true) }
  }, [datos])

  // Si hay dos pestañas abiertas, ambas muestran lo último que se guardó.
  useEffect(() => {
    const alCambiar = (e) => { if (e.key === CLAVE && e.newValue) setDatos(leerGuardado()) }
    window.addEventListener('storage', alCambiar)
    return () => window.removeEventListener('storage', alCambiar)
  }, [])

  const cambiarLista = (lista, fn) => setDatos((d) => ({ ...d, [lista]: fn(d[lista]) }))

  return {
    datos,
    sinGuardar,
    agregar: (lista, filas) => cambiarLista(lista, (l) => [...filas.map((f) => ({ ...f, id: nuevoId() })), ...l]),
    editar: (lista, id, cambio) => cambiarLista(lista, (l) => l.map((f) => (f.id === id ? { ...f, ...cambio } : f))),
    quitar: (lista, id) => cambiarLista(lista, (l) => l.filter((f) => f.id !== id)),
    agregarZona: (zona) => cambiarLista('viviendas', (l) => [...l, { zona, meta: 0, empadronadas: 0 }]),
    cambiarZona: (zona, cambio) => cambiarLista('viviendas', (l) => l.map((v) => (v.zona === zona ? { ...v, ...cambio } : v))),
    quitarZona: (zona) => cambiarLista('viviendas', (l) => l.filter((v) => v.zona !== zona)),
    configurar: (cambio) => setDatos((d) => ({ ...d, config: { ...d.config, ...cambio } })),
    reemplazar: setDatos,
    vaciar: () => setDatos(crearDatosVacios()),
    cargarEjemplo: () => setDatos(crearDatosEjemplo()),
  }
}
