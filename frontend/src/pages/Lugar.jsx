import { useMemo } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useApp } from '../context/AppContext'
import Encabezado from '../components/Encabezado'
import TarjetaEvento from '../components/TarjetaEvento'
import MapaLugares from '../components/Mapa'
import useCoordenadas from '../hooks/useCoordenadas'
import { claveLugar } from '../utils/lugares'
import { comoLlegar } from '../utils/mapas'

// Un recinto: dónde está y qué eventos tiene.
export default function Lugar() {
  const { clave } = useParams()
  const { cartelera: eventos, cargando } = useApp()
  const delLugar = useMemo(() => eventos.filter((ev) => claveLugar(ev) === clave), [eventos, clave])
  const primero = useMemo(() => delLugar.slice(0, 1), [delLugar])
  const coordenadasDe = useCoordenadas(primero)

  const lugar = delLugar[0]
  const punto = lugar ? coordenadasDe(lugar) : null
  const enMapa = useMemo(
    () =>
      punto && lugar
        ? [{ id: clave, nombre: lugar.recinto, ciudad: lugar.ciudad, lat: punto.lat, lng: punto.lng, eventos: delLugar.filter((ev) => !ev.cancelado).length }]
        : [],
    [punto, lugar, clave, delLugar],
  )

  if (!delLugar.length) {
    return (
      <>
        <Encabezado titulo="Lugar" atras />
        <p className="vacio">
          {cargando ? 'Cargando el lugar…' : <>No hay eventos en este lugar. <Link to="/lugares">Ver lugares</Link></>}
        </p>
      </>
    )
  }

  const busqueda = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${lugar.recinto}, ${lugar.direccion ?? lugar.ciudad}`)}`

  return (
    <>
      <Encabezado titulo={lugar.recinto} atras />

      <section className="lugar-detalle">
        {enMapa.length > 0 && <MapaLugares lugares={enMapa} chico />}
        <div className="lugar-detalle__texto">
          {lugar.direccion && lugar.direccion !== lugar.recinto && <p className="detalle__direccion">{lugar.direccion}</p>}
          {lugar.ciudad && <p className="detalle__direccion">{lugar.ciudad}</p>}
          <a href={punto ? comoLlegar(punto) : busqueda} target="_blank" rel="noreferrer" className="boton boton--contorno" style={{ marginTop: 8 }}>
            {punto ? 'Cómo llegar' : 'Abrir en Google Maps'}
          </a>
        </div>
      </section>

      <h2 className="subtitulo">Próximos eventos</h2>
      <div className="rejilla">
        {delLugar.map((ev) => (
          <TarjetaEvento key={ev.id} evento={ev} />
        ))}
      </div>
    </>
  )
}
