import { useEffect, useRef } from 'react'
import maplibregl from 'maplibre-gl'
import 'maplibre-gl/dist/maplibre-gl.css'

// Mapa oscuro de OpenFreeMap (gratis, uso comercial permitido y sin llave) con
// un círculo por lugar y la cantidad de eventos activos. Al alejar, los lugares
// cercanos se juntan en un grupo que suma sus eventos; al tocarlo, se separan.
//
// lugares: [{ id, nombre, ciudad, lat, lng, eventos, enlace }]
// seleccionado: id del lugar resaltado; al cambiar, el mapa vuela hacia él.
// alElegir(id): se llama al tocar un círculo.
// ubicacion: { lat, lng } de quien usa la app, para dibujar su punto.
const ESTILO = 'https://tiles.openfreemap.org/styles/dark'
const RADIO = ['interpolate', ['linear'], ['get', 'eventos'], 0, 15, 1, 18, 5, 26, 20, 34]

const textoEventos = (n) => (n === 0 ? 'Sin eventos activos' : n === 1 ? '1 evento activo' : `${n} eventos activos`)

function limitesDe(puntos) {
  const [primero] = puntos
  return puntos.reduce(
    (b, p) => b.extend([p.lng, p.lat]),
    new maplibregl.LngLatBounds([primero.lng, primero.lat], [primero.lng, primero.lat]),
  )
}

function coleccion(lugares) {
  return {
    type: 'FeatureCollection',
    features: lugares.map((l) => ({
      type: 'Feature',
      geometry: { type: 'Point', coordinates: [l.lng, l.lat] },
      properties: { id: l.id, eventos: l.eventos },
    })),
  }
}

