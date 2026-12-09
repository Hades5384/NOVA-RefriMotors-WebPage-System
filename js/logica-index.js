// ==========================================
// 1. CONFIGURACIÓN DEL SISTEMA Y SESIÓN
// ==========================================
let TASA_BCV = 922.56;
const NUMERO_WHATSAPP = "584246192394";

function _escapeHtml(str) {
    return String(str == null ? '' : str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

function _formatPhoneDigits(raw) {
    let digits = String(raw || '').replace(/\D/g, '');
    if (digits.startsWith('58') && digits.length >= 12) {
        digits = '0' + digits.slice(2);
    }
    digits = digits.slice(0, 11);
    if (digits.length > 4) return digits.slice(0, 4) + '-' + digits.slice(4);
    return digits;
}

function formatPhoneWithHyphen(inputEl, evt) {
    if (!inputEl) return;
    let digits = String(inputEl.value || '').replace(/\D/g, '');
    if (digits.startsWith('58') && digits.length >= 12) digits = '0' + digits.slice(2);
    digits = digits.slice(0, 11);
    const isDeleting = evt && evt.inputType && evt.inputType.startsWith('delete');
    if (digits.length > 4) {
        inputEl.value = digits.slice(0, 4) + '-' + digits.slice(4);
    } else if (digits.length === 4 && !isDeleting) {
        inputEl.value = digits + '-';
    } else {
        inputEl.value = digits;
    }
}

function _splitRif(rawRif) {
    const clean = String(rawRif || '').trim().toUpperCase();
    const match = clean.match(/^([VJEG])[\s-]*(.+)$/);
    if (match) {
        return { prefix: match[1] + '-', digits: match[2].replace(/\D/g, '') };
    }
    return { prefix: 'V-', digits: clean.replace(/\D/g, '') };
}

function _generateUniqueClientId() {
    return 'CLI-' + Date.now().toString(36).toUpperCase().slice(-5) + '-' + Math.random().toString(36).slice(2, 5).toUpperCase();
}

let PORCENTAJE_UTILIDAD = 1.30;
let PORCENTAJE_IVA = 1.16;
let TASA_INTERNA = 1150;

const SUPABASE_CRM_URL = "https://krsahhdkxfeehyernwmf.supabase.co";
const SUPABASE_CRM_KEY = "sb_publishable_4dLnKHj89ri1Z9qV0JE3mw_nRGLhxbE";

let _crmClient = null;
function _getCRMClient() {
    if (_crmClient) return _crmClient;
    if (typeof window.supabase !== 'undefined' && window.supabase.createClient) {
        _crmClient = window.supabase.createClient(SUPABASE_CRM_URL, SUPABASE_CRM_KEY);
    }
    return _crmClient;
}

const _cloudDisabledIds = new Set();
const _cloudProductOverrides = new Map();
let _pendingUnlockTargetId = null;

function _isCatalogProductDisabled(prod) {
    if (!prod) return true;
    if (prod.inhabilitado || prod.activo === false || !prod.name || String(prod.name).trim() === '') return true;
    if (prod.variants && Array.isArray(prod.variants) && prod.variants.length > 0) {
        return prod.variants.every(v => _cloudDisabledIds.has(v.id) || v.inhabilitado || v.activo === false);
    }
    return _cloudDisabledIds.has(prod.id);
}

function _applyCloudOverrideToCatalog() {
    if (typeof products === 'undefined' || !Array.isArray(products)) return;
    const knownIds = new Set();
    const productsById = new Map();

    products.forEach(p => {
        if (!p || !p.id) return;
        productsById.set(p.id, p);
        if (p.variants && Array.isArray(p.variants)) {
            p.variants.forEach(v => {
                if (!v || !v.id) return;
                knownIds.add(v.id);
                const ov = _cloudProductOverrides.get(v.id);
                if (ov) {
                    if (ov.nombre) v.name = ov.nombre;
                    if (typeof ov.costo_compra === 'number' && ov.costo_compra >= 0) v.costoCompra = ov.costo_compra;
                    if (typeof ov.porcentaje_utilidad === 'number') v.porcentajeUtilidad = ov.porcentaje_utilidad;
                    if (typeof ov.iva === 'number') v.iva = ov.iva;
                    if (ov.oferta !== undefined) v.oferta = ov.oferta;
                    if (typeof ov.precio_novacliente === 'number' && ov.precio_novacliente > 0) v.precioNovaClienteUSD = ov.precio_novacliente;
                    if (ov.descripcion) v.desc = ov.descripcion;
                    v.inhabilitado = !!ov.disabled;
                    v.activo = !ov.disabled;
                }
            });
            const activeVars = p.variants.filter(v => !v.inhabilitado && v.activo !== false);
            if (activeVars.length > 0) {
                const first = activeVars[0];
                if (typeof first.costoCompra === 'number') p.costoCompra = first.costoCompra;
                if (typeof first.porcentajeUtilidad === 'number') p.porcentajeUtilidad = first.porcentajeUtilidad;
                if (typeof first.iva === 'number') p.iva = first.iva;
                if (first.oferta !== undefined) p.oferta = first.oferta;
            }
        } else {
            knownIds.add(p.id);
            const ov = _cloudProductOverrides.get(p.id);
            if (ov) {
                if (ov.nombre) p.name = ov.nombre;
                if (typeof ov.costo_compra === 'number' && ov.costo_compra >= 0) p.costoCompra = ov.costo_compra;
                if (ov.categoria) p.category = ov.categoria;
                if (ov.modelo) p.model = ov.modelo;
                if (ov.descripcion) p.desc = ov.descripcion;
                if (typeof ov.porcentaje_utilidad === 'number') p.porcentajeUtilidad = ov.porcentaje_utilidad;
                if (typeof ov.iva === 'number') p.iva = ov.iva;
                if (ov.oferta !== undefined) p.oferta = ov.oferta;
                if (typeof ov.precio_novacliente === 'number' && ov.precio_novacliente > 0) p.precioNovaClienteUSD = ov.precio_novacliente;
                if (Array.isArray(ov.imagenes) && ov.imagenes.length > 0) p.images = ov.imagenes;
                p.inhabilitado = !!ov.disabled;
                p.activo = !ov.disabled;
            }
        }
    });

    // Inyectar productos nuevos creados en el ERP desde Supabase (sin requerir editar productos.js)
    _cloudProductOverrides.forEach((ov, sku) => {
        if (knownIds.has(sku) || ov.disabled || !ov.nombre) return;
        const parentProd = ov.parent_id ? productsById.get(ov.parent_id) : null;
        if (parentProd && Array.isArray(parentProd.variants)) {
            parentProd.variants.push({
                id: sku,
                name: ov.nombre,
                costoCompra: ov.costo_compra || 0,
                porcentajeUtilidad: ov.porcentaje_utilidad,
                iva: ov.iva,
                oferta: ov.oferta || null,
                precioNovaClienteUSD: ov.precio_novacliente || 0,
                inhabilitado: false,
                activo: true
            });
            knownIds.add(sku);
        } else {
            const relImgs = (Array.isArray(ov.imagenes) && ov.imagenes.length > 0)
                ? ov.imagenes
                : [`productos/${sku}.webp`];
            const newProd = {
                id: sku,
                name: ov.nombre,
                category: ov.categoria || 'General',
                model: ov.modelo || '',
                desc: ov.descripcion || '',
                costoCompra: ov.costo_compra || 0,
                porcentajeUtilidad: ov.porcentaje_utilidad,
                iva: ov.iva,
                oferta: ov.oferta || null,
                precioNovaClienteUSD: ov.precio_novacliente || 0,
                images: relImgs,
                specs: {},
                inhabilitado: false,
                activo: true
            };
            products.push(newProd);
            productsById.set(sku, newProd);
            knownIds.add(sku);
        }
    });
}

// Estado de sincronización inicial y Realtime
let _isInitialCloudSyncPending = Boolean(
    typeof document !== 'undefined' &&
    document.getElementById('products-container') &&
    _getCRMClient()
);
let _isSyncingCloud = false;
let _catalogRealtimeChannel = null;
let _lastCloudSyncAt = 0;

// Función para sincronizar la visualización de la tasa BCV en cabecera y carrito
function updateBcvDisplays() {
    const elHeader = document.getElementById('bcv-display');
    const elCart = document.getElementById('cart-bcv-display');
    if (_isInitialCloudSyncPending) {
        if (elHeader) {
            elHeader.classList.add('bcv-skeleton');
            elHeader.innerText = 'Cargando...';
        }
        if (elCart) {
            elCart.classList.add('bcv-skeleton');
            elCart.innerText = 'Cargando...';
        }
        return;
    }
    const formatted = `Bs. ${TASA_BCV.toFixed(2)}`;
    if (elHeader) {
        elHeader.classList.remove('bcv-skeleton');
        elHeader.innerText = formatted;
    }
    if (elCart) {
        elCart.classList.remove('bcv-skeleton');
        elCart.innerText = formatted;
    }
}

function renderCatalogSkeleton(count = 12) {
    const container = document.getElementById('products-container');
    if (!container) return;
    container.setAttribute('aria-busy', 'true');
    const n = Math.max(4, Math.min(count, 16));
    let html = '';
    for (let i = 0; i < n; i++) {
        html += `
            <div class="product-card skeleton-card" aria-hidden="true">
                <div class="skeleton-box skeleton-img"></div>
                <div class="skeleton-box skeleton-code"></div>
                <div class="skeleton-box skeleton-title"></div>
                <div class="skeleton-box skeleton-title-short"></div>
                <div class="skeleton-price-wrap">
                    <div class="skeleton-box skeleton-price"></div>
                    <div class="skeleton-box skeleton-subprice"></div>
                </div>
                <div class="skeleton-box skeleton-btn"></div>
            </div>
        `;
    }
    container.innerHTML = html;
}

function _applyConfigRow(data) {
    if (!data || typeof data !== 'object') return false;
    let changed = false;
    const bcv = parseFloat(data.tasa_bcv);
    if (!isNaN(bcv) && bcv > 0 && Math.abs(bcv - TASA_BCV) > 0.001) {
        TASA_BCV = bcv;
        changed = true;
    }
    const interna = parseFloat(data.tasa_interna);
    if (!isNaN(interna) && interna > 0 && Math.abs(interna - TASA_INTERNA) > 0.001) {
        TASA_INTERNA = interna;
        changed = true;
    }
    const util = parseFloat(data.porcentaje_utilidad);
    if (!isNaN(util) && util > 0) {
        const normUtil = util >= 1 ? util : (1 + util);
        if (Math.abs(normUtil - PORCENTAJE_UTILIDAD) > 0.0001) {
            PORCENTAJE_UTILIDAD = normUtil;
            changed = true;
        }
    }
    const iva = parseFloat(data.porcentaje_iva);
    if (!isNaN(iva) && iva >= 0) {
        const normIva = iva >= 1 ? iva : (1 + iva);
        if (Math.abs(normIva - PORCENTAJE_IVA) > 0.0001) {
            PORCENTAJE_IVA = normIva;
            changed = true;
        }
    }
    return changed;
}

function _applyProductRow(r) {
    if (!r || !r.id) return;
    const specs = (r.specs && typeof r.specs === 'object') ? r.specs : {};
    const isDis = r.activo === false || specs.inhabilitado === true || !r.nombre || String(r.nombre).trim() === '';
    if (isDis) _cloudDisabledIds.add(r.id);
    else _cloudDisabledIds.delete(r.id);
    const imgs = Array.isArray(r.imagenes) ? r.imagenes.filter(x => typeof x === 'string' && !x.startsWith('data:')) : [];
    _cloudProductOverrides.set(r.id, {
        parent_id: r.parent_id || null,
        nombre: r.nombre || '',
        categoria: r.categoria || '',
        modelo: r.modelo || '',
        descripcion: r.descripcion || '',
        costo_compra: parseFloat(r.costo_compra) || 0,
        precio_novacliente: parseFloat(r.precio_novacliente) || 0,
        porcentaje_utilidad: (typeof specs.porcentaje_utilidad === 'number') ? specs.porcentaje_utilidad : undefined,
        iva: (typeof specs.iva === 'number') ? specs.iva : undefined,
        oferta: specs.oferta || null,
        imagenes: imgs,
        disabled: isDis
    });
}

function _refreshCatalogViewsAfterSync() {
    updateBcvDisplays();
    if (document.getElementById('products-container')) filterProducts();
    if (document.getElementById('cart-items')) updateCartUI();
    if (currentViewedProduct && document.getElementById('quickViewModal')?.classList.contains('active')) {
        if (_isCatalogProductDisabled(currentViewedProduct)) closeQuickView();
        else updateQuickViewPrices();
    }
}

// Sincronizar tasa BCV, márgenes y estado de productos desde Supabase si hay conexión
async function syncCloudSettings(options = {}) {
    const { isInitial = false } = options;
    if (_isSyncingCloud) return;
    _isSyncingCloud = true;
    let needsRerender = isInitial;

    try {
        const client = _getCRMClient();
        if (!client) return;

        const { data, error } = await client.from('configuracion').select('tasa_bcv,tasa_interna,porcentaje_utilidad,porcentaje_iva').eq('id', 'default').maybeSingle();
        if (error) console.warn('[Catálogo Web] Aviso leyendo configuración:', error.message);
        if (data && _applyConfigRow(data)) {
            needsRerender = true;
        }

        // Sincronizar productos completos y precios actualizados desde Supabase (rutas de imagen ligeras, 0 binarios)
        let from = 0;
        const pageSize = 1000;
        while (true) {
            const { data: prodRows, error: prodErr } = await client
                .from('productos')
                .select('id, parent_id, nombre, categoria, modelo, descripcion, costo_compra, precio_novacliente, imagenes, specs, activo')
                .range(from, from + pageSize - 1);
            if (prodErr || !Array.isArray(prodRows) || prodRows.length === 0) break;
            prodRows.forEach(_applyProductRow);
            needsRerender = true;
            if (prodRows.length < pageSize) break;
            from += pageSize;
        }
        _applyCloudOverrideToCatalog();
        _lastCloudSyncAt = Date.now();
    } catch (e) {
        console.warn('[Catálogo Web] Sin sincronización en la nube (modo offline):', e);
    } finally {
        _isSyncingCloud = false;
        if (isInitial) _isInitialCloudSyncPending = false;
        if (needsRerender) _refreshCatalogViewsAfterSync();
        else updateBcvDisplays();
    }
}

function initCatalogRealtime() {
    const client = _getCRMClient();
    if (!client || typeof client.channel !== 'function' || _catalogRealtimeChannel) return;

    try {
        _catalogRealtimeChannel = client
            .channel('nova-catalog-realtime')
            .on('postgres_changes', { event: '*', schema: 'public', table: 'configuracion' }, (payload) => {
                const row = payload && payload.new;
                if (row && _applyConfigRow(row)) {
                    _lastCloudSyncAt = Date.now();
                    _refreshCatalogViewsAfterSync();
                }
            })
            .on('postgres_changes', { event: '*', schema: 'public', table: 'productos' }, (payload) => {
                if (!payload) return;
                if (payload.eventType === 'DELETE' && payload.old && payload.old.id) {
                    _cloudDisabledIds.add(payload.old.id);
                    _cloudProductOverrides.delete(payload.old.id);
                } else if (payload.new && payload.new.id) {
                    _applyProductRow(payload.new);
                }
                _applyCloudOverrideToCatalog();
                _lastCloudSyncAt = Date.now();
                _refreshCatalogViewsAfterSync();
            })
            .subscribe();
    } catch (rtErr) {
        console.warn('[Catálogo Web] Realtime no disponible:', rtErr);
    }

    if (typeof document !== 'undefined') {
        document.addEventListener('visibilitychange', () => {
            if (!document.hidden && (Date.now() - _lastCloudSyncAt > 15000)) {
                syncCloudSettings({ isInitial: false });
            }
        });
    }
}

// Fail-safe por si la red móvil demora demasiado: mostrar catálogo local tras 4.5s
if (_isInitialCloudSyncPending) {
    setTimeout(() => {
        if (_isInitialCloudSyncPending) {
            _isInitialCloudSyncPending = false;
            _refreshCatalogViewsAfterSync();
        }
    }, 4500);
}

// Mostrar tasa BCV (o estado skeleton mientras sincroniza) al inicio
updateBcvDisplays();
syncCloudSettings({ isInitial: true });
initCatalogRealtime();

// --- GESTIÓN DE SESIÓN DE CLIENTES Y ACCESO A PRECIOS ---
function getCustomerSession() {
    try {
        const raw = localStorage.getItem('nova_customer_session') || localStorage.getItem('nova_cliente_sesion');
        if (!raw) return null;
        const parsed = JSON.parse(raw);
        if (parsed && (parsed.nombre || parsed.name)) return parsed;
    } catch (e) { }
    return null;
}

function getLastCustomerInfo() {
    try {
        const raw = localStorage.getItem('nova_last_client_info');
        if (raw) return JSON.parse(raw);
    } catch (e) { }
    return null;
}

function hasCustomerSession() {
    return !!getCustomerSession();
}

function _populateClientFormFields({ nameEl, rifTypeEl, rifNumEl, phoneEl }, data, forceOverwrite = false) {
    if (!data) return;
    if (nameEl && (forceOverwrite || !nameEl.value.trim()) && (data.nombre || data.name)) {
        nameEl.value = data.nombre || data.name;
    }
    if (data.rif) {
        const { prefix, digits } = _splitRif(data.rif);
        if (rifTypeEl && (forceOverwrite || !rifNumEl || !rifNumEl.value.trim())) {
            rifTypeEl.value = prefix;
        }
        if (rifNumEl && (forceOverwrite || !rifNumEl.value.trim()) && digits) {
            rifNumEl.value = digits;
        }
    }
    if (phoneEl && (forceOverwrite || !phoneEl.value.trim()) && (data.telefono || data.phone)) {
        phoneEl.value = _formatPhoneDigits(data.telefono || data.phone);
    }
}

async function lookupClientInCloudByRif(rifPrefix, rifDigits, targetForm = 'register') {
    const cleanDigits = String(rifDigits || '').replace(/\D/g, '');
    if (cleanDigits.length < 5) return null;
    const client = _getCRMClient();
    if (!client) return null;
    const prefix = String(rifPrefix || 'V-').toUpperCase().replace(/-?$/, '-');
    const candidates = [`${prefix}${cleanDigits}`, `${prefix.replace('-', '')}${cleanDigits}`];
    try {
        const { data } = await client
            .from('clientes')
            .select('id,nombre,rif,telefono')
            .in('rif', candidates)
            .limit(1);
        if (data && data.length > 0) {
            const match = data[0];
            if (targetForm === 'cart') {
                _populateClientFormFields({
                    nameEl: document.getElementById('customerName'),
                    rifTypeEl: document.getElementById('customerRifType'),
                    rifNumEl: document.getElementById('customerRifNum'),
                    phoneEl: document.getElementById('customerPhone')
                }, match, false);
            } else {
                _populateClientFormFields({
                    nameEl: document.getElementById('clientFullName'),
                    rifTypeEl: document.getElementById('clientRifType'),
                    rifNumEl: document.getElementById('clientRifNum'),
                    phoneEl: document.getElementById('clientPhone')
                }, match, false);
            }
            return match;
        }
    } catch (e) {
        console.warn('[CRM Lookup] Error consultando cliente:', e);
    }
    return null;
}

async function _upsertCustomerInCloud(clientData, sourceNote) {
    const client = _getCRMClient();
    if (!client) return false;
    try {
        const { prefix, digits } = _splitRif(clientData.rif);
        const candidates = [`${prefix}${digits}`, `${prefix.replace('-', '')}${digits}`];
        const { data: rows } = await client
            .from('clientes')
            .select('id')
            .in('rif', candidates)
            .limit(1);
        if (rows && rows.length > 0 && rows[0].id) {
            await client.from('clientes').update({
                nombre: clientData.nombre,
                rif: clientData.rif,
                telefono: clientData.telefono,
                notas: sourceNote
            }).eq('id', rows[0].id);
            return rows[0].id;
        }
        await client.from('clientes').insert([{
            id: clientData.id,
            nombre: clientData.nombre,
            rif: clientData.rif,
            telefono: clientData.telefono,
            tipo: 'cliente',
            notas: sourceNote
        }]);
        return clientData.id;
    } catch (dbErr) {
        console.warn('[Supabase CRM] Error sincronizando cliente:', dbErr);
        return false;
    }
}

function updateClientSessionPill() {
    const container = document.getElementById('clientSessionPill');
    if (!container) return;
    const session = getCustomerSession();
    if (session) {
        const firstName = (session.nombre || session.name || '').trim().split(' ')[0] || 'Cliente';
        container.innerHTML = `
            <button class="client-pill-btn" onclick="openClientProfileModal()" title="Sesión activa: ${_escapeHtml(session.nombre)} (${_escapeHtml(session.rif)})">
                <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path><circle cx="12" cy="7" r="4"></circle></svg>
                <span>${_escapeHtml(firstName)}</span>
            </button>
        `;
    } else {
        container.innerHTML = `
            <button class="client-pill-btn unauth" onclick="openClientRegisterModal()" title="Acceder o Registrarse">
                <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path><circle cx="12" cy="7" r="4"></circle></svg>
                <span>Acceder</span>
            </button>
        `;
    }
}

function openClientRegisterModal(targetProductId = null) {
    _pendingUnlockTargetId = targetProductId;
    const modal = document.getElementById('clientRegisterModal');
    if (modal) {
        const data = getCustomerSession() || getLastCustomerInfo();
        const nameInput = document.getElementById('clientFullName');
        _populateClientFormFields({
            nameEl: nameInput,
            rifTypeEl: document.getElementById('clientRifType'),
            rifNumEl: document.getElementById('clientRifNum'),
            phoneEl: document.getElementById('clientPhone')
        }, data, false);

        modal.classList.add('active');
        if (nameInput) setTimeout(() => nameInput.focus(), 150);
    }
}

function closeClientRegisterModal(e) {
    if (e && e.target && e.target !== e.currentTarget && !e.target.classList.contains('client-modal-close')) {
        return;
    }
    const modal = document.getElementById('clientRegisterModal');
    if (modal) modal.classList.remove('active');
}

function openClientProfileModal() {
    const session = getCustomerSession();
    if (!session) {
        openClientRegisterModal();
        return;
    }
    const modal = document.getElementById('clientProfileModal');
    if (!modal) return;

    const nameEl = document.getElementById('profileModalName');
    const rifEl = document.getElementById('profileModalRif');
    const phoneEl = document.getElementById('profileModalPhone');

    if (nameEl) nameEl.innerText = session.nombre || 'Mi Perfil';
    if (rifEl) rifEl.innerText = session.rif || '-';
    if (phoneEl) phoneEl.innerText = session.telefono || '-';

    modal.classList.add('active');
}

function closeClientProfileModal(e) {
    if (e && e.target && e.target !== e.currentTarget && !e.target.classList.contains('client-modal-close')) {
        return;
    }
    const modal = document.getElementById('clientProfileModal');
    if (modal) modal.classList.remove('active');
}

function editCustomerData() {
    closeClientProfileModal();
    const session = getCustomerSession();
    openClientRegisterModal();
    if (session) {
        _populateClientFormFields({
            nameEl: document.getElementById('clientFullName'),
            rifTypeEl: document.getElementById('clientRifType'),
            rifNumEl: document.getElementById('clientRifNum'),
            phoneEl: document.getElementById('clientPhone')
        }, session, true);
    }
}

function logoutCustomerSession() {
    closeClientProfileModal();
    localStorage.removeItem('nova_customer_session');
    localStorage.removeItem('nova_cliente_sesion');
    ['clientFullName', 'clientRifNum', 'clientPhone', 'customerName', 'customerRifNum', 'customerPhone'].forEach(fid => {
        const el = document.getElementById(fid);
        if (el) el.value = '';
    });
    updateClientSessionPill();
    filterProducts();
    updateCartUI();
    showNovaAlert({
        title: "Sesión Cerrada",
        message: "Has cerrado sesión correctamente. Los precios se han bloqueado hasta tu próximo ingreso.",
        type: "info"
    });
}

async function submitClientRegister(e) {
    if (e && e.preventDefault) e.preventDefault();
    const nameInput = document.getElementById('clientFullName');
    const rifTypeInput = document.getElementById('clientRifType');
    const rifNumInput = document.getElementById('clientRifNum');
    const phoneInput = document.getElementById('clientPhone');

    const fullName = nameInput ? nameInput.value.trim() : '';
    const rifPrefix = rifTypeInput ? rifTypeInput.value : 'V-';
    const rifNumber = rifNumInput ? rifNumInput.value.replace(/\D/g, '') : '';
    const fullRif = (rifPrefix + rifNumber).toUpperCase();
    const phone = _formatPhoneDigits(phoneInput ? phoneInput.value : '');
    const phoneDigits = phone.replace(/\D/g, '');
    if (phoneInput && phone) phoneInput.value = phone;

    if (!fullName || rifNumber.length < 5 || phoneDigits.length < 7) {
        showNovaAlert({
            title: "Datos Incompletos",
            message: "Por favor, completa tu Nombre y Apellido, Cédula/RIF (mínimo 5 dígitos) y Teléfono válido.",
            type: "warning"
        });
        return;
    }

    const existingSess = getCustomerSession();
    const clientData = {
        id: (existingSess && existingSess.id) ? existingSess.id : _generateUniqueClientId(),
        nombre: fullName,
        rif: fullRif,
        telefono: phone,
        tipo: 'cliente',
        timestamp: Date.now()
    };
    localStorage.setItem('nova_customer_session', JSON.stringify(clientData));
    localStorage.setItem('nova_cliente_sesion', JSON.stringify(clientData));
    localStorage.setItem('nova_last_client_info', JSON.stringify(clientData));

    // Prellenar todos los campos del carrito (incluyendo tipo y número de RIF)
    _populateClientFormFields({
        nameEl: document.getElementById('customerName'),
        rifTypeEl: document.getElementById('customerRifType'),
        rifNumEl: document.getElementById('customerRifNum'),
        phoneEl: document.getElementById('customerPhone')
    }, clientData, true);

    // Sincronizar con Supabase CRM antes de abrir enlaces externos
    await _upsertCustomerInCloud(clientData, 'Registrado / Actualizado desde Catálogo Web Oficial');

    const waMsgText = `¡Hola NOVA RefriMotors! Acabo de ingresar a su catálogo web y deseo consultar repuestos y precios:\n\n👤 *Nombre:* ${fullName}\n🪪 *Cédula/RIF:* ${fullRif}\n📱 *Teléfono:* ${phone}\n\nQuedo atento a su asesoría técnica.`;
    const waUrl = `https://wa.me/${NUMERO_WHATSAPP}?text=${encodeURIComponent(waMsgText)}`;
    window.open(waUrl, '_blank', 'noopener,noreferrer');

    const modal = document.getElementById('clientRegisterModal');
    if (modal) modal.classList.remove('active');

    updateClientSessionPill();
    filterProducts();
    updateCartUI();

    showNovaAlert({
        title: "¡Bienvenido a NOVA!",
        message: `Hola <b>${_escapeHtml(fullName)}</b>. Ya puedes consultar todo nuestro catálogo con precios actualizados a tasa oficial BCV.`,
        type: "success"
    });

    if (_pendingUnlockTargetId) {
        const targetId = _pendingUnlockTargetId;
        _pendingUnlockTargetId = null;
        setTimeout(() => {
            openQuickView(targetId);
        }, 350);
    }
}

// ============================================================================
// 2. BASE DE DATOS DE PRODUCTOS CARGADA DESDE productos.js
// (Ver productos.js para agregar, editar o revisar inventario de repuestos)
// ============================================================================
// ==========================================
// 3. VARIABLES GLOBALES Y PAGINACIÓN
// ==========================================
let currentCategory = 'Todos';
let cart = [];
let currentPage = 1;
const itemsPerPage = 20;

let _searchDebounceTimer = null;
function debouncedSearch() {
    clearTimeout(_searchDebounceTimer);
    _searchDebounceTimer = setTimeout(() => {
        currentPage = 1;
        filterProducts();
        updateHash();
    }, 180);
}

function handleSearchKey(event) {
    if (event.key === 'Enter') {
        clearTimeout(_searchDebounceTimer);
        currentPage = 1;
        filterProducts();
        updateHash();
    } else {
        debouncedSearch();
    }
}

function resetPaginationAndFilter() {
    clearTimeout(_searchDebounceTimer);
    currentPage = 1;
    filterProducts();
    updateHash();
    setTimeout(updateCategoryNavState, 150);
}

function _isOfferCurrentlyActive(item) {
    if (!item || !item.oferta || !item.oferta.activa) return false;
    const now = Date.now();
    if (item.oferta.fechaInicio && now < item.oferta.fechaInicio) return false;
    if (item.oferta.fechaFin && now > item.oferta.fechaFin) return false;
    return true;
}

function calcularPrecios(prodOrCost, variantObj = null) {
    const target = variantObj || ((prodOrCost && typeof prodOrCost === 'object') ? prodOrCost : null);
    const costoCompra = target ? (parseFloat(target.costoCompra) || 0) : (parseFloat(prodOrCost) || 0);

    let utilMult = PORCENTAJE_UTILIDAD;
    if (target) {
        if (_isOfferCurrentlyActive(target)) {
            utilMult = 1 + ((parseFloat(target.oferta.utilidadOferta) || 0) / 100);
        } else if (typeof target.porcentajeUtilidad === 'number' && !isNaN(target.porcentajeUtilidad)) {
            utilMult = 1 + (target.porcentajeUtilidad / 100);
        }
    }

    let ivaMult = PORCENTAJE_IVA;
    if (target && typeof target.iva === 'number' && !isNaN(target.iva)) {
        ivaMult = 1 + (target.iva / 100);
    }

    let precioNovaClientesUSD = costoCompra * utilMult * ivaMult;
    if (costoCompra <= 0 && target && typeof target.precioNovaClienteUSD === 'number' && target.precioNovaClienteUSD > 0) {
        precioNovaClientesUSD = target.precioNovaClienteUSD;
    }

    const precioPublicoBs = precioNovaClientesUSD * TASA_INTERNA;
    const precioPublicoUSD = precioPublicoBs / TASA_BCV;
    return { novaClientesUSD: precioNovaClientesUSD, publicoBs: precioPublicoBs, publicoUSD: precioPublicoUSD };
}

function setCategory(categoryName, btnElement) {
    currentCategory = categoryName;
    document.querySelectorAll('.cat-btn').forEach(btn => btn.classList.remove('active'));
    if (btnElement && btnElement.classList) {
        btnElement.classList.add('active');
        if (typeof btnElement.scrollIntoView === 'function') {
            btnElement.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
        }
    }
    currentPage = 1;
    filterProducts();
    updateHash();
    setTimeout(updateCategoryNavState, 150);
}

function filterProducts() {
    if (_isInitialCloudSyncPending) {
        renderCatalogSkeleton(typeof itemsPerPage === 'number' ? itemsPerPage : 12);
        const pagContainer = document.getElementById('pagination-container');
        if (pagContainer) pagContainer.innerHTML = '';
        return;
    }

    const searchInput = document.getElementById('searchInput');
    const query = searchInput ? searchInput.value.toLowerCase().trim() : '';

    const filtered = products.filter(prod => {
        if (_isCatalogProductDisabled(prod)) return false;

        const matchesCategory = (currentCategory === 'Todos') || (prod.category === currentCategory);
        if (!matchesCategory) return false;

        if (!query) {
            prod._matchedVariantIndex = -1;
            return true;
        }

        const nameMatch = prod.name && prod.name.toLowerCase().includes(query);
        const idMatch = prod.id && prod.id.toLowerCase().includes(query);
        const modelMatch = prod.model && prod.model.toLowerCase().includes(query);

        if (nameMatch || idMatch || modelMatch) {
            prod._matchedVariantIndex = -1;
            return true;
        }

        if (prod.variants && prod.variants.length > 0) {
            const vi = prod.variants.findIndex(v =>
                !v.inhabilitado && v.activo !== false && !_cloudDisabledIds.has(v.id) &&
                ((v.name && v.name.toLowerCase().includes(query)) ||
                (v.id && v.id.toLowerCase().includes(query)))
            );
            if (vi !== -1) {
                prod._matchedVariantIndex = vi;
                return true;
            }
        }

        return false;
    });

    setupPagination(filtered);
    const start = (currentPage - 1) * itemsPerPage;
    const end = start + itemsPerPage;
    const paginatedItems = filtered.slice(start, end);
    renderProducts(paginatedItems);
}

function setupPagination(filteredArray) {
    const totalPages = Math.ceil(filteredArray.length / itemsPerPage);
    const container = document.getElementById('pagination-container');
    if (!container) return;

    if (totalPages <= 1) {
        container.innerHTML = '';
        return;
    }

    let html = '';
    html += '<button class="page-btn page-arrow" onclick="changePage(' + (currentPage - 1) + ')" ' + (currentPage === 1 ? 'disabled' : '') + ' aria-label="P&aacute;gina anterior">&laquo; Ant</button>';

    if (totalPages <= 7) {
        for (let i = 1; i <= totalPages; i++) {
            html += '<button class="page-btn ' + (currentPage === i ? 'active' : '') + '" onclick="changePage(' + i + ')">' + i + '</button>';
        }
    } else {
        html += '<button class="page-btn ' + (currentPage === 1 ? 'active' : '') + '" onclick="changePage(1)">1</button>';

        let start = Math.max(2, currentPage - 1);
        let end = Math.min(totalPages - 1, currentPage + 1);

        if (currentPage <= 3) {
            end = 4;
        } else if (currentPage >= totalPages - 2) {
            start = totalPages - 3;
        }

        if (start > 2) {
            html += '<span class="page-ellipsis">&hellip;</span>';
        }

        for (let i = start; i <= end; i++) {
            html += '<button class="page-btn ' + (currentPage === i ? 'active' : '') + '" onclick="changePage(' + i + ')">' + i + '</button>';
        }

        if (end < totalPages - 1) {
            html += '<span class="page-ellipsis">&hellip;</span>';
        }

        html += '<button class="page-btn ' + (currentPage === totalPages ? 'active' : '') + '" onclick="changePage(' + totalPages + ')">' + totalPages + '</button>';
    }

    html += '<button class="page-btn page-arrow" onclick="changePage(' + (currentPage + 1) + ')" ' + (currentPage === totalPages ? 'disabled' : '') + ' aria-label="P&aacute;gina siguiente">Sig &raquo;</button>';
    container.innerHTML = html;
}

function changePage(pageNumber) {
    currentPage = pageNumber;
    filterProducts();
    updateHash();
    setTimeout(updateCategoryNavState, 150);
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

// ==========================================
// 4. RENDERIZADO DE LA GRILLA DE PRODUCTOS
// ==========================================
function renderProducts(productList) {
    const container = document.getElementById('products-container');
    if (!container) return;
    container.removeAttribute('aria-busy');
    if (productList.length === 0) {
        container.innerHTML = '<p style="grid-column: 1/-1; text-align: center; color: #666;">No se encontraron repuestos con estos filtros.</p>';
        return;
    }
    const isUnlocked = hasCustomerSession();
    let htmlContent = '';
    productList.forEach(prod => {
        const precios = calcularPrecios(prod);
        const imgSrc = (prod.images && prod.images.length > 0) ? prod.images[0] : 'productos/NO_PHOTO.webp';
        const safeProdId = _escapeHtml(prod.id);
        const safeProdName = _escapeHtml(prod.name);
        const variantParam = (prod._matchedVariantIndex !== undefined && prod._matchedVariantIndex !== -1) ? `, ${prod._matchedVariantIndex}` : '';
        const onClk = `openQuickView('${safeProdId}'${variantParam})`;

        const imgTag = `<img src="${_escapeHtml(imgSrc)}" alt="${safeProdName}" width="260" height="200" loading="lazy" decoding="async" onclick="${onClk}" onerror="this.onerror=null;this.src='productos/NO_PHOTO.webp'">`;

        const priceHtml = isUnlocked
            ? `<div class="price-container" style="margin-top: auto;">
                    <div class="price-public-usd">Precio: $${precios.publicoUSD.toFixed(2)}</div>
                    <div class="price-public-bs">Ref: Bs. ${precios.publicoBs.toFixed(2)}</div>
                </div>`
            : '';
        const hasVars = prod.variants && prod.variants.some(v => !v.inhabilitado && v.activo !== false && !_cloudDisabledIds.has(v.id));
        const btnText = hasVars ? 'Ver Opciones' : 'Agregar al Pedido';
        const btnAction = hasVars ? onClk : `addToCart('${safeProdId}')`;

        htmlContent += `
            <div class="product-card">
                ${imgTag}
                <div class="product-code" onclick="${onClk}">CÓDIGO: ${safeProdId}</div>
                <div class="product-title" onclick="${onClk}">${safeProdName}</div>
                ${priceHtml}
                <button class="add-btn" onclick="${btnAction}">${btnText}</button>
            </div>
        `;
    });
    container.innerHTML = htmlContent;
}

// ==========================================
// 5. LÓGICA DE VISTA RÁPIDA (QUICK VIEW) Y VARIANTES
// ==========================================
let currentViewedProduct = null;
let currentVariantIndex = 0;

function openQuickView(productId, autoVariantIndex = -1) {
    currentViewedProduct = products.find(p => p.id === productId);
    if (!currentViewedProduct || _isCatalogProductDisabled(currentViewedProduct)) return;

    currentVariantIndex = (autoVariantIndex !== -1 && autoVariantIndex !== undefined) ? autoVariantIndex : 0;

    document.getElementById('qvCategory').innerText = currentViewedProduct.category || 'Repuestos';
    document.getElementById('qvTitle').innerText = currentViewedProduct.name || '';

    const descEl = document.getElementById('qvDesc');
    const btnEl = document.getElementById('qvReadMoreBtn');
    const safeDesc = currentViewedProduct.desc || 'Consulta especificaciones y disponibilidad con nuestro equipo.';
    descEl.innerHTML = _escapeHtml(safeDesc);
    descEl.classList.remove('expanded');
    btnEl.innerText = 'Leer más';

    const descLength = currentViewedProduct.desc ? currentViewedProduct.desc.length : 0;
    if (descLength > 130) {
        btnEl.style.display = 'inline-block';
    } else {
        btnEl.style.display = 'none';
        descEl.classList.add('expanded');
    }

    // --- MANEJO DE VARIANTES (MEDIDAS) ---
    const variantContainer = document.getElementById('qvVariantContainer');
    const variantSelect = document.getElementById('qvVariantSelect');

    if (currentViewedProduct.variants && Array.isArray(currentViewedProduct.variants)) {
        const activeIndexes = [];
        currentViewedProduct.variants.forEach((v, idx) => {
            if (!v.inhabilitado && v.activo !== false && !_cloudDisabledIds.has(v.id)) activeIndexes.push(idx);
        });
        if (!activeIndexes.includes(currentVariantIndex) && activeIndexes.length > 0) {
            currentVariantIndex = activeIndexes[0];
        }
        variantContainer.style.display = 'block';
        variantSelect.innerHTML = '';
        activeIndexes.forEach((index) => {
            const v = currentViewedProduct.variants[index];
            variantSelect.innerHTML += `<option value="${index}">${_escapeHtml(v.name)}</option>`;
        });

        variantSelect.value = currentVariantIndex;

        // Al cambiar de medida en el select, actualizamos precios, código e imagen correspondiente
        variantSelect.onchange = function () {
            currentVariantIndex = parseInt(this.value);
            updateQuickViewPrices();
            updateQuickViewVariantImage();
        };
    } else {
        variantContainer.style.display = 'none';
    }

    // Actualizamos precios (con o sin variante)
    updateQuickViewPrices();

    // Especificaciones
    const specsTable = document.getElementById('qvSpecsTable');
    specsTable.innerHTML = '';
    const specsObj = (currentViewedProduct.specs && typeof currentViewedProduct.specs === 'object') ? currentViewedProduct.specs : {};
    for (const [key, value] of Object.entries(specsObj)) {
        specsTable.innerHTML += `<tr><td>${_escapeHtml(key)}</td><td>${_escapeHtml(value)}</td></tr>`;
    }

    // Miniaturas
    const thumbContainer = document.getElementById('qvThumbnails');
    thumbContainer.innerHTML = '';
    const imagesList = (currentViewedProduct.images && currentViewedProduct.images.length > 0)
        ? currentViewedProduct.images
        : ['productos/NO_PHOTO.webp'];

    imagesList.forEach((imgUrl, idx) => {
        thumbContainer.innerHTML += `<img src="${imgUrl}" class="qv-thumb ${idx === 0 ? 'active' : ''}" onclick="changeMainImage(this.src, this)" onerror="this.style.display='none'">`;
    });

    // Actualizamos la imagen inicial del modal (según variante seleccionada o predeterminada)
    updateQuickViewVariantImage();

    // Botón Agregar al Pedido desde el Modal (siempre permite agregar sin bloquear)
    const addBtn = document.getElementById('qvAddBtn');
    addBtn.innerText = 'Agregar al Pedido';
    addBtn.onclick = function () {
        if (currentViewedProduct.variants) {
            // Si tiene variantes, agregamos el hijo específico seleccionado
            const variant = currentViewedProduct.variants[currentVariantIndex];
            const item = {
                id: variant.id,
                name: currentViewedProduct.name + " (" + variant.name + ")",
                costoCompra: variant.costoCompra,
                images: currentViewedProduct.images
            };
            addItemToCart(item);
        } else {
            // Producto normal
            addItemToCart(currentViewedProduct);
        }
        closeQuickView();
    };

    document.getElementById('quickViewModal').classList.add('active');
    openProductInHash(productId);
}

function updateQuickViewPrices() {
    let costo = currentViewedProduct.costoCompra;
    let codigo = currentViewedProduct.id;

    // Si tiene variantes, obtenemos el costo y el código de la variante seleccionada
    if (currentViewedProduct.variants) {
        costo = currentViewedProduct.variants[currentVariantIndex].costoCompra;
        codigo = currentViewedProduct.variants[currentVariantIndex].id;
    }

    document.getElementById('qvCode').innerText = `CÓDIGO: ${codigo}`;

    const isUnlocked = hasCustomerSession();
    const priceBox = document.querySelector('.qv-price-box');

    if (!isUnlocked) {
        if (priceBox) priceBox.style.display = 'none';
    } else {
        if (priceBox) priceBox.style.display = 'block';
        const selectedVariant = currentViewedProduct.variants ? currentViewedProduct.variants[currentVariantIndex] : null;
        const precios = calcularPrecios(currentViewedProduct, selectedVariant);
        document.getElementById('qvPrice').innerText = `Precio: $${precios.publicoUSD.toFixed(2)}`;
        document.getElementById('qvPriceVes').innerText = `Ref: Bs. ${precios.publicoBs.toFixed(2)}`;
        document.getElementById('qvPriceNova').innerText = `$${precios.novaClientesUSD.toFixed(2)}`;
    }
}

// Utilidades del Modal
function openZoom() {
    const currentImgSrc = document.getElementById('qvMainImg').src;
    document.getElementById('zoomImg').src = currentImgSrc;
    document.getElementById('zoomOverlay').classList.add('active');
}

function closeZoom(event) {
    if (!event || event.target.id === 'zoomOverlay' || (event.target.closest && event.target.closest('.close-zoom'))) {
        document.getElementById('zoomOverlay').classList.remove('active');
    }
}

function toggleDescription() {
    const descEl = document.getElementById('qvDesc');
    const btnEl = document.getElementById('qvReadMoreBtn');
    descEl.classList.toggle('expanded');
    if (descEl.classList.contains('expanded')) {
        btnEl.innerText = 'Ocultar descripción';
    } else {
        btnEl.innerText = 'Leer más';
    }
}

function findVariantImage(variantId) {
    if (!currentViewedProduct) return null;
    const defaultList = currentViewedProduct.images || [];
    if (!variantId) return defaultList[0] || 'productos/NO_PHOTO.webp';

    const cleanCode = variantId.trim().toUpperCase();

    // 1. Buscar en las imágenes declaradas del producto que contengan el código de la variante
    const matchedInImages = defaultList.find(imgUrl => {
        const fn = imgUrl.split('/').pop().toUpperCase().replace(/\.[^/.]+$/, "");
        return fn === cleanCode || fn.includes(cleanCode);
    });
    if (matchedInImages) return matchedInImages;

    return null;
}

function updateQuickViewVariantImage() {
    if (!currentViewedProduct) return;
    const mainImg = document.getElementById('qvMainImg');
    const defaultImg = (currentViewedProduct.images && currentViewedProduct.images.length > 0)
        ? currentViewedProduct.images[0]
        : 'productos/NO_PHOTO.webp';

    let targetImg = defaultImg;

    if (currentViewedProduct.variants && currentViewedProduct.variants[currentVariantIndex]) {
        const variant = currentViewedProduct.variants[currentVariantIndex];
        const found = findVariantImage(variant.id);
        if (found) {
            targetImg = found;
        }
    }

    // Aplicar imagen seleccionada con fallback
    mainImg.src = targetImg;
    mainImg.onerror = function () {
        this.src = defaultImg;
        this.onerror = function () { this.src = 'productos/NO_PHOTO.webp'; };
    };

    // Resaltar miniatura activa
    highlightThumbnail(targetImg);
}

function highlightThumbnail(targetSrc) {
    const thumbs = document.querySelectorAll('.qv-thumb');
    thumbs.forEach(thumb => {
        const thumbSrc = thumb.getAttribute('src');
        if (targetSrc && (targetSrc === thumbSrc || targetSrc.endsWith(thumbSrc) || thumbSrc.endsWith(targetSrc))) {
            thumb.classList.add('active');
        } else {
            thumb.classList.remove('active');
        }
    });
}

function changeMainImage(url, thumbElement) {
    const mainImg = document.getElementById('qvMainImg');
    mainImg.src = url;
    if (thumbElement) {
        document.querySelectorAll('.qv-thumb').forEach(t => t.classList.remove('active'));
        thumbElement.classList.add('active');
    } else {
        highlightThumbnail(url);
    }

    // Sincronizar select si la miniatura seleccionada coincide con una variante
    if (currentViewedProduct && currentViewedProduct.variants) {
        const fn = url.split('/').pop().toUpperCase().replace(/\.[^/.]+$/, "");
        const matchedIndex = currentViewedProduct.variants.findIndex(v => {
            const vCode = v.id.toUpperCase();
            return fn === vCode || fn.includes(vCode);
        });
        if (matchedIndex !== -1 && matchedIndex !== currentVariantIndex) {
            currentVariantIndex = matchedIndex;
            const selectEl = document.getElementById('qvVariantSelect');
            if (selectEl) selectEl.value = currentVariantIndex;
            updateQuickViewPrices();
        }
    }
}

function closeQuickView(event) {
    if (!event || event.target.id === 'quickViewModal' || (event.target.closest && event.target.closest('.close-qv'))) {
        document.getElementById('quickViewModal').classList.remove('active');
        removeProductFromHash();
    }
}

// ==========================================
// 6. CARRITO DE COMPRAS Y WHATSAPP
// ==========================================
function addToCart(productId) {
    const product = products.find(p => p.id === productId);
    if (product && !product.variants && !_isCatalogProductDisabled(product)) {
        addItemToCart(product);
    }
}

function addItemToCart(item) {
    const existingItem = cart.find(i => i.id === item.id);
    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        cart.push({ ...item, quantity: 1 });
    }
    updateCartUI();
    const cartModal = document.getElementById('cartModal');
    if (cartModal) cartModal.classList.add('active');
}

function changeQuantity(index, amount) {
    if (!cart[index]) return;
    cart[index].quantity += amount;
    if (cart[index].quantity <= 0) {
        removeFromCart(index);
    } else {
        updateCartUI();
    }
}

function updateCartUI() {
    const cartContainer = document.getElementById('cart-items');
    const cartCount = document.getElementById('cart-count');
    const cartTotalPublic = document.getElementById('cart-total-public');
    const cartTotalNova = document.getElementById('cart-total-nova');
    const cartPricesUnlocked = document.getElementById('cartPricesUnlocked');
    const cartPricesLocked = document.getElementById('cartPricesLocked');
    const cartCustomerUnauthNotice = document.getElementById('cartCustomerUnauthNotice');
    const cartCustomerAuthNotice = document.getElementById('cartCustomerAuthNotice');
    const cartCustomerInputs = document.getElementById('cartCustomerInputs');
    const cartCustomerActiveName = document.getElementById('cartCustomerActiveName');
    const cartCustomerActiveRif = document.getElementById('cartCustomerActiveRif');
    const cartSubmitBtnText = document.getElementById('cartSubmitBtnText');

    const isUnlocked = hasCustomerSession();
    let totalPublicUSD = 0;
    let totalPublicBs = 0;
    let totalNovaUSD = 0;
    let totalItems = 0;

    const syncCartCustomerBannerAndInputs = () => {
        if (isUnlocked) {
            const session = getCustomerSession();
            if (cartCustomerAuthNotice) {
                cartCustomerAuthNotice.style.display = 'flex';
                if (cartCustomerActiveName) cartCustomerActiveName.innerText = (session && session.nombre) ? session.nombre : 'Cliente';
                if (cartCustomerActiveRif) cartCustomerActiveRif.innerText = (session && session.rif) ? `(${session.rif})` : '';
            }
            if (cartCustomerUnauthNotice) cartCustomerUnauthNotice.style.display = 'none';
            if (cartCustomerInputs) cartCustomerInputs.style.display = 'none';
        } else {
            if (cartCustomerAuthNotice) cartCustomerAuthNotice.style.display = 'none';
            if (cartCustomerUnauthNotice) cartCustomerUnauthNotice.style.display = 'block';
            if (cartCustomerInputs) cartCustomerInputs.style.display = 'block';
        }
        if (cartSubmitBtnText) cartSubmitBtnText.innerText = 'Consultar Disponibilidad por WhatsApp';
        const savedData = getCustomerSession() || getLastCustomerInfo();
        _populateClientFormFields({
            nameEl: document.getElementById('customerName'),
            rifTypeEl: document.getElementById('customerRifType'),
            rifNumEl: document.getElementById('customerRifNum'),
            phoneEl: document.getElementById('customerPhone')
        }, savedData, false);
    };

    if (cart.length === 0) {
        if (cartContainer) cartContainer.innerHTML = '<p style="text-align:center; color:#999; margin-top: 20px;">Tu carrito está vacío.</p>';
        if (cartCount) cartCount.innerText = "0";
        if (cartTotalPublic) cartTotalPublic.innerText = "$0.00 (Bs. 0.00)";
        if (cartTotalNova) cartTotalNova.innerText = "$0.00";
        if (cartPricesUnlocked) cartPricesUnlocked.style.display = isUnlocked ? 'flex' : 'none';
        if (cartPricesLocked) cartPricesLocked.style.display = isUnlocked ? 'none' : 'block';
        syncCartCustomerBannerAndInputs();
        return;
    }

    let htmlContent = '';
    cart.forEach((item, index) => {
        const preciosItem = calcularPrecios(item);
        totalPublicUSD += preciosItem.publicoUSD * item.quantity;
        totalPublicBs += preciosItem.publicoBs * item.quantity;
        totalNovaUSD += preciosItem.novaClientesUSD * item.quantity;
        totalItems += item.quantity;

        let imgSource = 'productos/NO_PHOTO.webp';
        if (item.images && item.images.length > 0) {
            const cleanCode = (item.id || '').toUpperCase();
            const matchedVariant = item.images.find(imgUrl => {
                const fn = imgUrl.split('/').pop().toUpperCase().replace(/\.[^/.]+$/, "");
                return fn === cleanCode || fn.includes(cleanCode);
            });
            imgSource = matchedVariant || item.images[0];
        }

        let priceText = '';
        if (isUnlocked) {
            priceText = `<div style="font-size: 11.5px; font-weight: 700; color: #1e3a8a; margin-top: 2px;">Ref: $${(preciosItem.publicoUSD * item.quantity).toFixed(2)} <span style="font-size:10px; font-weight:500; color:#64748b;">($${preciosItem.publicoUSD.toFixed(2)} c/u)</span></div>`;
        }

        htmlContent += `
            <div class="cart-item">
                <div class="cart-item-info">
                    <img src="${_escapeHtml(imgSource)}" alt="${_escapeHtml(item.name)}" class="cart-item-img" onerror="this.onerror=null;this.src='productos/NO_PHOTO.webp'">
                    <div class="cart-item-details">
                        <span class="cart-item-code">${_escapeHtml(item.id)}</span>
                        <span class="cart-item-name">${_escapeHtml(item.name)}</span>
                        ${priceText}
                    </div>
                </div>
                <div class="cart-controls">
                    <div class="qty-controls">
                        <button class="qty-btn" onclick="changeQuantity(${index}, -1)">-</button>
                        <span>${item.quantity}</span>
                        <button class="qty-btn" onclick="changeQuantity(${index}, 1)">+</button>
                    </div>
                    <button class="del-btn" onclick="removeFromCart(${index})" title="Eliminar">
                        <svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path><line x1="10" y1="11" x2="10" y2="17"></line><line x1="14" y1="11" x2="14" y2="17"></line></svg>
                        <span>Eliminar</span>
                    </button>
                </div>
            </div>
        `;
    });

    if (cartContainer) cartContainer.innerHTML = htmlContent;
    if (cartCount) cartCount.innerText = totalItems;

    // Configuración de visualización de precios y totales
    if (isUnlocked) {
        if (cartTotalPublic) cartTotalPublic.innerText = `$${totalPublicUSD.toFixed(2)} (Bs. ${totalPublicBs.toFixed(2)})`;
        if (cartTotalNova) cartTotalNova.innerText = `$${totalNovaUSD.toFixed(2)}`;
        if (cartPricesUnlocked) cartPricesUnlocked.style.display = 'flex';
        if (cartPricesLocked) cartPricesLocked.style.display = 'none';
    } else {
        if (cartPricesUnlocked) cartPricesUnlocked.style.display = 'none';
        if (cartPricesLocked) cartPricesLocked.style.display = 'block';
    }
    syncCartCustomerBannerAndInputs();
}

function removeFromCart(index) {
    cart.splice(index, 1);
    updateCartUI();
}

function editCustomerDataFromCart() {
    const cartCustomerInputs = document.getElementById('cartCustomerInputs');
    if (cartCustomerInputs) {
        if (cartCustomerInputs.style.display === 'none') {
            cartCustomerInputs.style.display = 'block';
            const nameInput = document.getElementById('customerName');
            if (nameInput) nameInput.focus();
        } else {
            cartCustomerInputs.style.display = 'none';
        }
    }
}

function toggleCart() {
    const modal = document.getElementById('cartModal');
    if (!modal) return;
    const willOpen = !modal.classList.contains('active');
    modal.classList.toggle('active');
    if (willOpen) {
        updateCartUI();
    }
}

// ==========================================
// SISTEMA DE ALERTAS Y AVISOS NOVA
// ==========================================
let _novaAlertCallback = null;

function showNovaAlert({ title, message, type = 'info', confirmText = 'Entendido', onConfirm = null }) {
    _novaAlertCallback = onConfirm;
    const modal = document.getElementById('novaAlertModal');
    const titleEl = document.getElementById('novaAlertTitle');
    const msgEl = document.getElementById('novaAlertMessage');
    const iconEl = document.getElementById('novaAlertIcon');
    const btnEl = document.getElementById('novaAlertConfirmBtn');

    if (!modal) {
        alert(message);
        if (onConfirm) onConfirm();
        return;
    }

    if (titleEl) titleEl.innerHTML = title;
    if (msgEl) msgEl.innerHTML = message;
    if (btnEl) btnEl.innerText = confirmText;

    if (iconEl) {
        iconEl.className = 'nova-alert-icon ' + type;
        if (type === 'warning') {
            iconEl.innerHTML = `
                <svg viewBox="0 0 24 24" width="34" height="34" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round">
                    <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path>
                    <line x1="12" y1="9" x2="12" y2="13"></line>
                    <line x1="12" y1="17" x2="12.01" y2="17"></line>
                </svg>`;
        } else if (type === 'success') {
            iconEl.innerHTML = `
                <svg viewBox="0 0 24 24" width="36" height="36" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">
                    <polyline points="20 6 9 17 4 12"></polyline>
                </svg>`;
        } else if (type === 'error') {
            iconEl.innerHTML = `
                <svg viewBox="0 0 24 24" width="34" height="34" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round">
                    <circle cx="12" cy="12" r="10"></circle>
                    <line x1="15" y1="9" x2="9" y2="15"></line>
                    <line x1="9" y1="9" x2="15" y2="15"></line>
                </svg>`;
        } else {
            iconEl.innerHTML = `
                <svg viewBox="0 0 24 24" width="34" height="34" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round">
                    <circle cx="12" cy="12" r="10"></circle>
                    <line x1="12" y1="16" x2="12" y2="12"></line>
                    <line x1="12" y1="8" x2="12.01" y2="8"></line>
                </svg>`;
        }
    }

    modal.classList.add('active');
    if (btnEl) btnEl.focus();
}

function closeNovaAlert(event) {
    if (event && event.target !== event.currentTarget && !event.target.classList.contains('nova-alert-btn')) {
        return;
    }
    const modal = document.getElementById('novaAlertModal');
    if (modal) modal.classList.remove('active');
    if (_novaAlertCallback) {
        const cb = _novaAlertCallback;
        _novaAlertCallback = null;
        try { cb(); } catch (err) { console.error(err); }
    }
}

// ==========================================
// ENVÍO DE PEDIDO POR WHATSAPP Y DESBLOQUEO
// ==========================================
async function sendWhatsApp() {
    if (cart.length === 0) {
        showNovaAlert({
            type: 'warning',
            title: 'Carrito Vacío',
            message: 'Agrega al menos un repuesto para consultar la disponibilidad.'
        });
        return;
    }

    const nameInput = document.getElementById('customerName');
    const rifTypeInput = document.getElementById('customerRifType');
    const rifNumInput = document.getElementById('customerRifNum');
    const phoneInput = document.getElementById('customerPhone');

    const clientName = nameInput ? nameInput.value.trim() : '';
    const rifPrefix = rifTypeInput ? rifTypeInput.value : 'V-';
    const rifNumber = rifNumInput ? rifNumInput.value.replace(/\D/g, '') : '';
    const clientPhone = _formatPhoneDigits(phoneInput ? phoneInput.value : '');
    const clientPhoneDigits = clientPhone.replace(/\D/g, '');
    if (phoneInput && clientPhone) phoneInput.value = clientPhone;

    const isUnlocked = hasCustomerSession();
    const cartInputsVisible = document.getElementById('cartCustomerInputs')?.style.display !== 'none';

    if (!isUnlocked || cartInputsVisible) {
        if (!clientName) {
            showNovaAlert({
                type: 'warning',
                title: 'Nombre Requerido',
                message: 'Por favor, indícanos tu Nombre y Apellido para preparar tu cotización.',
                confirmText: 'Completar Nombre',
                onConfirm: () => {
                    if (nameInput) {
                        nameInput.focus();
                        nameInput.scrollIntoView({ behavior: 'smooth', block: 'center' });
                    }
                }
            });
            return;
        }

        if (!rifNumber || rifNumber.length < 5) {
            showNovaAlert({
                type: 'warning',
                title: 'Cédula o RIF Requerido',
                message: 'Por favor, indícanos tu número de Cédula o RIF válido (mínimo 5 dígitos) para emitir tu presupuesto formal.',
                confirmText: 'Completar Cédula',
                onConfirm: () => {
                    if (rifNumInput) {
                        rifNumInput.focus();
                        rifNumInput.scrollIntoView({ behavior: 'smooth', block: 'center' });
                    }
                }
            });
            return;
        }

        if (clientPhoneDigits.length < 7) {
            showNovaAlert({
                type: 'warning',
                title: 'Teléfono Requerido',
                message: 'Por favor, indícanos un número de WhatsApp válido (ej: 0412-1234567) para enviarte la cotización.',
                confirmText: 'Completar Teléfono',
                onConfirm: () => {
                    if (phoneInput) {
                        phoneInput.focus();
                        phoneInput.scrollIntoView({ behavior: 'smooth', block: 'center' });
                    }
                }
            });
            return;
        }

        const existingSession = getCustomerSession();
        const fullRif = `${rifPrefix}${rifNumber}`.toUpperCase();
        const newClientData = {
            id: (existingSession && existingSession.id) ? existingSession.id : _generateUniqueClientId(),
            nombre: clientName,
            rif: fullRif,
            telefono: clientPhone,
            tipo: 'cliente',
            fecha_registro: new Date().toISOString()
        };

        localStorage.setItem('nova_customer_session', JSON.stringify(newClientData));
        localStorage.setItem('nova_cliente_sesion', JSON.stringify(newClientData));
        localStorage.setItem('nova_last_client_info', JSON.stringify(newClientData));

        await _upsertCustomerInCloud(newClientData, 'Registrado / Actualizado desde Carrito del Catálogo Web');

        updateClientSessionPill();
        filterProducts();
    }

    const session = getCustomerSession();
    const finalName = clientName || (session ? session.nombre : 'Cliente');
    const finalRif = rifNumber ? `${rifPrefix}${rifNumber}`.toUpperCase() : (session ? session.rif : '');
    const finalPhone = clientPhone || (session ? session.telefono : '');
    const rifString = finalRif ? `\n🪪 *Cédula/RIF:* ${finalRif}` : '';
    const phoneString = finalPhone ? `\n📱 *Teléfono:* ${finalPhone}` : '';

    let messageLines = [
        `¡Hola equipo de *NOVA RefriMotors*! Mi nombre es *${finalName}*${rifString}${phoneString}.\n\nDeseo consultar la disponibilidad y precios de los siguientes repuestos de su catálogo web:\n`
    ];

    let totalEstimadoUSD = 0;
    let totalEstimadoBs = 0;
    let totalNovaUSD = 0;
    cart.forEach(item => {
        const precios = calcularPrecios(item);
        const subtotalUSD = precios.publicoUSD * item.quantity;
        const subtotalBs = precios.publicoBs * item.quantity;
        totalEstimadoUSD += subtotalUSD;
        totalEstimadoBs += subtotalBs;
        totalNovaUSD += precios.novaClientesUSD * item.quantity;
        messageLines.push(`• *${item.name}* [Código: ${item.id}] x${item.quantity} -> Ref: $${subtotalUSD.toFixed(2)}`);
    });

    messageLines.push(`\n*Total Estimado BCV:* $${totalEstimadoUSD.toFixed(2)} (Bs. ${totalEstimadoBs.toFixed(2)})`);
    messageLines.push(`*Total Descuento NovaClientes:* $${totalNovaUSD.toFixed(2)}`);
    messageLines.push(`¿Podrían confirmarme la disponibilidad en tienda? ¡Muchas gracias!`);

    const fullMessage = messageLines.join('\n');
    const destinationPhone = NUMERO_WHATSAPP.replace(/[^0-9]/g, '');
    const whatsappURL = `https://wa.me/${destinationPhone}?text=${encodeURIComponent(fullMessage)}`;
    window.open(whatsappURL, '_blank', 'noopener,noreferrer');

    updateCartUI();

    if (!isUnlocked) {
        showNovaAlert({
            title: "¡Bienvenido a NOVA!",
            message: `Hola <b>${_escapeHtml(finalName)}</b>. Tu solicitud ha sido enviada por WhatsApp y ya puedes consultar todos nuestros repuestos con sus precios oficiales.`,
            type: "success"
        });
    }
}

// Cerrar modales con la tecla Escape
window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
        const zoomOverlay = document.getElementById('zoomOverlay');
        if (zoomOverlay && zoomOverlay.classList.contains('active')) {
            closeZoom();
            return;
        }
        const profModal = document.getElementById('clientProfileModal');
        if (profModal && profModal.classList.contains('active')) {
            closeClientProfileModal();
            return;
        }
        const regModal = document.getElementById('clientRegisterModal');
        if (regModal && regModal.classList.contains('active')) {
            regModal.classList.remove('active');
            return;
        }
        const alertModal = document.getElementById('novaAlertModal');
        if (alertModal && alertModal.classList.contains('active')) {
            closeNovaAlert();
            return;
        }
        const qvModal = document.getElementById('quickViewModal');
        if (qvModal && qvModal.classList.contains('active')) {
            closeQuickView();
            return;
        }
        const cartModal = document.getElementById('cartModal');
        if (cartModal && cartModal.classList.contains('active')) {
            cartModal.classList.remove('active');
            return;
        }
    }
});

