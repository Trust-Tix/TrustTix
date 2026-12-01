import { Link, NavLink, useLocation } from 'react-router-dom'
import { useApp } from '../context/AppContext'
import Logo from './Logo'
import BotonBilletera from './BotonBilletera'
import { IconoBilletera, IconoBoleto, IconoCalendario, IconoEscaner, IconoEscudo, IconoInicio, IconoMas, IconoPerfil, IconoUbicacion } from './Iconos'
import { PORTAL } from '../portal'
import { ES_MAINNET, NOMBRE_RED } from '../stellar/config'

// Enlaces de la píldora por portal. `accion` es el botón destacado que solo
// aparece en escritorio (en celular se llega desde Perfil).
const NAVEGACION = {
  app: {
    enlaces: [
      { a: '/inicio', texto: 'Inicio', Icono: IconoInicio },
      { a: '/lugares', texto: 'Lugares', Icono: IconoUbicacion },
      { a: '/boletos', texto: 'Mis boletos', Icono: IconoBoleto },
      { a: '/billetera', texto: 'Billetera', Icono: IconoBilletera },
    ],
    accion: { a: '/verificar', texto: 'Verificar', Icono: IconoEscudo },
  },
  organizer: {
    enlaces: [
      { a: '/organizador', texto: 'Mis eventos', Icono: IconoCalendario, exacto: true },
      { a: '/organizador/crear', texto: 'Crear evento', Icono: IconoMas },
      { a: '/billetera', texto: 'Billetera', Icono: IconoBilletera },
      { a: '/perfil', texto: 'Perfil', Icono: IconoPerfil },
    ],
  },
  staff: {
    enlaces: [
      { a: '/acceso', texto: 'Eventos', Icono: IconoEscaner },
      { a: '/billetera', texto: 'Billetera', Icono: IconoBilletera },
      { a: '/perfil', texto: 'Mi cuenta', Icono: IconoPerfil },
    ],
  },
}

const INICIO = { app: '/inicio', organizer: '/organizador', staff: '/acceso' }
// Nombre corto del portal junto a la marca, para que quepa en el celular.
const SUBTITULO = { organizer: 'Organizador', staff: 'Acceso' }

// Barra superior (marca, red y cuenta) y navegación en píldora: flota abajo en
// el celular y sube al centro de la barra en escritorio.
export default function Navegacion() {
  const { usuario } = useApp()
  const { pathname } = useLocation()
  const { enlaces, accion } = NAVEGACION[PORTAL]

  return (
    <>
      <header className="barra">
        <div className="barra__fila">
          <Link to={INICIO[PORTAL]} className="marca">
            <Logo size={26} />
            <span className="marca__texto">
              TrustTix{SUBTITULO[PORTAL] && <small>{SUBTITULO[PORTAL]}</small>}
            </span>
          </Link>
          {/* Aviso de la red: que nadie confunda dinero de prueba con real. */}
          <span className={`red ${ES_MAINNET ? 'red--mainnet' : ''}`} title={ES_MAINNET ? 'Pagos con XLM real' : 'Red de prueba, sin dinero real'}>
            {NOMBRE_RED}
          </span>
          <div className="barra__cuenta">
            {usuario ? (
              <>
                <BotonBilletera />
                <Link to="/perfil" className="avatar" aria-label="Perfil">
                  {usuario.foto ? <img src={usuario.foto} alt="" referrerPolicy="no-referrer" /> : usuario.nombre?.[0]}
                </Link>
              </>
            ) : ES_MAINNET ? (
              // En Mainnet la billetera es la identidad: no hace falta cuenta de Google.
              <BotonBilletera />
            ) : (
              <Link to="/login" state={{ desde: pathname }} className="boton boton--claro boton--chico">
                Iniciar sesión
              </Link>
            )}
          </div>
        </div>
      </header>

      <nav className="nav" aria-label="Principal">
        {enlaces.map(({ a, texto, Icono, exacto }) => (
          <NavLink key={a} to={a} end={exacto} className="nav__enlace" aria-label={texto}>
            <Icono width={20} height={20} />
            <span>{texto}</span>
          </NavLink>
        ))}
        {accion && (
          <NavLink to={accion.a} className="nav__enlace nav__accion">
            <accion.Icono width={18} height={18} />
            <span>{accion.texto}</span>
          </NavLink>
        )}
      </nav>
    </>
  )
}
