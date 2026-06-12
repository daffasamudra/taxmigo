// ====== KOTA MAKMUR — Kota Pixel-Art 2D (side view, retro 16-bit) ======
// Kamera 2D dari samping seperti versi awal, semua visual sprite piksel.
// Slot bangunan & dekorasi tetap bisa dipilih pemain; zoom/pan/fullscreen tetap.

// ---------- Pabrik sprite ----------
const SPRC = {};
function sprite(key, w, h, draw) {
  if (!SPRC[key]) {
    const cv = document.createElement('canvas');
    cv.width = w; cv.height = h;
    const ctx = cv.getContext('2d');
    const P = (x, y, c) => { ctx.fillStyle = c; ctx.fillRect(x | 0, y | 0, 1, 1); };
    P.r = (x, y, ww, hh, c) => { ctx.fillStyle = c; ctx.fillRect(x | 0, y | 0, ww, hh); };
    draw(P, ctx);
    SPRC[key] = { url: cv.toDataURL(), w, h };
  }
  return SPRC[key];
}
function Spr({ s, style, className }) {
  return <div className={className} style={{
    position: 'absolute', width: s.w * 2, height: s.h * 2,
    backgroundImage: `url(${s.url})`, backgroundSize: `${s.w * 2}px ${s.h * 2}px`,
    backgroundRepeat: 'no-repeat', imageRendering: 'pixelated', ...style,
  }}></div>;
}

const OUT = '#2b2233'; // warna outline retro

// jendela 3×4 berderet
function wins(P, x0, y0, n, step, lit = '#fbe9b6') {
  for (let i = 0; i < n; i++) {
    P.r(x0 + i * step, y0, 3, 4, lit);
    P.r(x0 + i * step, y0 + 3, 3, 1, '#c9a86a');
  }
}
// atap segitiga
function triRoof(P, x0, y0, w, hh, c, ridge) {
  for (let j = 0; j < hh; j++) {
    const inset = Math.round((j / hh) * (w / 2));
    P.r(x0 + (w / 2) - (w / 2 - inset) , 0, 0, 0, c); // noop guard
    P.r(x0 + inset, y0 + hh - 1 - j, w - inset * 2, 1, j >= hh - 2 ? (ridge || c) : c);
  }
  P.r(x0, y0 + hh - 1, w, 1, OUT);
}

