import { useEffect, useMemo, useState } from 'react';
import {
  Map as MapIcon,
  List,
  MessageSquarePlus,
  AlertTriangle,
} from 'lucide-react';
import tiendasLocales from './data/tiendas.json';
import SidebarTiendas from './components/SidebarTiendas';
import MapaTiendas from './components/MapaTiendas';
import ModalSugerencia from './components/ModalSugerencia';
import { supabase, supabaseConfigurado } from './lib/supabase';

function urlSegura(valor) {
  if (!valor) return '';
  return /^https?:\/\//i.test(valor) ? valor : '';
}

function normalizarTienda(row) {
  const lat = Number(row.lat);
  const lng = Number(row.lng);

  return {
    id: row.id,
    nombre: row.nombre,
    comuna: row.comuna,
    direccion: row.direccion,
    coords: [lat, lng],
    ligaOficial: Boolean(row.liga_oficial),
    mesasJuego: Boolean(row.mesas_juego),
    servicios: Array.isArray(row.servicios) ? row.servicios : [],
    diasTorneo: row.dias_torneo || 'Por confirmar',
    instagram: urlSegura(row.instagram),
    googleMapsUrl:
      urlSegura(row.google_maps_url) ||
      `https://maps.google.com/?q=${lat},${lng}`,
  };
}

