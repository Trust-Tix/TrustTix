import { lazy, Suspense } from 'react'

// MapLibre pesa: se descarga solo en las pantallas que muestran un mapa.
const MapaLugares = lazy(() => import('./MapaLugares'))

export default function Mapa(props) {
  return (
    <Suspense fallback={<div className={`mapa-vivo ${props.chico ? 'mapa-vivo--chico' : ''}`} aria-busy="true" />}>
      <MapaLugares {...props} />
    </Suspense>
  )
}