// ---------- Sprite lingkungan ----------
const grassTile = () => sprite('g2', 16, 10, (P) => {
  P.r(0, 0, 16, 10, '#8abf72');
  P.r(0, 0, 16, 1, '#a3d18c');
  [[2, 3], [7, 6], [12, 2], [10, 8], [4, 7], [14, 5]].forEach(([x, y]) => P(x, y, '#6f9e5c'));
  [[5, 2], [13, 7], [1, 8]].forEach(([x, y]) => P(x, y, '#a3d18c'));
});
const sideTile = () => sprite('sw2', 16, 8, (P) => {
  P.r(0, 0, 16, 8, '#cdbfa0');
  P.r(0, 0, 16, 1, '#e0d4b8');
  P.r(7, 1, 1, 7, '#b3a384'); P.r(15, 1, 1, 7, '#b3a384');
  P.r(0, 7, 16, 1, '#9c8d6e');
});
const roadTile = () => sprite('rd2', 24, 30, (P) => {
  P.r(0, 0, 24, 30, '#707a87');
  P.r(0, 0, 24, 2, '#8b95a1');
  P.r(0, 28, 24, 2, '#4d5560');
  P.r(2, 14, 10, 2, '#e8c04a');
  [[5, 5], [17, 22], [20, 8]].forEach(([x, y]) => P(x, y, '#646e7a'));
});
const sunSprite = () => sprite('sun2', 20, 20, (P) => {
  const rows = [[6, 4, 1], [4, 12, 1], [3, 14, 2], [2, 16, 4], [3, 14, 2], [4, 12, 1], [6, 4, 1]];
  let y = 6;
  P.r(6, 6, 8, 8, '#f9d56a');
  P.r(7, 5, 6, 10, '#f9d56a'); P.r(5, 7, 10, 6, '#f9d56a');
  P.r(8, 6, 3, 3, '#fce9a8');
  P.r(9, 0, 2, 3, '#f2c14e'); P.r(9, 17, 2, 3, '#f2c14e');
  P.r(0, 9, 3, 2, '#f2c14e'); P.r(17, 9, 3, 2, '#f2c14e');
  P(3, 3, '#f2c14e'); P(16, 3, '#f2c14e'); P(3, 16, '#f2c14e'); P(16, 16, '#f2c14e');
});
const cloudSprite = () => sprite('cloud', 26, 10, (P) => {
  P.r(2, 5, 22, 4, '#ffffff');
  P.r(6, 2, 7, 4, '#ffffff'); P.r(14, 3, 6, 3, '#ffffff');
  P.r(1, 8, 24, 1, '#dfe9ee');
});
const birdSprite = () => sprite('bird2', 10, 5, (P) => {
  P.r(0, 1, 3, 1, '#41576b'); P.r(2, 2, 2, 1, '#41576b');
  P.r(7, 1, 3, 1, '#41576b'); P.r(6, 2, 2, 1, '#41576b');
  P.r(4, 2, 2, 2, '#41576b');
});
const treeSprite = () => sprite('tree2', 16, 22, (P) => {
  const rows = [[2, 0], [4, 1], [6, 2], [7, 3], [7, 4], [7, 5], [6, 6], [5, 7], [3, 8]];
  rows.forEach(([hw, dy]) => P.r(8 - hw, dy + 1, hw * 2, 1, '#4c8f4f'));
  P.r(5, 2, 3, 2, '#66ab63'); P.r(3, 4, 2, 2, '#66ab63'); P.r(9, 6, 3, 2, '#3a7340');
  P.r(7, 10, 2, 6, '#7a5230'); P(6, 15, '#5e3e22');
});
const plotPad = () => sprite('plot2', 44, 12, (P) => {
  P.r(1, 4, 42, 7, '#a98e5f');
  P.r(1, 4, 42, 1, '#c4ab78');
  P.r(1, 10, 42, 1, '#7d6743');
  for (let x = 0; x < 44; x += 4) { P(x, 3, '#f3e6bd'); P(x + 1, 3, '#f3e6bd'); }
  P.r(21, 5, 2, 5, '#f3e6bd'); P.r(19, 7, 6, 1, '#f3e6bd');
});
const carSprite = (color, cab) => sprite('car_' + color, 16, 9, (P) => {
  P.r(1, 3, 14, 4, color);
  P.r(4, 1, 7, 3, cab);
  P.r(5, 2, 4, 2, '#cfe9f5');
  P(1, 3, OUT); P(14, 3, OUT);
  P.r(3, 7, 2, 2, OUT); P.r(11, 7, 2, 2, OUT);
  P(15, 4, '#fbe9b6');
});
const walkerSprite = (color) => sprite('walk_' + color, 6, 9, (P) => {
  P.r(2, 0, 2, 2, '#e8b88a');
  P.r(1, 2, 4, 4, color);
  P.r(1, 6, 1, 2, '#3a3145'); P.r(4, 6, 1, 2, '#3a3145');
});

