// 页面自带的装饰图，避免把示意场景当作场馆实拍。
export const gymArt = `<svg class="gym-art" aria-hidden="true" viewBox="0 0 320 205" fill="none">
  <ellipse cx="158" cy="178" rx="132" ry="15" fill="#174736" opacity=".14"/>
  <circle cx="180" cy="92" r="77" fill="#fec775"/>
  <path d="M32 109Q54 68 104 58M35 122q14-20 28-27M273 51l9-12m-4 24 20-4" stroke="#428472" stroke-width="5" stroke-linecap="round"/>
  <g stroke="#204d40" stroke-width="4" stroke-linejoin="round">
    <g transform="translate(202 27) rotate(10 35 70)">
      <path d="M24 14h23v19c0 11 15 15 15 34v67q0 12-13 12H21q-13 0-13-12V67c0-17 16-25 16-34Z" fill="#faf7db"/>
      <rect x="19" y="7" width="33" height="15" rx="4" fill="#367461"/>
      <path d="M8 69h54v55H8z" fill="#71b2a0"/>
      <path d="m37 77-13 20h10l-3 15 17-21H37z" fill="#fff8d5" stroke-width="2.7"/>
      <path d="M17 63q1-8 8-15" stroke="#a2c5b7" stroke-linecap="round"/>
    </g>
    <g transform="translate(29 59) rotate(-17 92 64)">
      <rect x="8" y="50" width="180" height="23" rx="8" fill="#f9f7d9"/>
      <path d="M54 66h73" stroke="#abc8bb" stroke-width="6"/>
      <path d="m82 51-7 20m17-20-7 20m17-20-7 20m17-20-7 20" stroke-width="2" opacity=".62"/>
      <rect x="17" y="24" width="24" height="75" rx="8" fill="#2e6d59"/>
      <rect x="35" y="11" width="32" height="101" rx="9" fill="#498a71"/>
      <rect x="155" y="24" width="24" height="75" rx="8" fill="#2e6d59"/>
      <rect x="129" y="11" width="32" height="101" rx="9" fill="#498a71"/>
      <path d="M44 26v50m95-50v50" stroke="#a7d4b5" stroke-linecap="round"/>
      <path d="M42 100h18m76 0h18" stroke-linecap="round"/>
    </g>
    <path d="M252 145c-9 12-11 25-5 32q14 16 38 1c9-6 5-21-4-33Z" fill="#da8645"/>
    <path d="M249 151q-14-29 17-30 31 0 18 30l-10-5q6-15-8-15-15 0-7 15Z" fill="#f2a651"/>
  </g>
  <path d="m94 16 5 14 14 5-14 5-5 14-5-14-14-5 14-5Zm178 74 4 10 11 4-11 4-4 11-4-11-10-4 10-4Z" fill="#f9f1cd" stroke="#376b5b" stroke-width="3" stroke-linejoin="round"/>
</svg>`;

const icons = {
  bowl: '<path d="M3 12h18a9 8 0 0 1-18 0ZM8 21h8M8 8c-4-3 3-3 0-6M15 8c-4-3 3-3 0-6"/>',
  cup: '<path d="M3 7h13v6a6 6 0 0 1-6 6H9a6 6 0 0 1-6-6ZM16 9h2a3 3 0 0 1 0 6h-2M3 22h16M7 2v2m5-2v2"/>',
  bag: '<path d="M4 8h16l1 13H3L4 8Zm4 1V6a4 4 0 0 1 8 0v3M8 13a4 4 0 0 0 8 0"/>',
};
export const stopIcon = name => `<svg aria-hidden="true" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${icons[name]}</svg>`;