// ==========================================
// HASH ROUTING — Estado persistente en URL
// ==========================================
function updateHash() {
    const params = new URLSearchParams();
    if (currentPage > 1) params.set('page', currentPage);
    if (currentCategory !== 'Todos') params.set('category', currentCategory);
    const query = document.getElementById('searchInput').value.trim();
    if (query) params.set('search', query);

    const hashStr = params.toString();
    history.replaceState(null, '', hashStr ? '#' + hashStr : location.pathname + location.search);
}

function openProductInHash(productId) {
    const params = new URLSearchParams(location.hash.slice(1));
    params.set('product', productId);
    history.replaceState(null, '', '#' + params.toString());
}

function removeProductFromHash() {
    const params = new URLSearchParams(location.hash.slice(1));
    params.delete('product');
    const hashStr = params.toString();
    history.replaceState(null, '', hashStr ? '#' + hashStr : location.pathname + location.search);
}

function readHashAndRestore() {
    const hash = location.hash.slice(1);
    const params = new URLSearchParams(hash);
    const category = params.get('category') || 'Todos';
    const search = params.get('search') || '';
    const page = parseInt(params.get('page'), 10);

    currentCategory = category;
    document.querySelectorAll('.cat-btn').forEach(btn => {
        btn.classList.toggle('active', btn.textContent.trim() === category);
        if (btn.classList.contains('active') && typeof btn.scrollIntoView === 'function') {
            btn.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
        }
    });

    const searchEl = document.getElementById('searchInput');
    if (searchEl) searchEl.value = search;
    currentPage = (page && page > 0) ? page : 1;

    filterProducts();

    const productId = params.get('product');
    if (productId) {
        const found = products.find(p => p.id === productId);
        if (found) {
            if (!_isCatalogProductDisabled(found)) openQuickView(productId);
        } else {
            for (const p of products) {
                if (p.variants) {
                    const vi = p.variants.findIndex(v => v.id === productId && !v.inhabilitado && v.activo !== false && !_cloudDisabledIds.has(v.id));
                    if (vi !== -1) {
                        openQuickView(p.id, vi);
                        break;
                    }
                }
            }
        }
    } else {
        document.getElementById('quickViewModal')?.classList.remove('active');
    }
}

