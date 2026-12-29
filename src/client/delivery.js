import { deliveryAddress } from '../lib/format.js';
import { anchorById } from './model.js';
import { copyText } from './ui.js';

export function setupDelivery() {
  const select = document.getElementById('delivery-anchor');
  const room = document.getElementById('delivery-room');
  const name = document.getElementById('delivery-name');
  const preview = document.getElementById('delivery-preview');
  const link = document.getElementById('delivery-map-link');
  const note = document.getElementById('delivery-map-note');

  function syncDelivery() {
    const anchor = anchorById.get(select.value);
    // 收件人和房号仅进入本地预览和剪贴板。
    preview.textContent = deliveryAddress(anchor, room.value, name.value);
    link.href = anchor.mapHref;
    note.hidden = !anchor.usesLandmark;
    note.textContent = anchor.usesLandmark ? anchor.mapNote : '';
  }

  select.addEventListener('change', syncDelivery);
  room.addEventListener('input', syncDelivery);
  name.addEventListener('input', syncDelivery);
  document.getElementById('copy-delivery-addr').addEventListener('click', () => copyText(preview.textContent));
  syncDelivery();
}