// ---------- Sprite bangunan (tampak depan) ----------
const BLD_SPR = {
  taman: () => sprite('s_taman', 44, 26, (P) => {
    P.r(2, 22, 40, 4, '#79b06b'); P.r(2, 22, 40, 1, '#94c483');
    // dua pohon
    [[10, 2], [32, 5]].forEach(([bx, by]) => {
      [[2, 0], [4, 1], [5, 2], [5, 3], [4, 4], [2, 5]].forEach(([hw, dy]) => P.r(bx - hw, by + dy, hw * 2, 1, '#4c8f4f'));
      P.r(bx - 1, by + 6, 2, 16 - by, '#7a5230');
    });
    P.r(18, 17, 8, 2, '#c9a86a'); P.r(18, 19, 1, 3, '#8a6238'); P.r(25, 19, 1, 3, '#8a6238');
  }),
  sekolah: () => sprite('s_sekolah', 44, 30, (P) => {
    triRoof(P, 0, 0, 44, 8, '#a8512f', '#c9683f');
    P.r(2, 8, 40, 21, '#e8a25c');
    P.r(2, 8, 40, 1, '#f0bd84');
    wins(P, 6, 12, 3, 7, '#fbe9b6'); wins(P, 27, 12, 2, 7, '#fbe9b6');
    P.r(19, 21, 6, 8, '#6e4a2f'); P(23, 25, '#f2c14e');
    P.r(2, 28, 40, 1, OUT);
    P.r(38, 0, 1, 8, '#5a4632'); P.r(39, 0, 5, 3, '#d94f38');
  }),
  puskes: () => sprite('s_puskes', 36, 26, (P) => {
    P.r(0, 0, 36, 5, '#3e7c52'); P.r(0, 0, 36, 1, '#549a68');
    P.r(2, 5, 32, 20, '#f4ede0');
    P.r(2, 5, 32, 1, '#fffdf4');
    P.r(15, 7, 6, 2, '#3e7c52'); P.r(17, 5, 2, 6, '#3e7c52');
    wins(P, 5, 14, 2, 7, '#bcd9c8'); wins(P, 24, 14, 1, 7, '#bcd9c8');
    P.r(15, 18, 6, 7, '#6e8a78');
    P.r(2, 24, 32, 1, OUT);
  }),
  perpus: () => sprite('s_perpus', 40, 30, (P) => {
    P.r(0, 0, 40, 6, '#2a4a68'); P.r(0, 0, 40, 1, '#3d648a');
    P.r(2, 6, 36, 22, '#8fa9c0');
    P.r(2, 6, 36, 1, '#aac0d4');
    for (let i = 0; i < 4; i++) { P.r(5 + i * 9, 9, 4, 12, '#dceaf5'); P.r(5 + i * 9, 20, 4, 1, '#5d7b99'); }
    P.r(16, 22, 8, 6, '#33425a');
    P.r(2, 27, 36, 1, OUT); P.r(0, 28, 40, 2, '#9c8d6e');
  }),
  pasar: () => sprite('s_pasar', 44, 24, (P) => {
    for (let x = 0; x < 44; x += 6) P.r(x, 0, 6, 6, (x / 6) % 2 ? '#f4ede0' : '#d94f38');
    P.r(0, 6, 44, 1, OUT);
    P.r(2, 7, 40, 16, '#f0d9a8');
    [[6, 11], [19, 11], [32, 11]].forEach(([x, y]) => { P.r(x, y, 7, 9, '#a8784a'); P.r(x, y, 7, 1, '#c1955f'); P.r(x + 1, y + 2, 5, 3, '#7a5230'); });
    P.r(2, 22, 40, 1, OUT);
  }),
  rs: () => sprite('s_rs', 38, 42, (P) => {
    P.r(0, 0, 38, 8, '#c94f38'); P.r(0, 0, 38, 1, '#e0705a');
    P.r(15, 3, 8, 2, '#f4ede0'); P.r(18, 1, 2, 6, '#f4ede0');
    P.r(2, 8, 34, 33, '#f4ede0');
    P.r(2, 8, 34, 1, '#fffdf4');
    wins(P, 5, 12, 3, 6, '#cfe2ee'); wins(P, 24, 12, 2, 6, '#cfe2ee');
    wins(P, 5, 20, 3, 6, '#cfe2ee'); wins(P, 24, 20, 2, 6, '#cfe2ee');
    wins(P, 5, 28, 3, 6, '#cfe2ee'); wins(P, 24, 28, 2, 6, '#cfe2ee');
    P.r(16, 34, 6, 7, '#9eb6c6');
    P.r(2, 40, 34, 1, OUT);
  }),
  kampus: () => sprite('s_kampus', 48, 36, (P) => {
    // kubah emas
    [[3, 0], [6, 1], [8, 2], [9, 3], [9, 4]].forEach(([hw, dy]) => P.r(24 - hw, dy + 2, hw * 2, 1, dy > 2 ? '#d9a430' : '#f2c14e'));
    P(23, 0, '#f2c14e'); P(24, 1, '#f2c14e');
    P.r(12, 7, 24, 3, '#7d6243');
    P.r(0, 10, 48, 3, '#7d6243'); P.r(0, 10, 48, 1, '#97795a');
    P.r(2, 13, 44, 21, '#d8b56a');
    for (let i = 0; i < 5; i++) P.r(5 + i * 9, 14, 3, 14, '#e8cf92');
    P.r(20, 26, 8, 8, '#6e4a2f');
    wins(P, 6, 16, 2, 18, '#fbe9b6');
    P.r(2, 33, 44, 1, OUT); P.r(0, 34, 48, 2, '#9c8d6e');
  }),
  stadion: () => sprite('s_stadion', 56, 24, (P) => {
    P.r(2, 6, 52, 16, '#33597f');
    P.r(2, 6, 52, 2, '#4a6f93');
    P.r(0, 4, 56, 3, '#f4ede0');
    P.r(4, 10, 6, 6, '#27486b'); P.r(46, 10, 6, 6, '#27486b');
    P.r(14, 9, 28, 9, '#5d9a6c'); P.r(14, 9, 28, 1, '#74b282');
    P.r(26, 11, 4, 5, 'rgba(255,255,255,0.75)');
    P.r(2, 21, 52, 1, OUT);
    P.r(6, 0, 2, 5, '#f4ede0'); P.r(48, 0, 2, 5, '#f4ede0');
  }),
};
const houseSprite = () => sprite('s_house', 28, 24, (P) => {
  triRoof(P, 0, 0, 28, 7, '#b3543a', '#cf6b4a');
  P.r(2, 7, 24, 16, '#efdfb6');
  P.r(2, 7, 24, 1, '#f7ecca');
  P.r(5, 11, 4, 5, '#fbe9b6'); P.r(5, 14, 4, 1, '#c9a86a');
  P.r(17, 13, 6, 10, '#6e4a2f'); P(21, 18, '#f2c14e');
  P.r(2, 22, 24, 1, OUT);
});
const parkSprite = () => sprite('s_park', 36, 22, (P) => {
  P.r(2, 18, 32, 4, '#79b06b'); P.r(2, 18, 32, 1, '#94c483');
  [[2, 0], [4, 1], [5, 2], [5, 3], [4, 4], [2, 5]].forEach(([hw, dy]) => P.r(10 - hw, dy + 2, hw * 2, 1, '#4c8f4f'));
  P.r(9, 8, 2, 10, '#7a5230');
  [[24, 14], [29, 15], [20, 15]].forEach(([x, y]) => { P(x, y, '#d94f38'); P(x, y - 1, '#f2c14e'); });
  P.r(24, 16, 1, 2, '#3a7340'); P.r(29, 17, 1, 1, '#3a7340'); P.r(20, 17, 1, 1, '#3a7340');
});
const fountainSprite = () => sprite('s_fountain', 24, 22, (P) => {
  P.r(2, 16, 20, 5, '#b9c2bb'); P.r(2, 16, 20, 1, '#d2dad4');
  P.r(4, 17, 16, 3, '#5da6c9');
  P.r(9, 12, 6, 4, '#b9c2bb');
  P.r(11, 4, 2, 9, '#8ecde2');
  P(9, 5, '#ffffff'); P(14, 3, '#ffffff'); P(11, 1, '#ffffff'); P(13, 7, '#cfe9f5');
  P.r(2, 20, 20, 1, '#8f9a92');
});

