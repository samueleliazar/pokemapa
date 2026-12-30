import { useEffect, useRef } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import { LocateFixed, Navigation, ExternalLink } from 'lucide-react';

const CENTRO_BIOBIO = [-36.827, -73.0503];

function crearIconoTienda(ligaOficial, seleccionada) {
  const size = seleccionada ? { w: 42, h: 52 } : { w: 34, h: 42 };
  const fill = ligaOficial ? '#f59e0b' : '#ef4444';
  const stroke = ligaOficial ? '#92400e' : '#991b1b';

  const iconoInterno = ligaOficial
    ? `<path d="M18 9.2l2.1 4.3 4.7.7-3.4 3.3.8 4.7-4.2-2.2-4.2 2.2.8-4.7-3.4-3.3 4.7-.7L18 9.2z" fill="#ffffff"/>`
    : `<circle cx="18" cy="16" r="6.5" fill="#ffffff"/><path d="M11.5 16h13" stroke="${stroke}" stroke-width="1.8"/><circle cx="18" cy="16" r="2.2" fill="#ffffff" stroke="${stroke}" stroke-width="1.6"/>`;

  const pulsoHtml = seleccionada
    ? `<span class="pin-pulse-ring" style="position:absolute;left:50%;top:100%;width:24px;height:24px;border-radius:9999px;background:${fill};pointer-events:none;"></span>`
    : '';

  return L.divIcon({
    className: 'custom-pin',
    iconSize: [size.w, size.h],
    iconAnchor: [size.w / 2, size.h],
    popupAnchor: [0, -(size.h - 4)],
    html: `
      <div style="position:relative;width:${size.w}px;height:${size.h}px;">
        ${pulsoHtml}
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 36 44" width="${size.w}" height="${size.h}" style="position:relative;filter:drop-shadow(0 3px 4px rgba(0,0,0,0.3));">
          <path d="M18 1.5C9.4 1.5 2.5 8.4 2.5 17c0 11.1 15.5 25.5 15.5 25.5S33.5 28.1 33.5 17C33.5 8.4 26.6 1.5 18 1.5z" fill="${fill}" stroke="${stroke}" stroke-width="2"/>
          ${iconoInterno}
        </svg>
      </div>
    `,
  });
}

const ICONO_LIGA = crearIconoTienda(true, false);
const ICONO_LIGA_ACTIVO = crearIconoTienda(true, true);
const ICONO_TIENDA = crearIconoTienda(false, false);
const ICONO_TIENDA_ACTIVO = crearIconoTienda(false, true);

function obtenerIcono(ligaOficial, seleccionada) {
  if (ligaOficial) return seleccionada ? ICONO_LIGA_ACTIVO : ICONO_LIGA;
  return seleccionada ? ICONO_TIENDA_ACTIVO : ICONO_TIENDA;
}

function ControladorMapa({
  tiendas,
  tiendaSeleccionada,
  markerRefs,
  vistaMovil,
  encuadreKey,
}) {
  const map = useMap();
  const prevFiltroIdsRef = useRef('');
  const prevEncuadreRef = useRef(encuadreKey);

  // Recalcula el tamaño del mapa al volver desde la pestaña Lista en celular
  useEffect(() => {
    if (vistaMovil !== 'mapa') return;
    const timer = setTimeout(() => {
      map.invalidateSize();
    }, 80);
    return () => clearTimeout(timer);
  }, [vistaMovil, map]);

  // Vuela hacia la tienda elegida y abre su popup al terminar
  useEffect(() => {
    if (!tiendaSeleccionada) return;
    map.invalidateSize({ animate: false });

    const marker = markerRefs.current[tiendaSeleccionada.id];
    const distancia = map.getCenter().distanceTo(tiendaSeleccionada.coords);
    const mismoZoom = map.getZoom() === 16;

    const abrirPopup = () => {
      if (marker) marker.openPopup();
    };

    if (distancia < 10 && mismoZoom) {
      abrirPopup();
      return;
    }

    map.once('moveend', abrirPopup);
    map.flyTo(tiendaSeleccionada.coords, 16, { duration: 1 });

    return () => {
      map.off('moveend', abrirPopup);
    };
  }, [tiendaSeleccionada, map, markerRefs]);

  // Reencuadra el mapa cuando cambian los filtros o se pulsa "Ver todas"
  useEffect(() => {
    if (tiendas.length === 0) {
      prevFiltroIdsRef.current = '';
      return;
    }

    const idsActuales = tiendas.map((t) => t.id).join('|');
    const cambioLista = prevFiltroIdsRef.current !== idsActuales;
    const pidioReencuadre = prevEncuadreRef.current !== encuadreKey;

    if (!cambioLista && !pidioReencuadre) return;

    prevFiltroIdsRef.current = idsActuales;
    prevEncuadreRef.current = encuadreKey;

    map.invalidateSize({ animate: false });
    map.closePopup();

    if (tiendas.length === 1) {
      map.flyTo(tiendas[0].coords, 15, { duration: 0.8 });
    } else {
      const bounds = L.latLngBounds(tiendas.map((t) => t.coords));
      map.fitBounds(bounds, { padding: [50, 50], maxZoom: 13 });
    }
  }, [tiendas, encuadreKey, map]);

  return null;
}

