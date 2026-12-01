import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { useApp } from '../context/AppContext'
import Encabezado from '../components/Encabezado'
import Portada from '../components/Portada'
import MapaLugares from '../components/Mapa'
import { IconoBuscar, IconoCalendario, IconoUbicacion } from '../components/Iconos'
import useCoordenadas from '../hooks/useCoordenadas'
import useUbicacion from '../hooks/useUbicacion'
import { agruparLugares } from '../utils/lugares'

const sinAcentos = (t) => t.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()
const textoEventos = (n) => (n === 0 ? 'Sin eventos activos' : n === 1 ? '1 evento activo' : `${n} eventos activos`)

const TEXTO_UBICACION = {
  inactiva: 'Usar mi ubicación',
  buscando: 'Buscando tu ubicación…',
  lista: 'Tu ubicación',
  denegada: 'Ubicación bloqueada',
  error: 'No pudimos ubicarte',
}

// Recintos con eventos en TrustTix: un mapa con un círculo por lugar y la
// cantidad de eventos activos, y la lista de lugares sincronizada con él.
export default function Lugares() {
  const { cartelera: eventos, cargando } = useApp()
  const [busqueda, setBusqueda] = useState('')
  const [elegido, setElegido] = useState(null)
  const { ubicacion, estado, localizar } = useUbicacion()

  const lugares = useMemo(() => agruparLugares(eventos), [eventos])
  // Un evento por lugar basta para ubicarlo en el mapa.
  const representantes = useMemo(() => lugares.map((l) => l.eventos[0]), [lugares])
  const coordenadasDe = useCoordenadas(representantes)

  const enMapa = useMemo(
    () =>
      lugares
        .map((l) => {
          const punto = coordenadasDe(l.eventos[0])
          return punto && {
            id: l.clave,
            nombre: l.nombre,
            ciudad: l.ciudad,
            lat: punto.lat,
            lng: punto.lng,
            eventos: l.eventos.filter((ev) => !ev.cancelado).length,
            enlace: `/lugares/${l.clave}`,
          }
        })
        .filter(Boolean),
    [lugares, coordenadasDe],
  )

  const q = sinAcentos(busqueda.trim())
  const visibles = lugares.filter((l) => !q || sinAcentos(`${l.nombre} ${l.ciudad ?? ''}`).includes(q))

  const verEnMapa = (clave) => {
    setElegido(null)
    // Se vuelve a poner para que el mapa vuele aunque sea el mismo lugar.
    requestAnimationFrame(() => setElegido(clave))
    if (!matchMedia('(min-width: 900px)').matches) document.querySelector('.lugares__mapa')?.scrollIntoView({ behavior: 'smooth', block: 'center' })
  }

  return (
    <>
      <div className="seccion__cabeza">
        <Encabezado titulo="Lugares" />
        <button type="button" className="ubicacion ubicacion__boton" onClick={localizar} disabled={estado === 'buscando'}>
          <IconoUbicacion width={16} height={16} />
          {estado === 'lista' && ubicacion?.ciudad ? ubicacion.ciudad : TEXTO_UBICACION[estado]}
        </button>
      </div>

      {cargando && !lugares.length ? (
        <p className="vacio">Cargando lugares…</p>
      ) : (
        <div className="lugares">
          <section className="lugares__mapa" aria-label="Mapa de lugares">
            {enMapa.length > 0 ? (
              <MapaLugares
                lugares={enMapa}
                seleccionado={elegido}
                ubicacion={ubicacion}
                alElegir={(clave) => {
                  setElegido(clave)
                  document.querySelector(`[data-lugar="${clave}"]`)?.scrollIntoView({ behavior: 'smooth', block: 'nearest' })
                }}
              />
            ) : (
              <div className="mapa-vivo" aria-busy="true" />
            )}
            <p className="mapa-leyenda">
              <span>
                <i aria-hidden="true" />
                El número es la cantidad de eventos activos
              </span>
            </p>
          </section>

          <section className="lugares__lista" aria-label="Lista de lugares">
            <label className="buscador">
              <span className="sr-only">Buscar lugares</span>
              <input type="search" placeholder="Buscar por nombre o ciudad" value={busqueda} onChange={(e) => setBusqueda(e.target.value)} />
              <IconoBuscar width={18} height={18} />
            </label>

            {visibles.length === 0 && <p className="vacio">No encontramos lugares con esa búsqueda.</p>}

            {visibles.map((l) => {
              const activos = l.eventos.filter((ev) => !ev.cancelado).length
              const ubicable = enMapa.some((m) => m.id === l.clave)
              return (
                <article key={l.clave} className="tarjeta-evento" data-lugar={l.clave} aria-current={elegido === l.clave}>
                  <Link to={`/lugares/${l.clave}`} className="tarjeta-evento__enlace" aria-label={`Ver ${l.nombre}`}>
                    <Portada evento={l.eventos.find((ev) => ev.imagen) ?? l.eventos[0]} pestana />
                  </Link>
                  <div className="tarjeta-evento__cuerpo">
                    <h2 className="tarjeta-evento__titulo">
                      <Link to={`/lugares/${l.clave}`}>{l.nombre}</Link>
                    </h2>
                    <div className="tarjeta-evento__meta">
                      {l.ciudad && (
                        <span className="meta">
                          <IconoUbicacion width={14} height={14} />
                          <span className="meta__texto">{l.ciudad}</span>
                        </span>
                      )}
                      <span className="meta meta--fecha">
                        <IconoCalendario width={14} height={14} />
                        <span className="meta__texto">{textoEventos(activos)}</span>
                      </span>
                    </div>
                    <div className="tarjeta-evento__pie">
                      <button type="button" className="boton boton--contorno boton--chico" onClick={() => verEnMapa(l.clave)} disabled={!ubicable}>
                        <IconoUbicacion width={16} height={16} /> En el mapa
                      </button>
                      <Link to={`/lugares/${l.clave}`} className="boton boton--claro boton--tarjeta">
                        Ver lugar
                      </Link>
                    </div>
                  </div>
                </article>
              )
            })}
          </section>
        </div>
      )}
    </>
  )
}
