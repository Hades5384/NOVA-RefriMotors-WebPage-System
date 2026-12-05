# ARCHITECTURE.md — NOVA-RefriMotors (Web Pública y Catálogo)

Referencia técnica estructural para agentes de IA sobre el **sitio público y catálogo comercial** (`NOVA-RefriMotors-WebPage-System`) y su vínculo con el ERP hermano (`NOVA-RefriMotors-WebPage`).

---

## 1. Workspace Overview & Tech Stack

- **Rol de los proyectos:**
  - `NOVA-RefriMotors-WebPage-System/` (**este repo**): Sitio público orientado a clientes: landing de marcas (`index.html`), catálogo interactivo con QuickView, registro de clientes y carrito por WhatsApp (`catalog.html`), suite interna de motion graphics (`promo.html`) y páginas legales.
  - `NOVA-RefriMotors-WebPage/` (**repo hermano**): ERP / POS administrativo interno.
- **Stack real:**
  - HTML5 + CSS3 + **Vanilla JavaScript (ES2020)** sin bundler ni transpilador (`"module": "none"` en `jsconfig.json`).
  - SDK externo único vía CDN en `catalog.html`: `@supabase/supabase-js@2`.
  - Persistencia cliente en `localStorage` + sincronización en lectura/CRM con Supabase (`https://krsahhdkxfeehyernwmf.supabase.co`).
- **Relación con el ERP:**
  - Ambos repositorios mantienen una copia espejo del catálogo estático `js/productos.js`.
  - El ERP publica cambios de tasas (`configuracion`), estado/precios/inhabilitación (`productos`) y clientes (`clientes`); `catalog.html` consume `configuracion` y `productos` para mantener precios y disponibilidad sincronizados, y lee/escribe en `clientes`.

---

## 2. Directory Map

- `index.html` (~99 KB) — Landing principal con carrusel interactivo de marcas destacadas y footer corporativo.
- `catalog.html` (~30 KB) — Catálogo público, filtros por categoría/búsqueda, QuickView, registro de clientes y carrito WhatsApp.
- `promo.html` (~145 KB) — Suite/estudio de motion graphics con estilos y `<script>` inline autocontenidos.
- `politica-privacidad.html`, `terminos-condiciones.html` — Páginas legales estáticas con footer unificado.
- `jsconfig.json` — Configuración JS (`ES2020`, `module: none`, `checkJs: false`).
- `css/base.css`, `css/catalogo.css`, `css/quickview.css`, `css/carrito.css`, `css/estilos-carrusel.css`, `css/alertas.css` — Hojas de estilo modulares.
- `js/productos.js` (~376 KB) — Copia espejo del catálogo base (`var products = [...]`).
- `js/logica-index.js` (1,626 líneas) — Controlador del catálogo público, cálculo de precios USD/Bs, sync Supabase, CRM por RIF y checkout WhatsApp.
- `js/logica-carrusel.js` (349 líneas) — Controlador de pestañas de marca, autoplay, drag-to-scroll y teclado para `index.html`.
- `design/DESIGN.md` — Lineamientos visuales.
- `assets/`, `productos/` — Recursos gráficos e imágenes `.webp` por SKU (excluidos de escaneo).

---

## 3. Script Loading & Global Scope

- **`index.html`:** Carga únicamente `js/logica-carrusel.js` (al final de `<body>`). Sin Supabase ni `productos.js`.
- **`catalog.html` (orden estricto):**
  1. `<head>`: `@supabase/supabase-js@2` → expone `window.supabase`.
  2. `<body>`: `js/productos.js` → declara global `var products`.
  3. `<body>`: `js/logica-index.js` → inicializa singleton privado `_crmClient` vía `_getCRMClient()`, actualiza variables globales `TASA_BCV`, `TASA_INTERNA`, `PORCENTAJE_UTILIDAD`, `PORCENTAJE_IVA`, y expone funciones globales para atributos inline (`filterProducts`, `openQuickView`, `addToCart`, `sendWhatsApp`, `lookupClientInCloudByRif`, `submitClientRegister`, `formatPhoneWithHyphen`, etc.).