// ---------- Tata letak dunia ----------
const PXW = (() => {
  const seq = ['tree', 'house', 'plot', 'decor', 'plot', 'tree', 'decor', 'plot', 'house', 'plot', 'decor', 'tree', 'plot', 'decor', 'house', 'plot', 'tree', 'plot', 'decor', 'house', 'plot', 'decor', 'tree'];
  const wOf = { tree: 24, house: 48, plot: 88, decor: 36 };
  const gap = 8;
  let x = 16;
  const items = [];
  seq.forEach((kind) => {
    items.push({ kind, x, w: wOf[kind] });
    x += wOf[kind] + gap;
  });
  const w = x + 8;
  const bslots = items.filter((i) => i.kind === 'plot').map((i) => i.x + i.w / 2);
  const dslots = items.filter((i) => i.kind === 'decor').map((i) => i.x + i.w / 2);
  const houses = items.filter((i) => i.kind === 'house').map((i) => i.x + i.w / 2);
  const trees = items.filter((i) => i.kind === 'tree').map((i) => i.x + i.w / 2);
  return { w, h: 260, base: 204, bslots, dslots, houses, trees };
})();

function isoDefaultPlaced(builtCount) {
  const out = {};
  for (let i = 0; i < Math.min(builtCount, BUILDINGS.length); i++) out[BUILDINGS[i].id] = [i, 0];
  return out;
}
const ISO_PLOTS = PXW.bslots.map((x, i) => [i, 0]);

