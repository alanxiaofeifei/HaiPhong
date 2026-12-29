import { esc, rating } from '../lib/format.js';
import { anchors, anchorById, categories, getFilteredPlaces, placeById, state, t, travel } from './model.js';
import { placeLink } from './filters.js';
import { prefersReducedMotion } from './ui.js';

const categoryColorById = Object.fromEntries(categories.map((c) => [c.id, c.color]));

let L = null; // Leaflet，地图快滚到时才下载
let leafletPromise = null;
let mapInstance = null;
let mapLayerGroup = null;
let mapMarkersById = new Map();

async function ensureMap() {
  if (!L) {
    leafletPromise ??= Promise.all([import('leaflet'), import('leaflet/dist/leaflet.css')]);
    try {
      const [mod] = await leafletPromise;
      L = mod.default ?? mod;
    } catch (err) {
      leafletPromise = null; // 网络中断时允许下次重试
      throw err;
    }
  }
  // 已经画好就不再重画，重画会关掉刚打开的气泡
  if (mapInstance?.getContainer() !== document.getElementById('leaflet-map')) updateMap();
}

export function setupLazyMap() {
  const el = document.getElementById('leaflet-map');
  if (!el) return;
  if (L) {
    updateMap();
    return;
  }
  const mapObserver = new IntersectionObserver(
    (entries, observer) => {
      if (el.closest('[hidden]') || !entries.some((e) => e.isIntersecting)) return;
      ensureMap().then(() => observer.disconnect(), console.warn);
    },
    { rootMargin: '600px 0px' },
  );
  mapObserver.observe(el);
}

// 按当前筛选重画地图；Leaflet 还没下载时什么都不做
export function updateMap() {
  const el = document.getElementById('leaflet-map');
  if (!L || !el) return;

  if (!mapInstance || mapInstance.getContainer() !== el) {
    if (mapInstance) mapInstance.remove();
    const active = anchorById.get(state.anchor);
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const animations = () => ({
      zoomAnimation: !motion.matches, fadeAnimation: !motion.matches,
      markerZoomAnimation: !motion.matches, inertia: !motion.matches,
    });
    mapInstance = L.map(el, { scrollWheelZoom: false, ...animations() })
      .setView([active.lat, active.lng], active.id === 'vsip' ? 13 : 14);
    motion.addEventListener('change', () => {
      mapInstance.stop();
      Object.assign(mapInstance.options, animations());
    });
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">OpenStreetMap</a>',
      maxZoom: 19,
    }).addTo(mapInstance);
    mapLayerGroup = L.layerGroup().addTo(mapInstance);
  }

  mapLayerGroup.clearLayers();
  mapMarkersById = new Map();

  const activeAnchor = anchorById.get(state.anchor);

  L.circle([activeAnchor.lat, activeAnchor.lng], {
    radius: 2000,
    color: '#34614c',
    weight: 2,
    dashArray: '7 7',
    fillColor: '#34614c',
    fillOpacity: 0.05,
  }).addTo(mapLayerGroup);

  const visible = getFilteredPlaces();
  for (const a of anchors) {
    // 同址的店从出发地气泡进入，避免两枚图钉相互遮挡。筛掉后仍可导航到出发地。
    const inside = visible.filter((p) => p.atAnchor === a.id);
    const isCurrent = a.id === activeAnchor.id;
    const size = isCurrent ? 32 : 24;
    const icon = L.divIcon({
      className: '',
      html: `<div class="hp-marker${isCurrent ? ' hp-marker-anchor' : ''}" style="width:${size}px;height:${size}px;background:${a.color}">${esc(a.shortCode)}</div>`,
      iconSize: [size, size],
      iconAnchor: [size / 2, size / 2],
    });
    const m = L.marker([a.lat, a.lng], { icon, zIndexOffset: isCurrent ? 1000 : 400 }).addTo(
      mapLayerGroup,
    );
    for (const p of inside) mapMarkersById.set(p.id, m);
    m.bindPopup(`
      <div class="map-popup">
        <span class="map-popup-title">${esc(a.label)}</span>
        <span class="map-popup-meta">${esc(a.roleNote)}</span>
        ${inside.map((p) => `<a class="map-popup-link" href="${esc(placeLink(p.id))}" data-open-place="${esc(p.id)}">${esc(p.displayName)} →</a>`).join('')}
        <a class="map-popup-link" href="${esc(a.mapHref)}" target="_blank" rel="noopener noreferrer">${esc(t('btnDirections'))} ↗</a>
      </div>`);
  }

  for (const p of visible) {
    if (p.atAnchor) continue;
    const color = categoryColorById[p.category] || '#34614c';
    const size = p.tier === 3 ? 22 : 18;
    const label = p.tier === 3 ? '3' : p.tier === 2 ? '2' : '1';
    const icon = L.divIcon({
      className: '',
      html: `<div class="hp-marker" style="width:${size}px;height:${size}px;background:${color}">${label}</div>`,
      iconSize: [size, size],
      iconAnchor: [size / 2, size / 2],
    });
    const dist = travel(p);
    const marker = L.marker([p.lat, p.lng], { icon }).addTo(mapLayerGroup);
    marker.bindPopup(`
      <div class="map-popup">
        <span class="map-popup-title">${esc(p.displayName)}</span>
        <span class="map-popup-meta">${esc(rating(p, t))} · ${esc(dist.label)}</span>
        <a class="map-popup-link" href="${esc(placeLink(p.id))}" data-open-place="${esc(p.id)}">${esc(t('btnDetails'))} →</a>
      </div>`);
    mapMarkersById.set(p.id, marker);
  }

  setTimeout(() => mapInstance?.invalidateSize(), 120);
}

export function focusPlaceOnMap(placeId) {
  const place = placeById.get(placeId);
  if (!place) return;
  document.querySelector('.place-card.is-highlighted')?.classList.remove('is-highlighted');
  document.querySelector(`[data-place-card="${placeId}"]`)?.classList.add('is-highlighted');
  const still = prefersReducedMotion();
  document.getElementById('map-section')?.scrollIntoView({ behavior: still ? 'instant' : 'smooth', block: 'start' });
  const scrolled = still ? undefined : new Promise((resolve) => setTimeout(resolve, 350));
  Promise.all([ensureMap(), scrolled]).then(() => {
    mapInstance.setView([place.lat, place.lng], 16, { animate: !prefersReducedMotion() });
    mapMarkersById.get(placeId)?.openPopup();
  }, console.warn);
}

export function centerOnAnchor() {
  const a = anchorById.get(state.anchor);
  if (a && mapInstance) {
    mapInstance.setView([a.lat, a.lng], state.anchor === 'vsip' ? 13 : 14, { animate: !prefersReducedMotion() });
  }
}
