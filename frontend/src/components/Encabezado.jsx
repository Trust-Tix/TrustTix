import { useNavigate } from 'react-router-dom'
import { IconoAtras } from './Iconos'

// Título de cada pantalla, con flecha de regreso en las de detalle. La marca,
// la red y la billetera viven en la barra superior (Navegacion).
// `portada`: la pantalla empieza con un banner y el título solo se anuncia a
// lectores de pantalla. `billetera` se conserva por compatibilidad y ya no se usa.
// eslint-disable-next-line no-unused-vars
export default function Encabezado({ titulo, atras = false, billetera, portada = false }) {
  const navigate = useNavigate()
  if (portada) return <h1 className="sr-only">{titulo}</h1>
  return (
    <header className="encabezado">
      {atras && (
        <button type="button" className="encabezado__atras" onClick={() => navigate(-1)} aria-label="Regresar">
          <IconoAtras width={22} height={22} />
        </button>
      )}
      <h1 className="encabezado__titulo">{titulo}</h1>
    </header>
  )
}