// ---------- Komponen utama ----------
function CityScape({ built = 0, placedB, decor = [], pending = null, onPlace, height = 300 }) {
  // normalisasi slot bangunan (kompatibel dgn save lama koordinat iso)
  const effPlaced = React.useMemo(() => {
    const eff = {}; const used = new Set();
    Object.entries(placedB || {}).forEach(([bid, v]) => {
      let s = Array.isArray(v) ? v[0] : v;
      if (typeof s !== 'number' || s < 0 || s >= PXW.bslots.length || used.has(s)) s = null;
      if (s !== null && BUILDINGS.some((b) => b.id === bid)) { eff[bid] = s; used.add(s); }
    });
    for (let i = 0; i < Math.min(built, BUILDINGS.length); i++) {
      const bid = BUILDINGS[i].id;
      if (eff[bid] == null) {
        const free = PXW.bslots.findIndex((_, idx) => !used.has(idx));
        if (free >= 0) { eff[bid] = free; used.add(free); }
      }
    }
    return eff;
  }, [placedB, built]);
  const effDecor = React.useMemo(() => {
    const out = []; const used = new Set();
    (decor || []).forEach((d) => {
      let s = (typeof d.r === 'number' && d.c === 0 && d.r >= 0 && d.r < PXW.dslots.length && !used.has(d.r)) ? d.r : -1;
      if (s < 0) s = PXW.dslots.findIndex((_, i) => !used.has(i));
      if (s >= 0) { used.add(s); out.push({ type: d.type, slot: s }); }
    });
    return out;
  }, [decor]);

  const [info, setInfo] = React.useState(null);
  const [cam, setCam] = React.useState({ x: 0, y: 0, z: 0.5, auto: true });
  const [fs, setFs] = React.useState(false);
  const wrapRef = React.useRef(null);
  const fitRef = React.useRef(0.5);
  const infoTimer = React.useRef(null);
  const drag = React.useRef(null);
  const pinch = React.useRef(null);
  const moved = React.useRef(0);

  const pop = 120 + Object.keys(effPlaced).length * 45 + effDecor.length * 8;
  const usedB = new Set(Object.values(effPlaced));
  const usedD = new Set(effDecor.map((d) => d.slot));

  // pas-kan zoom dengan lebar wadah (sekali + saat resize/fullscreen)
  React.useEffect(() => {
    const el = wrapRef.current; if (!el) return;
    const fit = () => {
      const z = Math.max(0.45, Math.min(1.2, el.clientWidth / PXW.w));
      fitRef.current = z;
      setCam((c) => (c.auto ? { x: 0, y: 0, z, auto: true } : c));
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    return () => ro.disconnect();
  }, [fs]);

  // saat mode penempatan: geser kamera ke slot kosong pertama
  const pendKey = pending ? pending.kind + ':' + (pending.id || pending.type || '') : null;
  React.useEffect(() => {
    if (!pendKey) return;
    const free = pending.kind === 'b'
      ? PXW.bslots.filter((_, i) => !usedB.has(i))
      : PXW.dslots.filter((_, i) => !usedD.has(i));
    if (free.length) setCam((c) => clampCam({ ...c, x: -(free[0] - PXW.w / 2) * c.z, y: 0, auto: false }));
  }, [pendKey]);

  function showInfo(text) {
    if (window.Sfx) Sfx.pop();
    setInfo(text);
    clearTimeout(infoTimer.current);
    infoTimer.current = setTimeout(() => setInfo(null), 3200);
  }
  React.useEffect(() => () => clearTimeout(infoTimer.current), []);

  // --- kamera: pan baru aktif SETELAH gerakan nyata (agar ketukan tetap jadi klik) ---
  function onPointerDown(e) {
    if (pinch.current) return;
    if (e.isPrimary === false && drag.current) {
      pinch.current = { d0: 0, z0: cam.z, p: [drag.current.ev, e] };
      return;
    }
    drag.current = { sx: e.clientX, sy: e.clientY, cx: cam.x, cy: cam.y, ev: e, el: e.currentTarget, id: e.pointerId, captured: false };
    moved.current = 0;
  }
  function onPointerMove(e) {
    if (pinch.current) {
      const [a] = pinch.current.p;
      const d = Math.hypot(e.clientX - a.clientX, e.clientY - a.clientY);
      if (!pinch.current.d0) pinch.current.d0 = d;
      else {
        const nz = pinch.current.z0 * (d / pinch.current.d0);
        setCam((c) => clampCam({ ...c, z: nz, auto: false }));
      }
      return;
    }
    if (!drag.current) return;
    const dx = e.clientX - drag.current.sx, dy = e.clientY - drag.current.sy;
    moved.current = Math.max(moved.current, Math.abs(dx) + Math.abs(dy));
    if (moved.current > 6) {
      if (!drag.current.captured) {
        try { drag.current.el.setPointerCapture(drag.current.id); } catch (err) {}
        drag.current.captured = true;
      }
      const nx = drag.current.cx + dx, ny = drag.current.cy + dy;
      setCam((c) => clampCam({ ...c, x: nx, y: ny, auto: false }));
    }
  }
  function onPointerUp() { drag.current = null; pinch.current = null; }
  // Batas kamera: peta tidak boleh digeser keluar pandangan,
  // dan zoom-out minimum = pas-layar (tidak terlihat area di luar peta).
  function clampCam(c) {
    const el = wrapRef.current; if (!el) return c;
    const z = Math.min(2.4, Math.max(fitRef.current, c.z));
    const cw = el.clientWidth, ch = el.clientHeight;
    const mx = Math.max(0, (PXW.w * z - cw) / 2);
    const my = Math.max(0, PXW.h * z - ch);
    return { ...c, z, x: Math.min(mx, Math.max(-mx, c.x)), y: Math.min(my, Math.max(0, c.y)) };
  }
  function onWheel(e) {
    e.preventDefault();
    setCam((c) => clampCam({ ...c, z: c.z * (e.deltaY < 0 ? 1.12 : 0.89), auto: false }));
  }
  function tap(fn) { return () => { if (moved.current <= 6) fn(); }; }

  // ---------- susun dunia ----------
  const objects = [];
  const base = PXW.base;

  // pohon tetap
  PXW.trees.forEach((cx, i) => {
    const s = treeSprite();
    objects.push(
      <div key={'t' + i} style={{ position: 'absolute', left: cx - s.w, top: base - s.h * 2, width: s.w * 2, height: s.h * 2, transformOrigin: 'bottom center', animation: `treeSway ${2.8 + (i % 3) * 0.5}s ease-in-out ${i * 0.4}s infinite alternate` }}>
        <Spr s={s} />
      </div>
    );
  });
  // rumah warga
  PXW.houses.forEach((cx, i) => {
    const s = houseSprite();
    objects.push(
      <div key={'h' + i} className="bld-btn" onClick={tap(() => showInfo('Rumah warga — mereka menikmati fasilitas yang kamu bangun!'))}
        style={{ position: 'absolute', left: cx - s.w, top: base - s.h * 2, width: s.w * 2, height: s.h * 2, cursor: 'pointer' }}>
        <Spr s={s} />
      </div>
    );
  });
  // slot bangunan
  PXW.bslots.forEach((cx, slot) => {
    const entry = Object.entries(effPlaced).find(([, sl]) => sl === slot);
    const hlB = pending && pending.kind === 'b' && !entry;
    if (entry) {
      const b = BUILDINGS.find((x) => x.id === entry[0]);
      const s = BLD_SPR[b.id]();
      objects.push(
        <div key={'b' + b.id} className="bld-btn" onClick={tap(() => showInfo(`${b.nama} — ${b.desc} Dibangun dari pajakmu!`))}
          style={{ position: 'absolute', left: cx - s.w, top: base - s.h * 2, width: s.w * 2, height: s.h * 2, cursor: 'pointer' }}>
          <Spr s={s} />
          <div className="px-label" style={{ position: 'absolute', left: '50%', top: -15, transform: 'translateX(-50%)' }}>{b.nama}</div>
        </div>
      );
    } else {
      const s = plotPad();
      const next = BUILDINGS[Object.keys(effPlaced).length];
      objects.push(
        <div key={'p' + slot} onClick={tap(hlB && onPlace ? () => onPlace(slot, 0) : () => showInfo(next ? `Kavling kosong — bayar pajak & kumpulkan dana untuk membangun ${next.nama}!` : 'Kavling kosong untuk pembangunan berikutnya.'))}
          style={{ position: 'absolute', left: cx - s.w, top: base - s.h * 2 + 2, width: s.w * 2, height: s.h * 2, cursor: 'pointer' }}>
          <Spr s={s} />
          {hlB && <div style={{ position: 'absolute', inset: '-6px -4px', borderRadius: 6, background: 'rgba(242,193,78,0.55)', border: '2px solid #d9a430', animation: 'tilePulse 1s ease-in-out infinite' }}></div>}
        </div>
      );
    }
  });
  // slot dekorasi
  PXW.dslots.forEach((cx, slot) => {
    const d = effDecor.find((x) => x.slot === slot);
    const hlD = pending && pending.kind === 'd' && !d;
    if (d) {
      const nama = DECOR.find((x) => x.id === d.type);
      let s = treeSprite(), sway = d.type === 'pohon';
      if (d.type === 'taman2') s = parkSprite();
      if (d.type === 'airmancur') s = fountainSprite();
      objects.push(
        <div key={'d' + slot} className="bld-btn" onClick={tap(() => showInfo(`${nama ? nama.nama : 'Dekorasi'} — kotamu makin asri!`))}
          style={{ position: 'absolute', left: cx - s.w, top: base - s.h * 2, width: s.w * 2, height: s.h * 2, cursor: 'pointer' }}>
          <div style={{ position: 'absolute', inset: 0, transformOrigin: 'bottom center', animation: sway ? 'treeSway 3s ease-in-out infinite alternate' : 'none' }}>
            <Spr s={s} />
          </div>
        </div>
      );
    } else if (hlD) {
      objects.push(
        <div key={'d' + slot} onClick={tap(() => onPlace(slot, 0))}
          style={{ position: 'absolute', left: cx - 36, top: base - 26, width: 72, height: 30, cursor: 'pointer', borderRadius: 6, background: 'rgba(242,193,78,0.55)', border: '2px solid #d9a430', animation: 'tilePulse 1s ease-in-out infinite' }}></div>
      );
    }
  });

  const cloud = cloudSprite(), bird = birdSprite(), sun = sunSprite();
  const g = grassTile(), sw = sideTile(), rd = roadTile();

  return (
    <div ref={wrapRef}
      onPointerDown={onPointerDown} onPointerMove={onPointerMove} onPointerUp={onPointerUp} onPointerCancel={onPointerUp} onWheel={onWheel}
      style={{
        position: fs ? 'fixed' : 'relative', inset: fs ? 0 : 'auto', zIndex: fs ? 80 : 'auto',
        width: fs ? 'auto' : '100%', height: fs ? 'auto' : height,
        borderRadius: fs ? 0 : 'var(--r-lg)', overflow: 'hidden',
        border: fs ? 'none' : '2.5px solid var(--line)',
        background: 'linear-gradient(180deg, #9ed0e4 0%, #c3e2ea 62%, #d8ecd8 100%)',
        touchAction: 'none', cursor: 'grab', userSelect: 'none',
      }}>
      {/* dunia 2D — dijangkar ke dasar panel */}
      <div style={{ position: 'absolute', left: '50%', bottom: 0, width: PXW.w, height: PXW.h, marginLeft: -PXW.w / 2, transformOrigin: 'center bottom', transform: `translate(${cam.x}px, ${cam.y}px) scale(${cam.z})` }}>
        {/* matahari + awan + burung */}
        <Spr s={sun} style={{ right: 60, top: 14, left: 'auto' }} />
        <div style={{ position: 'absolute', left: 0, top: 24, animation: 'cloudDrift 70s linear infinite' }}><Spr s={cloud} style={{ position: 'relative' }} /></div>
        <div style={{ position: 'absolute', left: 0, top: 64, animation: 'cloudDrift 95s linear 20s infinite', opacity: 0.85, transform: 'scale(0.7)' }}><Spr s={cloud} style={{ position: 'relative' }} /></div>
        <div style={{ position: 'absolute', left: 0, top: 40, animation: 'cloudDrift 84s linear 45s infinite', opacity: 0.92 }}><Spr s={cloud} style={{ position: 'relative' }} /></div>
        <div style={{ position: 'absolute', width: 20, height: 10, animation: 'birdGlide 30s linear 2s infinite' }}><Spr s={bird} /></div>
        <div style={{ position: 'absolute', width: 20, height: 10, animation: 'birdGlide 44s linear 17s infinite', transform: 'scale(0.7)' }}><Spr s={bird} /></div>

        {/* tanah: rumput + trotoar + jalan — diperpanjang melewati batas dunia
            agar tepi peta tak pernah terlihat terpotong di panel selebar apa pun */}
        <div style={{ position: 'absolute', left: -2048, top: base - 6, width: PXW.w + 4096, height: 20, backgroundImage: `url(${g.url})`, backgroundSize: '32px 20px', backgroundRepeat: 'repeat-x', imageRendering: 'pixelated' }}></div>
        <div style={{ position: 'absolute', left: -2048, top: base + 14, width: PXW.w + 4096, height: 16, backgroundImage: `url(${sw.url})`, backgroundSize: '32px 16px', backgroundRepeat: 'repeat-x', imageRendering: 'pixelated' }}></div>
        <div style={{ position: 'absolute', left: -2048, top: base + 30, width: PXW.w + 4096, height: 60, backgroundImage: `url(${rd.url})`, backgroundSize: '48px 60px', backgroundRepeat: 'repeat-x', imageRendering: 'pixelated' }}></div>

        {objects}

        {/* lalu lintas */}
        {[
          { c: '#c94f38', cab: '#e0705a', dur: 16, delay: 0, rev: false, top: base + 34 },
          { c: '#33597f', cab: '#5379a0', dur: 24, delay: 7, rev: true, top: base + 54 },
          { c: '#e2962a', cab: '#f0b65a', dur: 20, delay: 12, rev: false, top: base + 34 },
        ].map((cfg, i) => (
          <div key={'car' + i} style={{ position: 'absolute', width: 32, height: 18, top: cfg.top, animation: `carDrive ${cfg.dur}s linear ${cfg.delay}s infinite ${cfg.rev ? 'reverse' : ''}` }}>
            <Spr s={carSprite(cfg.c, cfg.cab)} style={{ transform: cfg.rev ? 'scaleX(-1)' : 'none' }} />
          </div>
        ))}
        {[
          { c: '#b3622e', dur: 50, delay: 2, rev: false },
          { c: '#3e7c52', dur: 62, delay: 18, rev: true },
          { c: '#a8504f', dur: 56, delay: 33, rev: false },
        ].map((cfg, i) => (
          <div key={'w' + i} style={{ position: 'absolute', width: 12, height: 18, top: base + 12 - 18, animation: `walkerMove ${cfg.dur}s linear ${cfg.delay}s infinite ${cfg.rev ? 'reverse' : ''}` }}>
            <div style={{ animation: 'walkerBob 0.4s ease-in-out infinite alternate' }}><Spr s={walkerSprite(cfg.c)} /></div>
          </div>
        ))}
      </div>

      {/* lencana populasi */}
      <div className="city-badge">
        <span style={{ display: 'inline-flex' }}>
          <span style={{ width: 8, height: 8, borderRadius: 2, background: '#33597f' }}></span>
          <span style={{ width: 8, height: 8, borderRadius: 2, background: '#b3622e', marginLeft: -2 }}></span>
          <span style={{ width: 8, height: 8, borderRadius: 2, background: '#3e7c52', marginLeft: -2 }}></span>
        </span>
        ≈{pop.toLocaleString('id-ID')} WARGA
      </div>

      {/* info */}
      {info && <div className="city-info">{info}</div>}
      {pending && <div className="city-info" style={{ top: 'auto', bottom: 12, borderColor: '#f2c14e', color: '#ffe9a8' }}>KETUK TEMPAT KUNING MENYALA UNTUK MENEMPATKAN!</div>}

      {/* efek CRT retro */}
      <div style={{
        position: 'absolute', inset: 0, zIndex: 60, pointerEvents: 'none',
        opacity: 'var(--crt, 0.5)',
        background: 'repeating-linear-gradient(0deg, rgba(15,25,35,0.14) 0 1px, transparent 1px 3px), radial-gradient(ellipse at center, transparent 55%, rgba(20,30,45,0.22) 100%)',
      }}></div>

      {/* kontrol kamera */}
      <div style={{ position: 'absolute', right: 10, top: 10, display: 'flex', flexDirection: 'column', gap: 6, zIndex: 70 }}>
        <button className="iso-ctl" title="Perbesar" onClick={() => setCam((c) => clampCam({ ...c, z: c.z * 1.25, auto: false }))}>+</button>
        <button className="iso-ctl" title="Perkecil" onClick={() => setCam((c) => clampCam({ ...c, z: c.z * 0.8, auto: false }))}>−</button>
        <button className="iso-ctl" title="Pulihkan tampilan" onClick={() => setCam({ x: 0, y: 0, z: fitRef.current, auto: true })}>⌖</button>
        <button className="iso-ctl" title={fs ? 'Keluar layar penuh' : 'Layar penuh'} onClick={() => { Sfx.click(); setFs(!fs); setCam({ x: 0, y: 0, z: fitRef.current, auto: true }); }}>{fs ? '✕' : '⛶'}</button>
      </div>
    </div>
  );
}

Object.assign(window, { CityScape, isoDefaultPlaced, ISO_PLOTS });
