import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { IconoAtras } from './Iconos'
import { fechaCorta, precio } from '../utils/formato'
import { urlPortal } from '../portal'

// Banner del inicio y espacio publicitario: los eventos con imagen que todavía
// tienen lugares, del más próximo al más lejano. Un evento con `patrocinado`
// lleva la etiqueta visible "Patrocinado". La última lámina invita a los
// organizadores a anunciar su evento.
export default function Destacados({ eventos }) {
  const pista = useRef(null)
  const [actual, setActual] = useState(0)
  const lista = eventos
    .filter((ev) => ev.imagen && ev.vendidos < ev.capacidad && !ev.cancelado)
    .sort((a, b) => Number(Boolean(b.patrocinado)) - Number(Boolean(a.patrocinado)) || a.fecha.localeCompare(b.fecha))
    .slice(0, 5)
  const total = lista.length + 1

  // Los puntos siguen a la lámina visible.
  const hayLaminas = lista.length > 0
  useEffect(() => {
    const el = pista.current
    if (!el) return undefined
    const marcar = () => setActual(Math.round(el.scrollLeft / el.clientWidth))
    el.addEventListener('scroll', marcar, { passive: true })
    return () => el.removeEventListener('scroll', marcar)
  }, [hayLaminas])

  // Sin eventos con imagen queda solo la lámina de anuncio: el espacio no desaparece.
  const variasLaminas = total > 1

  const mover = (dir) => {
    const el = pista.current
    if (!el) return
    const alFinal = el.scrollLeft + el.clientWidth >= el.scrollWidth - 4
    if (dir > 0 && alFinal) el.scrollTo({ left: 0, behavior: 'smooth' })
    else el.scrollBy({ left: dir * el.clientWidth, behavior: 'smooth' })
  }

  return (
    <>
      <section className="destacados" aria-label="Destacados">
        <div ref={pista} className="destacados__pista">
          {lista.map((ev) => (
            <Link key={ev.id} to={`/eventos/${ev.id}`} className="destacado">
              <img src={ev.imagen} alt="" className="destacado__imagen" />
              {ev.patrocinado && <span className="etiqueta-categoria destacado__patrocinio">Patrocinado</span>}
              <div className="destacado__texto">
                <span className="etiqueta-categoria">{ev.categoria}</span>
                <h2>{ev.titulo}</h2>
                <p>
                  {fechaCorta(ev)} en {ev.recinto}
                </p>
                <span className="destacado__accion">
                  {ev.precio === 0n ? 'Entrada gratis' : `Desde ${precio(ev.precio)}`}
                  <span className="boton boton--claro boton--chico">Ver boletos</span>
                </span>
              </div>
            </Link>
          ))}

          <a href={urlPortal('organizer', '/organizador/crear')} className="destacado">
            <span className="destacado__fondo--anuncio" aria-hidden="true" />
            <div className="destacado__texto">
              <span className="etiqueta-categoria">Para organizadores</span>
              <h2>Tu evento aquí.</h2>
              <p>Destaca tu evento frente a quienes compran boletos en TrustTix.</p>
              <span className="destacado__accion">
                <span className="boton boton--claro boton--chico">Anunciar mi evento</span>
              </span>
            </div>
          </a>
        </div>
        {variasLaminas && (
          <div className="destacados__flechas">
            <button type="button" onClick={() => mover(-1)} aria-label="Anterior">
              <IconoAtras width={20} height={20} />
            </button>
            <button type="button" onClick={() => mover(1)} aria-label="Siguiente">
              <IconoAtras width={20} height={20} style={{ transform: 'scaleX(-1)' }} />
            </button>
          </div>
        )}
      </section>
      {variasLaminas && (
        <div className="puntos" aria-hidden="true">
          {Array.from({ length: total }, (_, i) => (
            <span key={i} aria-current={i === actual} />
          ))}
        </div>
      )}
    </>
  )
}