// ==========================================
// ARRANQUE DEL SISTEMA
// ==========================================
// ============================================================================
// NAVEGACIÓN Y DESPLAZAMIENTO FLUIDO DE CATEGORÍAS
// ============================================================================
function scrollCategories(direction) {
    const menu = document.getElementById('categoryMenu');
    if (!menu) return;
    const step = 280;
    menu.scrollBy({ left: direction * step, behavior: 'smooth' });
}

function updateCategoryNavState() {
    const wrapper = document.getElementById('categoryNavWrapper');
    const menu = document.getElementById('categoryMenu');
    const prevBtn = document.getElementById('catNavPrev');
    const nextBtn = document.getElementById('catNavNext');
    if (!menu) return;

    const scrollLeft = menu.scrollLeft;
    const maxScroll = menu.scrollWidth - menu.clientWidth;
    const canScrollLeft = scrollLeft > 8;
    const canScrollRight = scrollLeft < maxScroll - 8;

    if (prevBtn) {
        if (canScrollLeft) prevBtn.classList.add('visible');
        else prevBtn.classList.remove('visible');
    }
    if (nextBtn) {
        if (canScrollRight) nextBtn.classList.add('visible');
        else nextBtn.classList.remove('visible');
    }
    if (wrapper) {
        if (canScrollLeft) wrapper.classList.add('has-scroll-left');
        else wrapper.classList.remove('has-scroll-left');

        if (canScrollRight) wrapper.classList.add('has-scroll-right');
        else wrapper.classList.remove('has-scroll-right');
    }
}

