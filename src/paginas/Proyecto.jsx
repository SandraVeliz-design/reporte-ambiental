import { Button } from 'antd'
import { Encabezado } from '../componentes.jsx'

const PASOS = [
  { pagina: 'residuos', titulo: 'Registrar', texto: 'La persona encargada anota cada entrega de residuo y cada salida de compost, o las importa desde un CSV.' },
  { pagina: 'areas', titulo: 'Inventariar', texto: 'Guarda cada árbol con su código, zona y estado para saber cuáles atender primero.' },
  { pagina: 'viviendas', titulo: 'Medir', texto: 'Actualiza cuántas viviendas se empadronaron en cada zona, sin datos personales.' },
  { pagina: 'reporte', titulo: 'Reportar', texto: 'A fin de mes revisa las conclusiones y entrega el reporte impreso o en PDF.' },
]

export default function Proyecto() {
  return (
    <>
      <Encabezado titulo="Sobre el proyecto" texto="Proyecto de investigación aplicada de Sandra Veliz, bachiller en Ingeniería Ambiental.">
        <Button type="primary" href="#reporte">Ver el resultado</Button>
      </Encabezado>
      <section className="panel objetivo">
        <h2>La pregunta</h2>
        <p>¿Cómo puede un equipo ambiental pequeño pasar de registros sueltos a un reporte mensual ordenado?</p>
        <h2>De dónde nace</h2>
        <p>De unas prácticas en gestión municipal, con trabajo en una planta de residuos orgánicos, inventario de áreas verdes y empadronamiento de viviendas.</p>
      </section>
      <section className="panel">
        <h2>Caso de uso: el mes de una planta de compostaje</h2>
        <ol className="pasos">
          {PASOS.map((p) => (
            <li key={p.pagina}><a href={`#${p.pagina}`}>{p.titulo}</a><p>{p.texto}</p></li>
          ))}
        </ol>
      </section>
      <section className="panel objetivo">
        <h2>Estado actual</h2>
        <p>Es un prototipo que funciona, con datos inventados. El siguiente paso es probarlo con una planta real y medir cuánto tiempo ahorra al preparar el reporte.</p>
        <h2>Hasta dónde llega</h2>
        <p>Está pensado para una persona en una computadora. No comparte datos entre equipos, no tiene usuarios y no reemplaza los sistemas oficiales de declaración de residuos.</p>
      </section>
    </>
  )
}
