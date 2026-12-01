import { useEffect, useRef, useState } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { useApp } from '../context/AppContext'
import Logo from '../components/Logo'
import { mostrarBotonGoogle } from '../auth/google'
import { PORTAL } from '../portal'

const LEMAS = {
  app: ['Tu lugar es tuyo.', 'Boletos que no se pueden duplicar, registrados a tu nombre en Stellar.'],
  organizer: ['Vende sin sorpresas.', 'Crea tu evento y cobra en el momento de cada venta.'],
  staff: ['Una entrada por boleto.', 'Escanea en la puerta; una copia ya no sirve.'],
}

export default function Login() {
  const { usuario, iniciarSesion } = useApp()
  const navigate = useNavigate()
  const location = useLocation()
  const destino = location.state?.desde ?? '/'
  const contenedor = useRef(null)
  const [error, setError] = useState('')
  const [entrando, setEntrando] = useState(false)

  useEffect(() => {
    if (usuario || !contenedor.current) return
    mostrarBotonGoogle(contenedor.current, async (perfil, token) => {
      setEntrando(true)
      await iniciarSesion(perfil, token)
      navigate(destino, { replace: true })
    }).catch((e) => setError(e.message))
  }, [usuario, iniciarSesion, navigate, destino])

  if (usuario) return <Navigate to={destino} replace />

  const [lema, bajada] = LEMAS[PORTAL]

  return (
    <main className="login">
      <div className="login__marca">
        <Logo size={48} />
        <div>
          <h1 className="login__lema">{lema}</h1>
          <p className="login__bajada">{bajada}</p>
        </div>
      </div>
      <div className="login__acciones">
        <div ref={contenedor} className="login__google" />
        {entrando && <p className="login__nota" role="status">Entrando y buscando tu billetera…</p>}
        {error && <p className="alerta alerta--error" role="alert">{error}</p>}
        <p className="login__nota">
          Tu cuenta de Google solo identifica tu sesión. Para comprar, crear eventos o registrar entradas firmas con tu billetera.
        </p>
        {PORTAL === 'app' && <Link to="/inicio" className="enlace login__seguir">Ver eventos sin cuenta</Link>}
      </div>
    </main>
  )
}
