import { useEffect, useState } from 'react';
import { X, Send, CheckCircle2, AlertCircle } from 'lucide-react';
import { supabase, supabaseConfigurado } from '../lib/supabase';

const SERVICIOS_OPCIONES = ['Sellado', 'Singles', 'Accesorios', 'Intercambio'];

const ESTADO_INICIAL = {
  tipo: 'nueva',
  nombreTienda: '',
  comuna: '',
  direccion: '',
  instagram: '',
  servicios: [],
  ligaOficial: false,
  detalle: '',
};

export default function ModalSugerencia({ abierto, onCerrar }) {
  const [form, setForm] = useState(ESTADO_INICIAL);
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState('');
  const [enviado, setEnviado] = useState(false);

  useEffect(() => {
    if (!abierto) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onCerrar();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [abierto, onCerrar]);

  if (!abierto) return null;

  const toggleServicio = (servicio) => {
    setForm((prev) => ({
      ...prev,
      servicios: prev.servicios.includes(servicio)
        ? prev.servicios.filter((s) => s !== servicio)
        : [...prev.servicios, servicio],
    }));
  };

  const handleCerrar = () => {
    setError('');
    setEnviado(false);
    onCerrar();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!supabaseConfigurado || !supabase) {
      setError('Supabase aún no está configurado en .env.local.');
      return;
    }

    if (form.nombreTienda.trim().length < 2 || form.comuna.trim().length < 2) {
      setError('Ingresa el nombre de la tienda y la comuna.');
      return;
    }

    setEnviando(true);

    const { error: dbError } = await supabase.from('sugerencias').insert({
      tipo: form.tipo,
      nombre_tienda: form.nombreTienda.trim(),
      comuna: form.comuna.trim(),
      direccion: form.direccion.trim() || null,
      instagram: form.instagram.trim() || null,
      servicios: form.servicios,
      liga_oficial: form.ligaOficial,
      detalle: form.detalle.trim() || null,
    });

    setEnviando(false);

    if (dbError) {
      setError(`No se pudo enviar la sugerencia: ${dbError.message}`);
      return;
    }

    setEnviado(true);
    setForm(ESTADO_INICIAL);
  };

  return (
    <div
      className="fixed inset-0 z-[1000] flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs"
      onClick={handleCerrar}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="titulo-sugerencia"
        onClick={(e) => e.stopPropagation()}
        className="max-h-[90dvh] w-full max-w-md overflow-y-auto rounded-2xl bg-white p-5 shadow-xl"
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 id="titulo-sugerencia" className="text-lg font-bold text-slate-900">
              Sugerir tienda o cambio
            </h2>
            <p className="text-xs text-slate-500">
              Revisaremos el dato antes de publicarlo en el mapa.
            </p>
          </div>
          <button
            type="button"
            onClick={handleCerrar}
            aria-label="Cerrar"
            className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {enviado ? (
          <div className="py-8 text-center">
            <CheckCircle2 className="mx-auto h-10 w-10 text-emerald-500" />
            <p className="mt-3 text-sm font-semibold text-slate-900">
              ¡Gracias por aportar a la comunidad!
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Tu sugerencia quedó pendiente de revisión.
            </p>
            <button
              type="button"
              onClick={handleCerrar}
              className="mt-5 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
            >
              Volver al mapa
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-4 space-y-3.5">
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">
                Tipo de reporte
              </label>
              <select
                value={form.tipo}
                onChange={(e) => setForm({ ...form, tipo: e.target.value })}
                className="w-full rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-sm text-slate-700 focus:border-blue-500 focus:bg-white focus:outline-none"
              >
                <option value="nueva">Agregar tienda nueva</option>
                <option value="cambio">Actualizar dirección, torneos o servicios</option>
                <option value="cerrada">Avisar que la tienda cerró</option>
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">
                Nombre de la tienda *
              </label>
              <input
                type="text"
                required
                value={form.nombreTienda}
                onChange={(e) => setForm({ ...form, nombreTienda: e.target.value })}
                placeholder="Ej: Mi Tienda TCG"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-700 focus:border-blue-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">
                Comuna *
              </label>
              <input
                type="text"
                required
                value={form.comuna}
                onChange={(e) => setForm({ ...form, comuna: e.target.value })}
                placeholder="Ej: Concepción, Talcahuano, Los Ángeles..."
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-700 focus:border-blue-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">
                Dirección o galería
              </label>
              <input
                type="text"
                value={form.direccion}
                onChange={(e) => setForm({ ...form, direccion: e.target.value })}
                placeholder="Calle, número, local o piso"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-700 focus:border-blue-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">
                Instagram o sitio web
              </label>
              <input
                type="text"
                value={form.instagram}
                onChange={(e) => setForm({ ...form, instagram: e.target.value })}
                placeholder="@tienda o https://instagram.com/..."
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-700 focus:border-blue-500 focus:outline-none"
              />
            </div>

            <div>
              <span className="mb-1.5 block text-xs font-medium text-slate-700">
                ¿Qué venden?
              </span>
              <div className="flex flex-wrap gap-2">
                {SERVICIOS_OPCIONES.map((servicio) => {
                  const activo = form.servicios.includes(servicio);
                  return (
                    <button
                      key={servicio}
                      type="button"
                      onClick={() => toggleServicio(servicio)}
                      className={`rounded-full px-3 py-1 text-xs font-medium transition ${
                        activo
                          ? 'bg-blue-600 text-white'
                          : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                      }`}
                    >
                      {servicio}
                    </button>
                  );
                })}
              </div>
            </div>

            <label className="flex cursor-pointer items-center gap-2 text-xs text-slate-700">
              <input
                type="checkbox"
                checked={form.ligaOficial}
                onChange={(e) => setForm({ ...form, ligaOficial: e.target.checked })}
                className="rounded border-slate-300"
              />
              Es Liga oficial Play! Pokémon
            </label>

            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">
                Detalles adicionales (horarios, días de torneo, etc.)
              </label>
              <textarea
                rows={3}
                value={form.detalle}
                onChange={(e) => setForm({ ...form, detalle: e.target.value })}
                placeholder="Ej: Hacen torneos los sábados a las 15:00..."
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-700 focus:border-blue-500 focus:outline-none"
              />
            </div>

            {error && (
              <p className="flex items-start gap-1.5 rounded-lg bg-red-50 p-2.5 text-xs text-red-700">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{error}</span>
              </p>
            )}

            <button
              type="submit"
              disabled={enviando}
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:opacity-60"
            >
              <Send className="h-4 w-4" />
              {enviando ? 'Enviando...' : 'Enviar sugerencia'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}