export default function MapaLugares({ lugares, seleccionado = null, alElegir, ubicacion = null, chico = false, zoomUnico = 15 }) {
  const contenedor = useRef(null)
  const mapa = useRef(null)
  const listo = useRef(false)
  const ficha = useRef(null)
  const activo = useRef(null)
  const yo = useRef(null)
  const datos = useRef({ lugares, alElegir })
  datos.current = { lugares, alElegir }

  // Crear el mapa una sola vez.
  useEffect(() => {
    if (!contenedor.current || !lugares.length) return undefined
    const fino = matchMedia('(hover: hover) and (pointer: fine)').matches
    const unico = lugares.length === 1
    const m = new maplibregl.Map({
      container: contenedor.current,
      style: ESTILO,
      ...(unico
        ? { center: [lugares[0].lng, lugares[0].lat], zoom: zoomUnico }
        : { bounds: limitesDe(lugares), fitBoundsOptions: { padding: { top: 56, bottom: 72, left: 56, right: 56 } } }),
      attributionControl: { compact: true },
      // En celular un dedo desliza la página y dos mueven el mapa.
      cooperativeGestures: !fino,
      dragRotate: false,
      pitchWithRotate: false,
      locale: {
        'CooperativeGesturesHandler.WindowsHelpText': 'Usa Ctrl + rueda para acercar el mapa',
        'CooperativeGesturesHandler.MacHelpText': 'Usa ⌘ + rueda para acercar el mapa',
        'CooperativeGesturesHandler.MobileHelpText': 'Usa dos dedos para mover el mapa',
        'NavigationControl.ZoomIn': 'Acercar',
        'NavigationControl.ZoomOut': 'Alejar',
      },
    })
    mapa.current = m
    m.touchZoomRotate.disableRotation()
    m.addControl(new maplibregl.NavigationControl({ showCompass: false }), 'bottom-right')
    ficha.current = new maplibregl.Popup({ offset: 24, closeButton: true, maxWidth: '260px' })

    m.on('load', () => {
      // Créditos plegados en la "i" y nombres del mapa en español cuando existen.
      m.getContainer().querySelector('.maplibregl-ctrl-attrib')?.classList.remove('maplibregl-compact-show')
      for (const capa of m.getStyle().layers) {
        if (capa.type === 'symbol' && m.getLayoutProperty(capa.id, 'text-field')) {
          m.setLayoutProperty(capa.id, 'text-field', ['coalesce', ['get', 'name:es'], ['get', 'name']])
        }
      }

      m.addSource('lugares', {
        type: 'geojson',
        promoteId: 'id',
        data: coleccion(datos.current.lugares),
        cluster: true,
        clusterRadius: 48,
        clusterMaxZoom: 13,
        clusterProperties: { eventos: ['+', ['get', 'eventos']] },
      })
      m.addLayer({
        id: 'grupos',
        type: 'circle',
        source: 'lugares',
        filter: ['has', 'point_count'],
        paint: {
          'circle-color': '#fafafa',
          'circle-radius': ['+', RADIO, 3],
          'circle-stroke-width': 7,
          'circle-stroke-color': 'rgba(255,255,255,0.16)',
        },
      })
      m.addLayer({
        id: 'lugar',
        type: 'circle',
        source: 'lugares',
        filter: ['!', ['has', 'point_count']],
        paint: {
          'circle-color': ['case', ['==', ['get', 'eventos'], 0], '#1c1c1c', '#fafafa'],
          'circle-radius': RADIO,
          'circle-stroke-color': ['case', ['==', ['get', 'eventos'], 0], 'rgba(255,255,255,0.22)', 'rgba(255,255,255,0.16)'],
          'circle-stroke-width': ['case', ['boolean', ['feature-state', 'activo'], false], 10, ['==', ['get', 'eventos'], 0], 1.5, 6],
        },
      })
      m.addLayer({
        id: 'numeros',
        type: 'symbol',
        source: 'lugares',
        layout: {
          'text-field': ['to-string', ['get', 'eventos']],
          'text-font': ['Noto Sans Bold'],
          'text-size': 14,
          'text-allow-overlap': true,
          'text-ignore-placement': true,
        },
        paint: { 'text-color': ['case', ['==', ['get', 'eventos'], 0], '#a3a3a3', '#000000'] },
      })

      m.on('click', 'grupos', async (e) => {
        const f = e.features[0]
        const zoom = await m.getSource('lugares').getClusterExpansionZoom(f.properties.cluster_id)
        m.easeTo({ center: f.geometry.coordinates, zoom: zoom + 0.5, duration: 500 })
      })
      m.on('click', 'lugar', (e) => datos.current.alElegir?.(e.features[0].properties.id))
      for (const capa of ['grupos', 'lugar']) {
        m.on('mouseenter', capa, () => (m.getCanvas().style.cursor = 'pointer'))
        m.on('mouseleave', capa, () => (m.getCanvas().style.cursor = ''))
      }
      listo.current = true
    })

    return () => {
      listo.current = false
      m.remove()
      mapa.current = null
    }
    // El mapa se crea una vez; los cambios de datos se aplican en los efectos de abajo.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lugares.length > 0])

  // Datos nuevos (por ejemplo, cuando terminan de llegar las coordenadas).
  useEffect(() => {
    const m = mapa.current
    if (!m) return
    const aplicar = () => {
      m.getSource('lugares')?.setData(coleccion(lugares))
      if (lugares.length > 1 && !seleccionado) m.fitBounds(limitesDe(lugares), { padding: { top: 56, bottom: 72, left: 56, right: 56 }, duration: 0 })
    }
    if (listo.current) aplicar()
    else m.once('load', aplicar)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lugares])

  // Lugar elegido: lo resalta, vuela hacia él y abre su ficha.
  useEffect(() => {
    const m = mapa.current
    if (!m) return
    const aplicar = () => {
      if (activo.current) m.setFeatureState({ source: 'lugares', id: activo.current }, { activo: false })
      activo.current = seleccionado
      if (!seleccionado) return
      m.setFeatureState({ source: 'lugares', id: seleccionado }, { activo: true })
      const l = lugares.find((x) => x.id === seleccionado)
      if (!l) return
      const abrir = () => {
        const html = document.createElement('div')
        html.innerHTML = `<strong></strong><br><span style="color:var(--texto-2)"></span><br><span></span>`
        html.querySelector('strong').textContent = l.nombre
        html.querySelectorAll('span')[0].textContent = l.ciudad ?? ''
        html.querySelectorAll('span')[1].textContent = textoEventos(l.eventos)
        if (l.enlace) {
          const a = document.createElement('a')
          a.href = l.enlace
          a.className = 'boton boton--claro boton--chico'
          a.textContent = 'Ver lugar'
          html.append(document.createElement('br'), a)
        }
        ficha.current.setLngLat([l.lng, l.lat]).setDOMContent(html).addTo(m)
      }
      m.flyTo({ center: [l.lng, l.lat], zoom: Math.max(m.getZoom(), 14.5), duration: 700 })
      m.once('moveend', abrir)
    }
    if (listo.current) aplicar()
    else m.once('load', aplicar)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [seleccionado])

  // Punto de quien usa la app; el mapa se ajusta para mostrarlo junto a los lugares.
  useEffect(() => {
    const m = mapa.current
    if (!m || !ubicacion) return
    if (!yo.current) {
      const punto = document.createElement('span')
      punto.className = 'marcador-yo'
      yo.current = new maplibregl.Marker({ element: punto })
    }
    yo.current.setLngLat([ubicacion.lng, ubicacion.lat]).addTo(m)
    if (lugares.length) m.fitBounds(limitesDe([...lugares, ubicacion]), { padding: 48, duration: 700 })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ubicacion])

  return <div ref={contenedor} className={`mapa-vivo ${chico ? 'mapa-vivo--chico' : ''}`} />
}