- **`promo.html`:** Script inline propio al final del documento; no comparte estado con `catalog.html`.
- **`politica-privacidad.html` y `terminos-condiciones.html`:** Sin scripts JS.

---

## 4. Data Architecture & Supabase

### Catálogo Estático (`js/productos.js`) vs. Overrides de Nube
- **Estático (`productos.js`):** Array `var products` con productos simples (`id`, `name`, `category`, `model`, `desc`, `costoCompra`, `images: ["productos/SKU.webp"]`, `specs`) y agrupados con `variants: [{ id, name, costoCompra }, ...]`.
- **Sincronización desde Supabase (`syncCloudSettings()` en `js/logica-index.js`):**
  - Lee `configuracion` (`tasa_bcv`, `tasa_interna`, `porcentaje_utilidad`, `porcentaje_iva`).
  - Lee `productos` paginado (1000 filas/página): puebla `_cloudDisabledIds` (`activo === false` o sin nombre) y `_cloudProductOverrides` (`Map` por SKU) para ocultar productos inhabilitados desde el ERP y actualizar nombres/costos/categorías en memoria (`_applyCloudOverrideToCatalog()`).
- **CRM de Clientes (`clientes` en Supabase):**
  - `lookupClientInCloudByRif()` consulta `clientes` al perder foco el campo RIF y auto-hidrata los formularios de registro y carrito.
  - `_upsertCustomerInCloud()` verifica duplicados por RIF (probando formatos con/sin guion) antes de insertar o actualizar en `clientes`.
- **Estado Local:** Sesión de cliente, carrito e identidad en `localStorage` (limpiados por `logoutCustomerSession()`).

---

## 5. Auth & Admin Boundaries

- **Web Pública sin autenticación administrativa:** No existe login de empleados ni roles internos en este repositorio.
- **Sesión de Cliente (ligera):** Opcional para desbloquear precios/checkout; autocompleta nombre, RIF (`V-`/`J-`/`E-`/`G-`, mínimo 5 dígitos) y teléfono (`04XX-XXXXXXX` con guion automático vía `formatPhoneWithHyphen()`).
- **Acceso a Supabase:** Usa la clave pública `publishable`/anon en `_getCRMClient()` limitada funcionalmente en el código a `configuracion`, `productos` (solo lectura) y `clientes` (lectura/upsert de ficha cliente). Nunca accede a tablas operativas del ERP (`ventas`, `turnos_caja`, `compras`, `egresos`, `pedidos_mostrador`).

---

## 6. Architectural Invariants (Do / Don't)

### DO
- **Respetar el orden de `<script>`** en `catalog.html` (`supabase-js` → `productos.js` → `logica-index.js`) y no usar `import`/`export` ES modules sin bundler.
- **Mantener `js/productos.js` sincronizado** con `NOVA-RefriMotors-WebPage/js/productos.js`, preservando el esquema de `variants` y rutas exactas `.webp` (sensibles a mayúsculas/minúsculas en Linux).
- **Ocultar productos inhabilitados** (`_isCatalogProductDisabled()`) en grilla, filtros, QuickView, carrito y restauración por hash URL.
- **Escapar HTML dinámico** con `_escapeHtml()` en tarjetas, especificaciones, banners de cliente y carrito.
- **Mantener consistencia de navegación y footer** (incluyendo RIF `J-50440199-4` y enlaces legales) entre `index.html`, `catalog.html`, `politica-privacidad.html` y `terminos-condiciones.html`.

### DON'T
- **NO exponer lógica del ERP**, reportes internos ni consultas a tablas privadas (`ventas`, `turnos_caja`, `compras`, `egresos`, `pedidos_mostrador`) en este repositorio público.
- **NO hardcodear anchos fijos de slide** en `logica-carrusel.js` (usar `_getSlideStep()` / `_stepForTrack()`) ni crear listeners globales por tarjeta en bucles.
- **NO leer completos** `js/productos.js`, `promo.html`, `index.html` o `js/logica-index.js`, ni listar el directorio `productos/`.
