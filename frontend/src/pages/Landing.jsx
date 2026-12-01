import { useEffect, useState } from 'react'
import { QRCodeSVG } from 'qrcode.react'
import { useApp } from '../context/AppContext'
import Logo from '../components/Logo'
import Portada from '../components/Portada'
import { IconoCheck, IconoExterno, IconoUbicacion } from '../components/Iconos'
import { urlPortal } from '../portal'
import { totalBoletos } from '../stellar/contrato'
import { enlaceContrato } from '../stellar/config'
import { totalBilleteras } from '../supabase'
import { numero } from '../utils/formato'

const REPOSITORIO = 'https://github.com/Trust-Tix/TrustTix'

// Página de trusttix.xyz: el negocio en pocas líneas. Las apps viven en sus subdominios.
export default function Landing() {
  const { cartelera: eventos } = useApp()
  const cinta = eventos.filter((ev) => ev.imagen)
  const muestra = cinta[0] ?? eventos[0]
  const [cifras, setCifras] = useState({ billeteras: null, boletos: null })

  // Tracción en vivo: billeteras de la base de datos y boletos leídos del contrato.
  useEffect(() => {
    let vigente = true
    Promise.all([totalBilleteras().catch(() => null), totalBoletos().catch(() => null)]).then(
      ([billeteras, boletos]) => vigente && setCifras({ billeteras, boletos }),
    )
    return () => {
      vigente = false
    }
  }, [])

  const datos = [
    { valor: cifras.boletos, texto: 'Boletos emitidos' },
    { valor: cifras.billeteras, texto: 'Billeteras creadas' },
    { valor: eventos.length || null, texto: 'Eventos publicados' },
  ].filter((d) => d.valor != null)

  const eventosApp = urlPortal('app', '/inicio')
  const organizar = urlPortal('organizer', '/organizador')

  return (
    <>
      <header className="barra lp-barra">
        <div className="barra__fila">
          <a href="#inicio" className="marca">
            <Logo size={26} />
            <span>TrustTix</span>
          </a>
          <nav className="lp-nav" aria-label="Secciones">
            <a href="#como-funciona">Cómo funciona</a>
            <a href="#organizadores">Organizadores</a>
            <a href={eventosApp}>Eventos</a>
          </nav>
          <div className="barra__cuenta">
            <a href={organizar} className="boton boton--claro boton--chico">Vender boletos</a>
          </div>
        </div>
      </header>

      <main>
        <section id="inicio" className="lp-seccion lp-hero">
          <div>
            <h1 className="lp-titulo">Tu lugar<br />es tuyo.</h1>
            <p className="lp-bajada">
              La boletera donde cada boleto es único. No se clona, no se sobrevende y siempre se sabe de quién es.
            </p>
            <div className="lp-acciones">
              <a href={eventosApp} className="boton boton--claro">Ver eventos</a>
              <a href={organizar} className="boton boton--contorno">Vender con TrustTix</a>
            </div>
          </div>

          {/* Celular de muestra con un boleto real de la cartelera. */}
          {muestra && (
            <div className="telefono" role="img" aria-label="Un boleto de TrustTix en el celular">
              <div className="telefono__pantalla" aria-hidden="true">
                <div className="telefono__barra">
                  <Logo size={20} /> Tu boleto
                </div>
                <div className="boleto">
                  <div className="boleto__arriba">
                    <Portada evento={muestra} />
                    <p className="boleto__titulo">{muestra.titulo}</p>
                    <p className="meta">
                      <IconoUbicacion width={14} height={14} />
                      <span className="meta__texto">{muestra.recinto}</span>
                    </p>
                  </div>
                  <div className="boleto__corte" />
                  <div className="boleto__abajo">
                    <div className="boleto__qr">
                      <QRCodeSVG value="TRUSTTIX:TTX-000001" size={140} level="M" marginSize={0} />
                    </div>
                    <p className="boleto__folio mono">TTX-000001</p>
                    <span className="estado estado--valido">Válido</span>
                  </div>
                </div>
              </div>
            </div>
          )}
        </section>

        {/* La cinta se duplica para que el desplazamiento no tenga corte. */}
        {cinta.length > 0 && (
          <div className="cinta" aria-hidden="true">
            <div className="cinta__pista">
              {[...cinta, ...cinta].map((ev, i) => (
                <img key={i} src={ev.imagen} alt="" className="cinta__cartel" loading="lazy" />
              ))}
            </div>
          </div>
        )}

        <section className="lp-seccion lp-frase">
          <p>
            Cada boleto tiene un dueño. <span>Uno solo.</span>
          </p>
        </section>

        {datos.length > 0 && (
          <section className="lp-seccion" aria-label="TrustTix en vivo">
            <p className="lp-rotulo">En vivo en Stellar</p>
            <dl className="lp-cifras">
              {datos.map((d) => (
                <div key={d.texto}>
                  <dt>{d.texto}</dt>
                  <dd>{numero(d.valor)}</dd>
                </div>
              ))}
            </dl>
            <a href={enlaceContrato()} target="_blank" rel="noreferrer" className="lp-enlace">
              Verificar en la red <IconoExterno width={16} height={16} />
            </a>
          </section>
        )}

        <section id="como-funciona" className="lp-seccion" style={{ paddingTop: 96 }}>
          <h2 className="lp-titulo-seccion">Cómo funciona</h2>
          <div className="lp-pasos">
            <article className="lp-paso">
              <h3>Compras</h3>
              <p>Pagas y el boleto se emite en la misma transacción. Si algo falla, no se cobra nada.</p>
            </article>
            <article className="lp-paso">
              <h3>Es tuyo</h3>
              <p>Queda registrado a tu nombre en Stellar. Lo puedes transferir o revender con precio tope.</p>
            </article>
            <article className="lp-paso">
              <h3>Entras una vez</h3>
              <p>En la puerta se escanea tu QR y el boleto queda usado. Una copia ya no sirve.</p>
            </article>
          </div>
        </section>

        <section id="organizadores" className="lp-seccion lp-lados" style={{ paddingTop: 96 }}>
          <div className="lp-lado">
            <p className="lp-rotulo">Si organizas</p>
            <h2>Vende sin sorpresas en la puerta.</h2>
            <ul>
              <li><IconoCheck width={18} height={18} />Cobras en el momento de cada venta.</li>
              <li><IconoCheck width={18} height={18} />Nadie vende más lugares de los que tienes.</li>
              <li><IconoCheck width={18} height={18} />Tu staff escanea en fila desde su celular.</li>
            </ul>
            <a href={urlPortal('organizer', '/organizador/crear')} className="boton boton--claro">Crear mi evento</a>
          </div>
          <div className="lp-lado">
            <p className="lp-rotulo">Si asistes</p>
            <h2>Compra tranquilo, incluso en reventa.</h2>
            <ul>
              <li><IconoCheck width={18} height={18} />Tu boleto queda a tu nombre.</li>
              <li><IconoCheck width={18} height={18} />Si no vas, lo transfieres o lo revendes con precio tope.</li>
              <li><IconoCheck width={18} height={18} />Antes de pagar, verificas quién es el dueño.</li>
            </ul>
            <a href={eventosApp} className="boton boton--contorno">Ver eventos</a>
          </div>
        </section>

        <section className="lp-seccion lp-cierre">
          <h2>Hecho en México.<br />Construido en Stellar.</h2>
          <p>Nacimos en Builders 101 y crecimos en Ship It. Hoy ya vendemos boletos con XLM real en Stellar Mainnet.</p>
          <div className="lp-acciones" style={{ justifyContent: 'center' }}>
            <a href={eventosApp} className="boton boton--claro">Ver eventos</a>
          </div>
        </section>
      </main>

      <footer className="lp-pie">
        <div className="lp-seccion">
          <a href="#inicio" className="marca">
            <Logo size={24} />
            <span>TrustTix</span>
          </a>
          <nav aria-label="Apps">
            <a href={eventosApp}>Eventos</a>
            <a href={organizar}>Organizadores</a>
            <a href={urlPortal('staff', '/acceso')}>Staff</a>
            <a href={REPOSITORIO} target="_blank" rel="noreferrer">GitHub</a>
          </nav>
        </div>
      </footer>
    </>
  )
}