function initCategoryNavigation() {
    const menu = document.getElementById('categoryMenu');
    if (!menu) return;

    menu.addEventListener('scroll', updateCategoryNavState, { passive: true });
    window.addEventListener('resize', updateCategoryNavState, { passive: true });

    // Desplazamiento horizontal fluido con rueda del ratón (Mouse Wheel)
    menu.addEventListener('wheel', (e) => {
        if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
            e.preventDefault();
            menu.scrollBy({ left: e.deltaY * 1.3, behavior: 'smooth' });
        }
    }, { passive: false });

    // Arrastre horizontal con clic sostenido del ratón (Drag-to-Scroll)
    let isDown = false;
    let startX = 0;
    let scrollLeft = 0;
    let hasMoved = false;

    menu.addEventListener('mousedown', (e) => {
        isDown = true;
        hasMoved = false;
        menu.classList.add('is-dragging');
        startX = e.pageX - menu.offsetLeft;
        scrollLeft = menu.scrollLeft;
    });

    window.addEventListener('mouseup', () => {
        if (!isDown) return;
        isDown = false;
        menu.classList.remove('is-dragging');
    });

    menu.addEventListener('mouseleave', () => {
        if (!isDown) return;
        isDown = false;
        menu.classList.remove('is-dragging');
    });

    menu.addEventListener('mousemove', (e) => {
        if (!isDown) return;
        const x = e.pageX - menu.offsetLeft;
        const walk = (x - startX) * 1.5;
        if (Math.abs(walk) > 4) {
            hasMoved = true;
        }
        menu.scrollLeft = scrollLeft - walk;
    });

    menu.addEventListener('click', (e) => {
        if (hasMoved) {
            e.preventDefault();
            e.stopPropagation();
            hasMoved = false;
        }
    }, true);

    // Navegación con teclado accesible (Flechas, Inicio, Fin)
    menu.addEventListener('keydown', (e) => {
        const btns = Array.from(menu.querySelectorAll('.cat-btn'));
        const activeIdx = btns.indexOf(document.activeElement);
        if (activeIdx === -1) return;

        if (e.key === 'ArrowRight' && activeIdx < btns.length - 1) {
            e.preventDefault();
            btns[activeIdx + 1].focus();
            btns[activeIdx + 1].scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
        } else if (e.key === 'ArrowLeft' && activeIdx > 0) {
            e.preventDefault();
            btns[activeIdx - 1].focus();
            btns[activeIdx - 1].scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
        } else if (e.key === 'Home') {
            e.preventDefault();
            btns[0].focus();
            btns[0].scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
        } else if (e.key === 'End') {
            e.preventDefault();
            btns[btns.length - 1].focus();
            btns[btns.length - 1].scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
        }
    });

    setTimeout(updateCategoryNavState, 80);
}