export default function App() {
  const [tiendas, setTiendas] = useState(
    supabaseConfigurado ? [] : tiendasLocales
  );
  const [cargando, setCargando] = useState(supabaseConfigurado);
  const [avisoDatos, setAvisoDatos] = useState(
    supabaseConfigurado
      ? ''
      : 'Mostrando datos locales (configura .env.local para conectar Supabase).'
  );
  const [modalAbierto, setModalAbierto] = useState(false);

  const [comunaSeleccionada, setComunaSeleccionada] = useState('Todas');
  const [soloLiga, setSoloLiga] = useState(false);
  const [soloSingles, setSoloSingles] = useState(false);
  const [busqueda, setBusqueda] = useState('');
  const [tiendaSeleccionada, setTiendaSeleccionada] = useState(null);
  const [vistaMovil, setVistaMovil] = useState('mapa');
  const [encuadreKey, setEncuadreKey] = useState(0);

  useEffect(() => {
    if (!supabaseConfigurado || !supabase) return;

    let cancelado = false;

    async function cargarTiendas() {
      const { data, error } = await supabase
        .from('tiendas')
        .select(
          'id, nombre, comuna, direccion, lat, lng, liga_oficial, mesas_juego, servicios, dias_torneo, instagram, google_maps_url'
        )
        .eq('activa', true)
        .order('comuna', { ascending: true })
        .order('nombre', { ascending: true });

      if (cancelado) return;

      if (error) {
        setAvisoDatos(
          `No se pudo cargar Supabase (${error.message}). Mostrando datos locales.`
        );
        setTiendas(tiendasLocales);
      } else {
        setAvisoDatos('');
        setTiendas(data.map(normalizarTienda));
      }

      setCargando(false);
    }

    cargarTiendas();

    return () => {
      cancelado = true;
    };
  }, []);

  const comunas = useMemo(
    () => [...new Set(tiendas.map((t) => t.comuna))].sort(),
    [tiendas]
  );

  const tiendasFiltradas = useMemo(() => {
    const texto = busqueda.trim().toLowerCase();

    return tiendas.filter((tienda) => {
      const coincideComuna =
        comunaSeleccionada === 'Todas' || tienda.comuna === comunaSeleccionada;
      const coincideLiga = !soloLiga || tienda.ligaOficial;
      const coincideSingles =
        !soloSingles || tienda.servicios.includes('Singles');
      const coincideTexto =
        !texto ||
        tienda.nombre.toLowerCase().includes(texto) ||
        tienda.direccion.toLowerCase().includes(texto) ||
        tienda.comuna.toLowerCase().includes(texto);

      return coincideComuna && coincideLiga && coincideSingles && coincideTexto;
    });
  }, [tiendas, comunaSeleccionada, soloLiga, soloSingles, busqueda]);

  const handleCambiarComuna = (comuna) => {
    setComunaSeleccionada(comuna);
    setTiendaSeleccionada(null);
  };

  const handleToggleLiga = () => {
    setSoloLiga((prev) => !prev);
    setTiendaSeleccionada(null);
  };

  const handleToggleSingles = () => {
    setSoloSingles((prev) => !prev);
    setTiendaSeleccionada(null);
  };

  const handleCambiarBusqueda = (valor) => {
    setBusqueda(valor);
    setTiendaSeleccionada(null);
  };

  const handleLimpiarFiltros = () => {
    setComunaSeleccionada('Todas');
    setSoloLiga(false);
    setSoloSingles(false);
    setBusqueda('');
    setTiendaSeleccionada(null);
  };

  const handleSeleccionarDesdeLista = (tienda) => {
    setTiendaSeleccionada(tienda);
    setVistaMovil('mapa');
  };

  const handleResetearVista = () => {
    setTiendaSeleccionada(null);
    setEncuadreKey((k) => k + 1);
  };

  return (
    <main className="flex h-dvh w-screen flex-col overflow-hidden bg-slate-50 md:flex-row">
      {/* Pestañas visibles solo en celular */}
      <nav className="flex shrink-0 border-b border-slate-200 bg-white md:hidden">
        <button
          type="button"
          onClick={() => setVistaMovil('mapa')}
          className={`flex flex-1 items-center justify-center gap-1.5 py-3 text-xs font-semibold transition sm:text-sm ${
            vistaMovil === 'mapa'
              ? 'border-b-2 border-blue-600 text-blue-600'
              : 'text-slate-500'
          }`}
        >
          <MapIcon className="h-4 w-4" />
          Mapa
        </button>
        <button
          type="button"
          onClick={() => setVistaMovil('lista')}
          className={`flex flex-1 items-center justify-center gap-1.5 py-3 text-xs font-semibold transition sm:text-sm ${
            vistaMovil === 'lista'
              ? 'border-b-2 border-blue-600 text-blue-600'
              : 'text-slate-500'
          }`}
        >
          <List className="h-4 w-4" />
          Lista ({tiendasFiltradas.length})
        </button>
        <button
          type="button"
          onClick={() => setModalAbierto(true)}
          className="flex items-center justify-center gap-1.5 px-4 py-3 text-xs font-semibold text-blue-600 hover:bg-blue-50 sm:text-sm"
        >
          <MessageSquarePlus className="h-4 w-4" />
          Sugerir
        </button>
      </nav>

      {/* Barra lateral */}
      <div
        className={`${
          vistaMovil === 'lista' ? 'flex' : 'hidden'
        } min-h-0 flex-1 flex-col md:flex md:w-96 md:flex-none`}
      >
        {avisoDatos && (
          <div className="flex shrink-0 items-start gap-2 border-r border-b border-amber-200 bg-amber-50 px-3 py-2 text-[11px] text-amber-800">
            <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
            <span>{avisoDatos}</span>
          </div>
        )}

        <div className="min-h-0 flex-1">
          <SidebarTiendas
            tiendas={tiendasFiltradas}
            comunas={comunas}
            comunaSeleccionada={comunaSeleccionada}
            onCambiarComuna={handleCambiarComuna}
            soloLiga={soloLiga}
            onToggleLiga={handleToggleLiga}
            soloSingles={soloSingles}
            onToggleSingles={handleToggleSingles}
            busqueda={busqueda}
            onCambiarBusqueda={handleCambiarBusqueda}
            onLimpiarFiltros={handleLimpiarFiltros}
            tiendaSeleccionada={tiendaSeleccionada}
            onSeleccionarTienda={handleSeleccionarDesdeLista}
          />
        </div>

        <div className="hidden shrink-0 border-t border-r border-slate-200 bg-white p-3 md:block">
          <button
            type="button"
            onClick={() => setModalAbierto(true)}
            className="flex w-full items-center justify-center gap-2 rounded-lg border border-blue-200 bg-blue-50 px-3 py-2 text-xs font-semibold text-blue-700 transition hover:bg-blue-100"
          >
            <MessageSquarePlus className="h-4 w-4" />
            Sugerir tienda o reportar cambio
          </button>
        </div>
      </div>

      {/* Mapa */}
      <section
        className={`${
          vistaMovil === 'mapa' ? 'block' : 'hidden'
        } relative min-h-0 flex-1 md:block`}
      >
        {cargando && (
          <div className="absolute top-3 left-14 z-[500] rounded-lg border border-slate-200 bg-white/95 px-3 py-1.5 text-xs font-medium text-slate-600 shadow-md">
            Cargando tiendas...
          </div>
        )}

        <MapaTiendas
          tiendas={tiendasFiltradas}
          tiendaSeleccionada={tiendaSeleccionada}
          onSeleccionarTienda={setTiendaSeleccionada}
          onResetearVista={handleResetearVista}
          vistaMovil={vistaMovil}
          encuadreKey={encuadreKey}
        />
      </section>

      <ModalSugerencia
        abierto={modalAbierto}
        onCerrar={() => setModalAbierto(false)}
      />
    </main>
  );
}