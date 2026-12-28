import { ANCHOR_BY_ID } from '../data/anchors.js';
import { getMapsUrl } from '../lib/format.js';
import { state } from './model.js';
import { copyText } from './ui.js';

export function getDeliveryOutput() {
  const anchor = ANCHOR_BY_ID[state.deliveryAnchor] || ANCHOR_BY_ID.dorm;
  const room = state.deliveryRoom.trim();
  const name = state.deliveryName.trim();
  const parts = [anchor.baseDeliveryAddress];
  if (room) parts.push(`Phòng ${room}`);
  if (name) parts.push(name);
  parts.push('Gửi lễ tân giúp mình');
  return parts.join(' · ');
}

export function setupDelivery() {
  const syncDelivery = () => {
    const preview = document.getElementById('delivery-preview');
    const link = document.getElementById('delivery-map-link');
    if (preview) preview.textContent = getDeliveryOutput();
    const a = ANCHOR_BY_ID[state.deliveryAnchor] || ANCHOR_BY_ID.dorm;
    if (link) link.href = getMapsUrl(a);
  };
  document.getElementById('delivery-anchor')?.addEventListener('change', (e) => {
    state.deliveryAnchor = e.target.value;
    syncDelivery();
  });
  document.getElementById('delivery-room')?.addEventListener('input', (e) => {
    state.deliveryRoom = e.target.value;
    syncDelivery();
  });
  document.getElementById('delivery-name')?.addEventListener('input', (e) => {
    state.deliveryName = e.target.value;
    syncDelivery();
  });
  document.getElementById('copy-delivery-addr')?.addEventListener('click', () => {
    copyText(getDeliveryOutput());
  });
}
