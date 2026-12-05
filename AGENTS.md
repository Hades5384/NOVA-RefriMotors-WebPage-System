# AGENTS.md — NOVA-RefriMotors (Web Pública y Catálogo)

Este archivo define las reglas operativas obligatorias para cualquier agente de IA que trabaje en este repositorio (`NOVA-RefriMotors-WebPage-System`). El objetivo es **maximizar la precisión con el mínimo consumo de tokens**.

---

## 1. Mapa del Proyecto (Contexto Base)

- `ARCHITECTURE.md`: **Fuente de verdad estructural.** Léelo primero para entender entradas HTML, flujo de datos con Supabase (`configuracion`, `productos`, `clientes`) e invariantes.
- `js/productos.js` (~376 KB, ~5,846 líneas): **Archivo más pesado.** Catálogo base semilla (`var products = [...]`). **PROHIBIDO leerlo completo.**
- `promo.html` (~145 KB, ~3,696 líneas): Suite/estudio interno de motion graphics (no enlazado como página de catálogo). **PROHIBIDO leerlo completo.**
- `index.html` (~99 KB, ~1,071 líneas): Landing principal con carrusel de marcas destacadas. **PROHIBIDO leerlo completo.**
- `catalog.html` (~30 KB, ~429 líneas) + `js/logica-index.js` (1,626 líneas): Catálogo público, vista rápida, carrito WhatsApp y sincronización con Supabase.
- `js/logica-carrusel.js` (349 líneas): Interactividad del carrusel en `index.html`.
- `css/`: Hojas modulares (`base.css`, `catalogo.css`, `quickview.css`, `carrito.css`, `estilos-carrusel.css`, `alertas.css`).
- `politica-privacidad.html` y `terminos-condiciones.html`: Páginas legales estáticas. Solo abrir si la tarea las menciona explícitamente.
- `productos/` (~700 archivos `.webp`): Imágenes del catálogo por SKU. **PROHIBIDO listar o escanear este directorio.**

---

## 2. Reglas Críticas de Optimización de Tokens

1. **Cero lecturas completas de archivos grandes (`js/productos.js`, `promo.html`, `index.html`, `js/logica-index.js`):**
   - Nunca cargues estos archivos completos en contexto.
   - Usa búsqueda dirigida (`Select-String` en PowerShell o la herramienta de búsqueda) para localizar el ID, clase, sección o función exacta.
   - Lee únicamente un rango acotado alrededor de la coincidencia (máximo ±50 líneas).
2. **Exclusión estricta de `productos/`:**
   - No ejecutes `ls`, `Get-ChildItem`, `find`, `tree` ni búsquedas globales sobre `productos/`.
   - Verifica imágenes únicamente por ruta exacta (ej. `productos/SKU.webp`).
   * **Atención a mayúsculas/minúsculas:** Existen archivos en minúsculas (ej. `fil001.webp`, `lvt113.webp`) y en mayúsculas. Respeta el nombre exacto para evitar imágenes rotas en servidores Linux.
3. **Aislamiento de páginas y componentes compartidos:**
   - No leas `politica-privacidad.html` ni `terminos-condiciones.html` salvo que el usuario pida cambios legales o de navegación global (header/footer).
   - Si un cambio afecta navbar, footer o botones de contacto, verifica consistencia en `index.html`, `catalog.html`, `politica-privacidad.html` y `terminos-condiciones.html`.
4. **Ediciones quirúrgicas:**
   - Aplica siempre reemplazos parciales/diffs exactos.
   - Nunca reescribas bloques enteros ni regeneres un HTML/JS completo por un ajuste puntual.

---

## 3. Protocolo por Tipo de Modelo y Nivel de Razonamiento

### A. Modelos Rápidos / Razonamiento Bajo (Flash, Mini, Haiku)
- **Uso ideal:** Cambios de textos, ajustes de CSS, responsive menor, enlaces y metadatos.
- **Directiva:** Ir directo al grano. Localizar con búsqueda exacta, aplicar el diff mínimo y reportar el cambio en 1-3 líneas.

### B. Modelos Estándar / Razonamiento Medio (Pro, Sonnet)
- **Uso ideal:** Filtros/búsqueda en `catalog.html`, lógica JS de carrito/CRM en `js/logica-index.js`, carrusel y sincronización de header/footer entre páginas.
- **Directiva:** Verificar primero `ARCHITECTURE.md` y dónde se repite el componente. Presentar un plan breve (máx. 4 viñetas) solo si el cambio toca más de 2 archivos; de lo contrario, ejecutar directamente.

### C. Modelos de Alto Razonamiento (Thinking / Opus / o-series)
- **Uso ideal:** Core Web Vitals, bugs de estado/sincronización con Supabase, filtrado de variantes o refactorización estructural.
- **Directiva:** Diagnosticar causa raíz antes de editar. Mantener la respuesta final concisa: causa en 2-3 líneas + cambio quirúrgico + verificación.

---

## 4. Reglas de Web Pública y Mantenimiento

- **Rendimiento y UX móvil:** Prioriza diseño responsive, carga diferida (`loading="lazy"`) en imágenes de `productos/` y evitar bloqueos de renderizado.
- **Integridad de marca y conversión:** No rompas enlaces de contacto (WhatsApp, redes, botones CTA), RIF oficial (`J-50440199-4`) ni etiquetas SEO (`<title>`, `<meta description>`).
- **Sin dependencias ocultas:** No agregues librerías externas ni CDNs sin aprobación explícita (solo `@supabase/supabase-js@2` en `catalog.html`).
- **Frontera con el ERP:** No introduzcas lógica administrativa interna, costos de reposición visibles sin autorización ni consultas a tablas privadas del ERP (`ventas`, `turnos_caja`, `compras`, `egresos`).

---

## 5. Formato de Respuesta Obligatorio

- Responde siempre en **español**, de forma directa y técnica.
- No repitas código que no haya cambiado.
- Al finalizar una tarea, resume en máximo 3 líneas:
  1. Qué se modificó (archivo y sección/líneas).
  2. Cómo verificarlo rápidamente en navegador (desktop/móvil).
  3. Riesgos o páginas adicionales que requieran sincronización (solo si aplica).
