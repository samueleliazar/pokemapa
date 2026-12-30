import { useEffect, useRef } from 'react';
import {
  MapPin,
  Trophy,
  Sparkles,
  Search,
  X,
  Navigation,
  ExternalLink,
  Users,
} from 'lucide-react';

export default function SidebarTiendas({
  tiendas,
  comunas,
  comunaSeleccionada,
  onCambiarComuna,
  soloLiga,
  onToggleLiga,
  soloSingles,
  onToggleSingles,
  busqueda,
  onCambiarBusqueda,
  onLimpiarFiltros,
  tiendaSeleccionada,
  onSeleccionarTienda,
}) {
  const cardRefs = useRef({});
  const hayFiltrosActivos =
    comunaSeleccionada !== 'Todas' ||
    soloLiga ||
    soloSingles ||
    busqueda.trim() !== '';

  // Si el usuario hace clic en un pin del mapa, la tarjeta se centra sola en la lista
  useEffect(() => {
    if (!tiendaSeleccionada) return;
    const card = cardRefs.current[tiendaSeleccionada.id];
    if (card) {
      card.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  }, [tiendaSeleccionada]);

  return (
    <aside className="flex h-full w-full flex-col border-r border-slate-200 bg-white">
      <div className="shrink-0 border-b border-slate-200 p-4">
        <h1 className="text-xl font-bold text-slate-900">PokéMapa Biobío</h1>
        <p className="text-xs text-slate-500">
          Tiendas de Pokémon TCG en la 8ª Región
        </p>

        <div className="mt-4 space-y-3">
          {/* Buscador */}
          <div className="relative">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={busqueda}
              onChange={(e) => onCambiarBusqueda(e.target.value)}
              placeholder="Buscar por nombre o dirección..."
              className="w-full rounded-lg border border-slate-300 bg-slate-50 py-2 pr-8 pl-9 text-sm text-slate-700 placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:outline-none"
            />
            {busqueda && (
              <button
                type="button"
                onClick={() => onCambiarBusqueda('')}
                aria-label="Borrar búsqueda"
                className="absolute top-1/2 right-2.5 -translate-y-1/2 text-slate-400 hover:text-slate-600"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          {/* Comuna */}
          <select
            value={comunaSeleccionada}
            onChange={(e) => onCambiarComuna(e.target.value)}
            className="w-full rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-sm text-slate-700 focus:border-blue-500 focus:outline-none"
          >
            <option value="Todas">Todas las comunas</option>
            {comunas.map((comuna) => (
              <option key={comuna} value={comuna}>
                {comuna}
              </option>
            ))}
          </select>

          {/* Filtros rápidos */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={onToggleLiga}
              className={`flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium transition ${
                soloLiga
                  ? 'bg-amber-500 text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              <Trophy className="h-3.5 w-3.5" />
              Liga Oficial
            </button>

            <button
              type="button"
              onClick={onToggleSingles}
              className={`flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium transition ${
                soloSingles
                  ? 'bg-blue-600 text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              <Sparkles className="h-3.5 w-3.5" />
              Vende Singles
            </button>

            {hayFiltrosActivos && (
              <button
                type="button"
                onClick={onLimpiarFiltros}
                className="ml-auto text-xs font-medium text-slate-500 hover:text-slate-800 hover:underline"
              >
                Limpiar
              </button>
            )}
          </div>
        </div>
      </div>

      <div className="flex-1 space-y-3 overflow-y-auto p-4">
        <p className="text-xs font-medium text-slate-500">
          Mostrando {tiendas.length} tienda(s) · Toca una para verla en el mapa
        </p>

        {tiendas.map((tienda) => {
          const activa = tiendaSeleccionada?.id === tienda.id;

          return (
            <article
              key={tienda.id}
              ref={(el) => {
                if (el) {
                  cardRefs.current[tienda.id] = el;
                } else {
                  delete cardRefs.current[tienda.id];
                }
              }}
              role="button"
              tabIndex={0}
              onClick={() => onSeleccionarTienda(tienda)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  onSeleccionarTienda(tienda);
                }
              }}
              className={`cursor-pointer rounded-xl border p-3.5 transition ${
                activa
                  ? 'border-blue-500 bg-blue-50/50 ring-2 ring-blue-100'
                  : 'border-slate-200 bg-white shadow-xs hover:border-blue-300'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <h2 className="font-semibold text-slate-900">{tienda.nombre}</h2>
                {tienda.ligaOficial && (
                  <span className="shrink-0 rounded-full bg-amber-100 px-2 py-0.5 text-[11px] font-semibold text-amber-800">
                    Play! Pokémon
                  </span>
                )}
              </div>

              <p className="mt-1 flex items-start gap-1 text-xs text-slate-600">
                <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-400" />
                <span>
                  {tienda.direccion} ({tienda.comuna})
                </span>
              </p>

              <div className="mt-2 flex flex-wrap items-center gap-1.5">
                {tienda.servicios.map((servicio) => (
                  <span
                    key={servicio}
                    className="rounded bg-slate-100 px-1.5 py-0.5 text-[11px] font-medium text-slate-600"
                  >
                    {servicio}
                  </span>
                ))}
                {tienda.mesasJuego && (
                  <span className="flex items-center gap-1 rounded bg-emerald-50 px-1.5 py-0.5 text-[11px] font-medium text-emerald-700">
                    <Users className="h-3 w-3" />
                    Mesas
                  </span>
                )}
              </div>

              <p className="mt-2 text-xs text-slate-500">
                Torneos:{' '}
                <strong className="text-slate-700">{tienda.diasTorneo}</strong>
              </p>

              <div className="mt-2.5 flex items-center gap-3 border-t border-slate-100 pt-2">
                <a
                  href={tienda.googleMapsUrl}
                  target="_blank"
                  rel="noreferrer"
                  onClick={(e) => e.stopPropagation()}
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
                    onClick={(e) => e.stopPropagation()}
                    className="flex items-center gap-1 text-xs font-semibold text-slate-600 hover:text-slate-900 hover:underline"
                  >
                    <ExternalLink className="h-3 w-3" />
                    Instagram
                  </a>
                )}
              </div>
            </article>
          );
        })}

        {tiendas.length === 0 && (
          <div className="py-10 text-center">
            <p className="text-sm text-slate-500">
              No hay tiendas que coincidan con esos filtros.
            </p>
            <button
              type="button"
              onClick={onLimpiarFiltros}
              className="mt-2 text-xs font-semibold text-blue-600 hover:underline"
            >
              Restablecer filtros
            </button>
          </div>
        )}
      </div>
    </aside>
  );
}