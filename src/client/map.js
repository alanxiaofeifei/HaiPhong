import { ANCHORS, ANCHOR_BY_ID } from '../data/anchors.js';
import { CATEGORY_META } from '../data/places.js';
import { esc, getMapsUrl } from '../lib/format.js';
import { state, placeById, t, loc, computeDistanceInfo, getRatingSummary, getFilteredPlaces } from './model.js';

const categoryColorById = Object.fromEntries(CATEGORY_META.map((c) => [c.id, c.color]));

let L = null; // Leaflet，地图快滚到时才下载
let leafletPromise = null;
let mapObserver = null;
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
  mapObserver?.disconnect();
  mapObserver = null;
  const el = document.getElementById('leaflet-map');
  if (!el) return;
  if (L) {
    updateMap();
    return;
  }
  mapObserver = new IntersectionObserver(
    (entries, observer) => {
      if (!entries.some((e) => e.isIntersecting)) return;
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

  if (!mapInstance || mapInstance._container !== el) {
    if (mapInstance) mapInstance.remove();
    const active = ANCHOR_BY_ID[state.anchor] || ANCHORS[0];
    mapInstance = L.map(el, { scrollWheelZoom: false }).setView([active.lat, active.lng], 14);
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">OpenStreetMap</a>',
      maxZoom: 19,
    }).addTo(mapInstance);
    mapLayerGroup = L.layerGroup().addTo(mapInstance);
  }

  mapLayerGroup.clearLayers();
  mapMarkersById = new Map();

  const activeAnchor = ANCHOR_BY_ID[state.anchor] || ANCHORS[0];

  L.circle([activeAnchor.lat, activeAnchor.lng], {
    radius: 2000,
    color: '#9E1B24',
    weight: 2,
    dashArray: '7 7',
    fillColor: '#9E1B24',
    fillOpacity: 0.05,
  }).addTo(mapLayerGroup);

  for (const a of ANCHORS) {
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
    m.bindPopup(`
      <div class="map-popup">
        <span class="map-popup-title">${esc(loc(a.label))}</span>
        <span class="map-popup-meta">${esc(loc(a.roleNote))}</span>
        <a class="map-popup-link" href="${esc(getMapsUrl(a))}" target="_blank" rel="noopener noreferrer">${esc(t('btnDirections'))} ↗</a>
      </div>`);
  }

  const visible = getFilteredPlaces();
  for (const p of visible) {
    const color = categoryColorById[p.category] || '#9E1B24';
    const size = p.tier === 3 ? 22 : 18;
    const label = p.tier === 3 ? '3' : p.tier === 2 ? '2' : '1';
    const icon = L.divIcon({
      className: '',
      html: `<div class="hp-marker" style="width:${size}px;height:${size}px;background:${color}">${label}</div>`,
      iconSize: [size, size],
      iconAnchor: [size / 2, size / 2],
    });
    const dist = computeDistanceInfo(p, state.anchor);
    const marker = L.marker([p.lat, p.lng], { icon }).addTo(mapLayerGroup);
    marker.bindPopup(`
      <div class="map-popup">
        <span class="map-popup-title">${esc(loc(p.displayName))}</span>
        <span class="map-popup-meta">${esc(getRatingSummary(p))} · ${esc(dist.label)}</span>
        <button type="button" class="map-popup-link" data-open-place="${esc(p.id)}">${esc(t('btnDetails'))} →</button>
      </div>`);
    mapMarkersById.set(p.id, marker);
  }

  setTimeout(() => mapInstance?.invalidateSize(), 120);
}

export function focusPlaceOnMap(placeId) {
  const place = placeById[placeId];
  if (!place) return;
  state.highlightedPlaceId = placeId;
  document.getElementById('map-section')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  const scrolled = new Promise((resolve) => setTimeout(resolve, 350));
  Promise.all([ensureMap(), scrolled]).then(() => {
    mapInstance.setView([place.lat, place.lng], 16, { animate: true });
    mapMarkersById.get(placeId)?.openPopup();
  }, console.warn);
}

export function centerOnAnchor() {
  const a = ANCHOR_BY_ID[state.anchor];
  if (a && mapInstance) {
    mapInstance.setView([a.lat, a.lng], state.anchor === 'vsip' ? 13 : 14, { animate: true });
  }
}
