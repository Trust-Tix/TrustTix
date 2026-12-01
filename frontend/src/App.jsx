import { useEffect } from 'react'
import { Navigate, Outlet, Route, Routes, useLocation } from 'react-router-dom'
import { useApp } from './context/AppContext'
import { PORTAL, subdominioViejo, urlPortal } from './portal'
import { ES_MAINNET } from './stellar/config'
import Navegacion from './components/Navegacion'
import Landing from './pages/Landing'
import Login from './pages/Login'
import Inicio from './pages/Inicio'
import DetalleEvento from './pages/DetalleEvento'
import Lugares from './pages/Lugares'
import Lugar from './pages/Lugar'
import MisBoletos from './pages/MisBoletos'
import DetalleBoleto from './pages/DetalleBoleto'
import Transferir from './pages/Transferir'
import Verificar from './pages/Verificar'
import Ayuda from './pages/Ayuda'
import Canjear from './pages/Canjear'
import Perfil from './pages/Perfil'
import Billetera from './pages/Billetera'
import Organizador from './pages/Organizador'
import CrearEvento from './pages/CrearEvento'
import AdminEvento from './pages/AdminEvento'
import Acceso from './pages/Acceso'
import Escaner from './pages/Escaner'

function Plantilla() {
  const { pathname } = useLocation()
  const { avisoBilletera, setAvisoBilletera } = useApp()
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])
  // En el detalle de un evento la compra fija ocupa el lugar de la navegación del celular.
  const conCompra = /^\/eventos\/[^/]+$/.test(pathname)
  return (
    <div className={`plantilla ${conCompra ? 'plantilla--compra' : ''}`}>
      <Navegacion />
      <main className="contenido">
        {avisoBilletera && (
          <p className="alerta alerta--exito aviso-flotante" role="status">
            <span>{avisoBilletera}</span>
            <button type="button" onClick={() => setAvisoBilletera('')} aria-label="Cerrar aviso">×</button>
          </p>
        )}
        <Outlet />
      </main>
    </div>
  )
}

// En Mainnet la billetera es la identidad: comprar y ver boletos no piden
// Google (`billeteraBasta`). El perfil y los portales sí.
function ConSesion({ children, billeteraBasta = false }) {
  const { usuario } = useApp()
  const location = useLocation()
  if (!usuario && !(ES_MAINNET && billeteraBasta)) return <Navigate to="/login" replace state={{ desde: location.pathname }} />
  return children
}

// Manda la misma ruta al portal que le corresponde (enlaces viejos o de otro sitio).
function IrAPortal({ portal }) {
  const { pathname } = useLocation()
  useEffect(() => {
    window.location.replace(urlPortal(portal, pathname))
  }, [portal, pathname])
  return null
}

const INICIO = { app: '/inicio', organizer: '/organizador', staff: '/acceso' }

function rutas() {
  if (PORTAL === 'organizer') {
    return (
      <>
        <Route path="/organizador" element={<ConSesion><Organizador /></ConSesion>} />
        <Route path="/organizador/crear" element={<ConSesion><CrearEvento /></ConSesion>} />
        <Route path="/organizador/:id" element={<ConSesion><AdminEvento /></ConSesion>} />
        <Route path="/billetera" element={<ConSesion><Billetera /></ConSesion>} />
        <Route path="/perfil" element={<ConSesion><Perfil /></ConSesion>} />
      </>
    )
  }
  if (PORTAL === 'staff') {
    return (
      <>
        <Route path="/acceso" element={<ConSesion><Acceso /></ConSesion>} />
        <Route path="/acceso/:eventoId" element={<ConSesion><Escaner /></ConSesion>} />
        <Route path="/billetera" element={<ConSesion><Billetera /></ConSesion>} />
        <Route path="/perfil" element={<ConSesion><Perfil /></ConSesion>} />
      </>
    )
  }
  return (
    <>
      {/* Los eventos y la verificación se ven sin cuenta; comprar y guardar boletos la piden. */}
      <Route path="/inicio" element={<Inicio />} />
      <Route path="/eventos/:id" element={<DetalleEvento />} />
      <Route path="/lugares" element={<Lugares />} />
      <Route path="/lugares/:clave" element={<Lugar />} />
      <Route path="/verificar" element={<Verificar />} />
      <Route path="/ayuda" element={<Ayuda />} />
      <Route path="/canjear" element={<Canjear />} />
      <Route path="/boletos" element={<ConSesion billeteraBasta><MisBoletos /></ConSesion>} />
      <Route path="/boletos/:id" element={<ConSesion billeteraBasta><DetalleBoleto /></ConSesion>} />
      <Route path="/boletos/:id/transferir" element={<ConSesion billeteraBasta><Transferir /></ConSesion>} />
      <Route path="/billetera" element={<ConSesion billeteraBasta><Billetera /></ConSesion>} />
      <Route path="/perfil" element={<ConSesion><Perfil /></ConSesion>} />
    </>
  )
}

export default function App() {
  if (subdominioViejo()) {
    return (
      <Routes>
        <Route path="*" element={<IrAPortal portal="organizer" />} />
      </Routes>
    )
  }

  if (PORTAL === 'landing') {
    return (
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/organizador/*" element={<IrAPortal portal="organizer" />} />
        <Route path="/acceso/*" element={<IrAPortal portal="staff" />} />
        {/* Antes la app vivía en la raíz: sus rutas siguen llevando a app. */}
        <Route path="*" element={<IrAPortal portal="app" />} />
      </Routes>
    )
  }

  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route element={<Plantilla />}>{rutas()}</Route>
      {PORTAL === 'app' && <Route path="/organizador/*" element={<IrAPortal portal="organizer" />} />}
      {PORTAL === 'app' && <Route path="/acceso/*" element={<IrAPortal portal="staff" />} />}
      <Route path="*" element={<Navigate to={INICIO[PORTAL]} replace />} />
    </Routes>
  )
}
