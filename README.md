# PokéMapa Biobío

Mapa interactivo para descubrir tiendas de **Pokémon TCG** en la **Región del Biobío (8ª Región), Chile**. Permite explorar locales en el mapa, filtrar por comuna o tipo de tienda y enviar sugerencias comunitarias en tiempo real.

🌐 **Demo en vivo:** [pokemapa.vercel.app](https://pokemapa.vercel.app)

---

## Características principales

- **Mapa interactivo con Leaflet:** marcadores SVG personalizados que distinguen tiendas con **Liga Oficial Play! Pokémon** (ámbar con estrella) de tiendas TCG generales (rojo), con indicador visual de selección.
- **Navegación fluida:** ajuste automático de encuadre (`fitBounds`) según los resultados filtrados y animaciones de desplazamiento (`flyTo`) al seleccionar un local.
- **Búsqueda y filtros sincronizados:** búsqueda por nombre o dirección, selector por comuna y filtros rápidos de **Liga Oficial** y **Vende Singles**.
- **Diseño adaptable (desktop y móvil):** barra lateral en escritorio y vista con pestañas en pantallas pequeñas.
- **Base de datos en vivo con respaldo local:** los datos se leen desde Supabase sin necesidad de redesplegar al actualizar tiendas; si la conexión falla, la app recurre a un respaldo local (`tiendas.json`).
- **Formulario comunitario:** modal para sugerir nuevas tiendas o reportar cambios, guardado directamente en Supabase bajo políticas de **Row Level Security (RLS)**.

## Tecnologías utilizadas

- **Frontend:** React + Vite + Tailwind CSS v4
- **Mapa:** Leaflet / `react-leaflet`
- **Iconos:** `lucide-react`
- **Base de datos y backend:** Supabase (`@supabase/supabase-js`)
- **Despliegue:** Vercel

## Estructura de datos (Supabase)

El proyecto utiliza dos tablas principales protegidas con RLS:

- **`tiendas`**: almacena los locales activos mostrados en el mapa (`id`, `nombre`, `comuna`, `direccion`, `lat`, `lng`, `liga_oficial`, `mesas_juego`, `servicios`, `dias_torneo`, `instagram`, `google_maps_url`, `activa`, `created_at`).
- **`sugerencias`**: recibe aportes y reportes enviados por usuarios desde el formulario web para su revisión antes de publicarlos.

## Cómo ejecutarlo en local

1. **Clonar el repositorio e instalar dependencias:**
   ```bash
   git clone [https://github.com/tu-usuario/tu-repo.git](https://github.com/tu-usuario/tu-repo.git)
   cd tu-repo
   npm install
   ```

2. **Configurar variables de entorno:**
   Crea un archivo `.env.local` en la raíz del proyecto con tus credenciales públicas de Supabase:
   ```env
   VITE_SUPABASE_URL=[https://tu-proyecto.supabase.co](https://tu-proyecto.supabase.co)
   VITE_SUPABASE_ANON_KEY=tu_clave_publicable_de_supabase
   ```
   > Usa únicamente la clave pública (*publishable / anon key*) con políticas RLS habilitadas. No subas `.env.local` al repositorio.

3. **Iniciar el servidor de desarrollo:**
   ```bash
   npm run dev
   ```

4. **Compilar para producción:**
   ```bash
   npm run build
   ```

## Despliegue en Vercel

1. Conecta el repositorio de GitHub a Vercel (Vite se detecta automáticamente).
2. En **Settings → Environment Variables**, agrega `VITE_SUPABASE_URL` y `VITE_SUPABASE_ANON_KEY` seleccionando el tipo **Config** (ya que el prefijo `VITE_` expone estas variables en el cliente).
3. Ejecuta el despliegue (o **Redeploy** si agregaste las variables después del primer build).

## Próximas mejoras

- Ampliar el catálogo a más comunas de la región (Talcahuano, Los Ángeles, Tomé, Coronel, entre otras).
- Agregar filtro por día de torneo.
- Incorporar botón de ubicación ("Cerca de mí").
- Añadir una vista sencilla de administración para revisar y aprobar sugerencias.

---

Desarrollado como proyecto de portafolio. Los datos de tiendas, horarios y ligas pueden cambiar con el tiempo; se recomienda confirmar directamente con cada local.