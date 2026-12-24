(function (root) {
  'use strict';
  const lines = {
    picture:'<rect x="2" y="4" width="20" height="16" rx="2"/><circle cx="8" cy="9" r="2"/><path d="m3 18 6-5 3 2 5-6 5 7"/>',
    book:'<path d="M12 6Q7 3 2 5v15q5-2 10 1 5-3 10-1V5q-5-2-10 1v15M5 9l4 1m6 0 4-1"/>',
    ticket:'<path d="M2 5h20v5a2 2 0 000 4v5H2v-5a2 2 0 000-4zM15 5v2m0 4v2m0 4v2M6 12h5"/>',
    sun:'<circle cx="12" cy="12" r="5"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1"/>',
    orange:'<circle cx="12" cy="14" r="8" fill="currentColor" fill-opacity=".2"/><path d="M12 6Q12 1 19 2q-2 5-7 4L9 2m-1 12q0-3 2-3"/>',
    shop:'<path d="M3 10l2-6h14l2 6q-2 5-6 1-3 4-6 0-4 4-6-1ZM5 13v8h14v-8m-9 8v-5h4v5"/>',
    logo: '<path d="M5 12a7 7 0 0 1 14 0M12 5V3m-2 0h4M3 13h18m-16 3c1 5 12 6 14 0"/><path d="M2 18c-1-2 6-4 11-6 7-2 10-2 9 0"/>',
    home: '<path d="M3 11 12 3l9 8v9H3zM9 20v-7h6v7"/>',
    star: '<path d="m12 2 2.85 6.65L22 9.3l-5.45 4.75 1.7 7.15L12 17.45 5.75 21.2l1.7-7.15L2 9.3l7.15-.65Z"/>',
    litstar: '<path fill="currentColor" d="m12 2 2.85 6.65L22 9.3l-5.45 4.75 1.7 7.15L12 17.45 5.75 21.2l1.7-7.15L2 9.3l7.15-.65Z"/>',
    fog: '<circle cx="12" cy="12" r="8.5"/><path d="M3 9h8l2-2h6M1 14h6l2-2h9m-7 5h11"/>',
    tide: '<circle cx="12" cy="12" r="8.5"/><path d="M3 13c3 0 3-3 6-3 5 0 5 5 11 1M4 17c6-5 8 3 15-1"/>',
    pin: '<path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="2.8"/>',
    map: '<circle cx="12" cy="12" r="9"/><path d="m15 8-1.2 5.8L8 16l2.2-5.7Z"/>',
    lock: '<rect x="5" y="10" width="14" height="11" rx="2.5"/><path d="M8 10V7a4 4 0 0 1 8 0v3m-4 5v2"/>',
    key: '<circle cx="8" cy="15" r="5"/><path d="m11.5 11.5 9-9M16 7l3 3m0-6 2 2"/>',
    reset: '<path d="M4 9a8 8 0 1 1 .5 8M4 3v6h6"/>',
    sound: '<path d="M3 9h4l5-5v16l-5-5H3zm13-1q4 4 0 8m3-11q7 7 0 14"/>',
    mute: '<path d="M3 9h4l5-5v16l-5-5H3zm13 1 5 5m0-5-5 5"/>',
    help: '<circle cx="12" cy="12" r="9"/><path d="M9 9a3 3 0 1 1 4 2.8c-.9.4-1 1.3-1 2m0 3h.01"/>',
    mushroom: '<path fill="currentColor" fill-opacity=".32" d="M3 13q-1-9 9-10 10 1 9 10H3Z"/><path d="M10 13 8 20q4 2 8 0l-2-7M8 9h.5M13 7h.5m2.5 3h.5"/>',
    shell: '<path fill="currentColor" fill-opacity=".26" d="M9 19 3 13Q0 4 12 4q12 0 9 9l-6 6z"/><path d="M8 8l2.5 7M16 8l-2.5 7M9 19l-.6 2h7.2l-.6-2"/>',
    shoot: '<path fill="currentColor" fill-opacity=".24" d="M6 19Q5 10 14 2q6 8 3 17-5 4-11 0Z"/><path d="M7 14q5-2 10 3M9 19q5-6 9-6m-9-3 7-2"/>',
    ship: '<path d="M20.5 3.5C12 3 9 9 7 13l4 4c4-2 10-5 9.5-13.5ZM8 11H4l-2 5 5-1m6 1v4l-5 2 1-5m-5 1-1 3 3-1"/><circle cx="15" cy="9" r="1.5"/>',
    pot: '<path d="M4 11h16l-1 8q-7 3-14 0zm-3 2h3m16 0h3M3 8h18M10 5h4"/>',
    guard: '<path d="m12 2 8 4v5q0 6-8 11-8-5-8-11V6Zm-4 9h8"/>',
    check: '<path d="m4 12 5 5L20 6"/>',
    plus: '<path d="M12 4v16M4 12h16"/>',
    arrow: '<path d="M3 12h17m-7-7 7 7-7 7"/>',
    left: '<path d="M21 12H4m7-7-7 7 7 7"/>',
    return: '<path d="M3 8h12a6 6 0 1 1 0 12H9M8 3 3 8l5 5"/>',
    flag: '<path d="M5 21V4c5-3 9 4 15 0v11c-6 4-10-3-15 0"/>',
    eye: '<path d="M2 12q10-14 20 0Q12 26 2 12Z"/><circle cx="12" cy="12" r="3"/>',
    cursor: '<path d="M4 3 20 11l-6 2 4 6-3 2-4-6-4 5Z"/>',
    alert: '<path d="m12 3 10 17H2zm0 6v5m0 3h.01"/>',
    bowl: '<path d="M3 12h18q0 7-9 8-9-1-9-8ZM7 9 9 5m2 4 2-5m2 5 2-4"/>'
  };
  root.icon = name => `<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${lines[name]||''}</svg>`;
  document.querySelectorAll('[data-icon]').forEach(el=>{el.innerHTML=root.icon(el.dataset.icon);});
})(globalThis);