initCategoryNavigation();
updateClientSessionPill();
readHashAndRestore();
window.addEventListener('hashchange', readHashAndRestore);

// ==========================================
// BANNER DE PEDIDO PARTICULAR / REPUESTO ESPECIAL
// ==========================================
function handleCustomPartRequest(event) {
    if (event) event.preventDefault();
    const input = document.getElementById('customPartInput');
    const query = input ? input.value.trim() : '';

    if (!query) {
        if (typeof showNovaAlert === 'function') {
            showNovaAlert({
                title: "¿Qué repuesto buscas?",
                message: "Por favor, escribe el nombre, código o modelo del repuesto que necesitas para poder cotizártelo.",
                type: "warning"
            });
        } else {
            alert("Por favor, escribe el repuesto que necesitas.");
        }
        if (input) input.focus();
        return;
    }

    const session = typeof getCustomerSession === 'function' ? getCustomerSession() : null;
    let message = `¡Hola NOVA RefriMotors! 🛠️\nEstuve revisando su catálogo web y no encontré el siguiente repuesto:\n\n`;
    message += `🔍 *Repuesto solicitado:* ${query}\n`;

    if (session && (session.nombre || session.name)) {
        message += `👤 *Cliente:* ${session.nombre || session.name}\n`;
        if (session.rif) message += `🪪 *Cédula/RIF:* ${session.rif}\n`;
        if (session.telefono || session.phone) message += `📱 *Teléfono:* ${session.telefono || session.phone}\n`;
    }

    message += `\n¿Podrían verificar si tienen disponibilidad en tienda o si es posible hacer un pedido particular para mí? ¡Muchas gracias!`;

    const destPhone = (typeof NUMERO_WHATSAPP !== 'undefined' ? NUMERO_WHATSAPP : "584246192394").replace(/[^0-9]/g, '');
    const waUrl = `https://wa.me/${destPhone}?text=${encodeURIComponent(message)}`;
    window.open(waUrl, '_blank');
}