export default function MapaTiendas({
  tiendas,
  tiendaSeleccionada,
  onSeleccionarTienda,
  onResetearVista,
  vistaMovil,
  encuadreKey,
}) {
  const markerRefs = useRef({});

  return (
    <div className="relative h-full w-full">
      <MapContainer
        center={CENTRO_BIOBIO}
        zoom={10}
        className="z-0 h-full w-full"
      >
        <TileLayer
          attribution="&copy; OpenStreetMap contributors"
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        <ControladorMapa
          tiendas={tiendas}
          tiendaSeleccionada={tiendaSeleccionada}
          markerRefs={markerRefs}
          vistaMovil={vistaMovil}
          encuadreKey={encuadreKey}
        />

        {tiendas.map((tienda) => {
          const seleccionada = tiendaSeleccionada?.id === tienda.id;

          return (
            <Marker
              key={tienda.id}
              position={tienda.coords}
              icon={obtenerIcono(tienda.ligaOficial, seleccionada)}
              zIndexOffset={seleccionada ? 1000 : tienda.ligaOficial ? 200 : 0}
              ref={(el) => {
                if (el) {
                  markerRefs.current[tienda.id] = el;
                } else {
                  delete markerRefs.current[tienda.id];
                }
              }}
              eventHandlers={{
                click: () => onSeleccionarTienda(tienda),
              }}
            >
              <Popup>
                <div className="min-w-48 space-y-1.5">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="text-base leading-tight font-bold text-slate-900">
                      {tienda.nombre}
                    </h3>
                    {tienda.ligaOficial && (
                      <span className="shrink-0 rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-semibold text-amber-800">
                        Liga
                      </span>
                    )}
                  </div>

                  <p className="text-xs text-slate-600">{tienda.direccion}</p>
                  <p className="text-xs text-slate-500">
                    Torneos: <strong className="text-slate-700">{tienda.diasTorneo}</strong>
                  </p>

                  <div className="flex flex-wrap gap-1 pt-0.5">
                    {tienda.servicios.map((servicio) => (
                      <span
                        key={servicio}
                        className="rounded bg-blue-50 px-1.5 py-0.5 text-[11px] font-medium text-blue-700"
                      >
                        {servicio}
                      </span>
                    ))}
                  </div>

                  <div className="flex items-center gap-3 border-t border-slate-100 pt-2">
                    <a
                      href={tienda.googleMapsUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="flex items-center gap-1 text-xs font-semibold text-blue-600 hover:underline"
                    >
                      <Navigation className="h-3 w-3" />
                      Cómo llegar
                    </a>
                    {tienda.instagram && (
                      <a
                        href={tienda.instagram}
                        target="_blank"
                        rel="noreferrer"
                        className="flex items-center gap-1 text-xs font-semibold text-slate-600 hover:text-slate-900 hover:underline"
                      >
                        <ExternalLink className="h-3 w-3" />
                        Instagram
                      </a>
                    )}
                  </div>
                </div>
              </Popup>
            </Marker>
          );
        })}
      </MapContainer>

      {/* Botón flotante para encuadrar todas las tiendas filtradas */}
      {tiendas.length > 0 && (
        <button
          type="button"
          onClick={onResetearVista}
          className="absolute top-3 right-3 z-[500] flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 shadow-md transition hover:bg-slate-50"
        >
          <LocateFixed className="h-4 w-4 text-slate-600" />
          Ver todas
        </button>
      )}

      {/* Leyenda compacta de pines */}
      <div className="absolute bottom-6 left-3 z-[500] flex items-center gap-3 rounded-lg border border-slate-200 bg-white/95 px-3 py-1.5 text-[11px] font-medium text-slate-700 shadow-md backdrop-blur-xs">
        <span className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-amber-500" />
          Play! Pokémon
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-red-500" />
          Tienda TCG
        </span>
      </div>
    </div>
  );
}