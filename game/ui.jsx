// ====== KOTA MAKMUR — UI primitives ======
const { useState, useEffect, useRef, useCallback } = React;

// ---- Tombol dengan suara klik ----
function Btn({ children, onClick, variant = '', big, small, disabled, style, className = '' }) {
  return (
    <button
      className={`btn ${variant} ${big ? 'big' : ''} ${small ? 'small' : ''} ${className}`}
      style={style}
      disabled={disabled}
      onClick={(e) => { Sfx.click(); onClick && onClick(e); }}
    >{children}</button>
  );
}

// ---- Modal ----
function Modal({ children, wide, onClose, label }) {
  return (
    <div className="modal-veil" onClick={onClose ? (e) => { if (e.target === e.currentTarget) onClose(); } : undefined}>
      <div className={`modal ${wide ? 'wide' : ''}`} data-screen-label={label || undefined}>{children}</div>
    </div>
  );
}

// ---- Angka rupiah yang menghitung naik ----
function CountUp({ to, dur = 900, money = true, className = '' }) {
  const [v, setV] = useState(0);
  useEffect(() => {
    let raf, t0 = null;
    const tick = (t) => {
      if (t0 === null) t0 = t;
      const p = Math.min(1, (t - t0) / dur);
      const ease = 1 - Math.pow(1 - p, 3);
      setV(Math.round(to * ease));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [to, dur]);
  return <span className={`num ${className}`}>{money ? rupiah(v) : v.toLocaleString('id-ID')}</span>;
}

// ---- Koin terbang: dari elemen sumber ke target (#hud-wallet) ----
function flyCoins(fromEl, toSelector = '#hud-wallet', n = 8) {
  const to = document.querySelector(toSelector);
  if (!fromEl || !to) return;
  const f = fromEl.getBoundingClientRect();
  const t = to.getBoundingClientRect();
  const fx = f.left + f.width / 2, fy = f.top + f.height / 2;
  const tx = t.left + t.width / 2, ty = t.top + t.height / 2;
  for (let i = 0; i < n; i++) {
    const c = document.createElement('div');
    c.className = 'fly-coin';
    const jx = (Math.random() - 0.5) * 70, jy = (Math.random() - 0.5) * 50;
    c.style.left = (fx + jx - 11) + 'px';
    c.style.top = (fy + jy - 11) + 'px';
    c.style.transition = `transform ${550 + i * 60}ms cubic-bezier(.5,-0.2,.6,1), opacity 200ms ${400 + i * 60}ms`;
    document.body.appendChild(c);
    requestAnimationFrame(() => requestAnimationFrame(() => {
      c.style.transform = `translate(${tx - fx - jx}px, ${ty - fy - jy}px) scale(0.45)`;
      c.style.opacity = '0';
    }));
    setTimeout(() => c.remove(), 1100 + i * 60);
  }
  Sfx.coin();
}

// ---- Angka melayang (+500 skor, dll.) ----
function floatNum(targetSel, text, color) {
  const el = typeof targetSel === 'string' ? document.querySelector(targetSel) : targetSel;
  if (!el) return;
  const r = el.getBoundingClientRect();
  const d = document.createElement('div');
  d.textContent = text;
  d.style.cssText = `position:fixed;left:${r.left + r.width / 2}px;top:${r.top + r.height + 2}px;z-index:300;` +
    `font-family:var(--font-display);font-weight:700;font-size:19px;color:${color || 'var(--green-deep)'};` +
    'pointer-events:none;white-space:nowrap;animation:floatUp 1.5s ease-out both;text-shadow:0 1px 0 rgba(255,255,255,0.7)';
  document.body.appendChild(d);
  setTimeout(() => d.remove(), 1600);
}

// ---- Confetti ----
function confettiBurst(count = 70) {
  const colors = ['#e2702a', '#f2c14e', '#3e7c52', '#2a4a68', '#c94f38', '#fffdf4'];
  for (let i = 0; i < count; i++) {
    const b = document.createElement('div');
    b.className = 'confetti-bit';
    b.style.left = Math.random() * 100 + 'vw';
    b.style.background = colors[i % colors.length];
    b.style.borderRadius = Math.random() < 0.4 ? '50%' : '3px';
    b.style.transform = `rotate(${Math.random() * 360}deg)`;
    b.style.animation = `confettiFall ${2 + Math.random() * 2}s ${Math.random() * 0.7}s cubic-bezier(.3,.4,.6,1) both`;
    document.body.appendChild(b);
    setTimeout(() => b.remove(), 5200);
  }
}

// ---- Toast manager ----
function useToasts() {
  const [toasts, setToasts] = useState([]);
  const push = useCallback((msg, icon) => {
    const id = Date.now() + Math.random();
    setToasts((t) => [...t.slice(-2), { id, msg, icon }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 3200);
  }, []);
  const view = (
    <div>
      {toasts.map((t, i) => (
        <div className="toast" key={t.id} style={{ bottom: 26 + i * 62 + 'px' }}>
          {t.icon ? <ToastIcon kind={t.icon} /> : null}<span>{t.msg}</span>
        </div>
      ))}
    </div>
  );
  return [push, view];
}

function ToastIcon({ kind }) {
  const base = { width: 22, height: 22, borderRadius: '50%', flex: 'none', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 900, fontSize: 13 };
  if (kind === 'star') return <div style={{ ...base, background: '#f2c14e', color: '#7a5a14' }}>★</div>;
  if (kind === 'coin') return <div style={{ ...base, background: '#f2c14e', color: '#7a5a14', border: '2px solid #d9a430' }}>Rp</div>;
  if (kind === 'up') return <div style={{ ...base, background: '#3e7c52', color: '#fff' }}>▲</div>;
  if (kind === 'down') return <div style={{ ...base, background: '#c94f38', color: '#fff' }}>▼</div>;
  return <div style={{ ...base, background: '#2a4a68', color: '#fff' }}>i</div>;
}

// ---- Ikon peran geometris (CSS murni) ----
function RoleGlyph({ icon, color, size = 64 }) {
  const s = size / 64; // skala
  const wrap = { position: 'relative', width: size, height: size, flex: 'none' };
  if (icon === 'briefcase') return (
    <div style={wrap}>
      <div style={{ position: 'absolute', left: 8 * s, top: 22 * s, width: 48 * s, height: 32 * s, background: color, borderRadius: 7 * s }}></div>
      <div style={{ position: 'absolute', left: 24 * s, top: 13 * s, width: 16 * s, height: 12 * s, border: `${4 * s}px solid ${color}`, borderBottom: 'none', borderRadius: `${6 * s}px ${6 * s}px 0 0` }}></div>
      <div style={{ position: 'absolute', left: 28 * s, top: 33 * s, width: 8 * s, height: 8 * s, background: '#f2c14e', borderRadius: 2.5 * s }}></div>
    </div>
  );
  if (icon === 'laptop') return (
    <div style={wrap}>
      <div style={{ position: 'absolute', left: 13 * s, top: 14 * s, width: 38 * s, height: 26 * s, background: color, borderRadius: 5 * s }}></div>
      <div style={{ position: 'absolute', left: 18 * s, top: 19 * s, width: 28 * s, height: 16 * s, background: '#dff0e3', borderRadius: 2.5 * s }}></div>
      <div style={{ position: 'absolute', left: 7 * s, top: 42 * s, width: 50 * s, height: 7 * s, background: color, borderRadius: 4 * s }}></div>
    </div>
  );
  if (icon === 'store') return (
    <div style={wrap}>
      <div style={{ position: 'absolute', left: 11 * s, top: 26 * s, width: 42 * s, height: 26 * s, background: color, borderRadius: `0 0 ${6 * s}px ${6 * s}px` }}></div>
      <div style={{ position: 'absolute', left: 7 * s, top: 13 * s, width: 50 * s, height: 13 * s, borderRadius: `${7 * s}px ${7 * s}px 0 0`, background: `repeating-linear-gradient(90deg, #f2c14e 0 ${8 * s}px, #fffdf4 ${8 * s}px ${16 * s}px)`, border: `${2.5 * s}px solid ${color}` }}></div>
      <div style={{ position: 'absolute', left: 26 * s, top: 36 * s, width: 12 * s, height: 16 * s, background: '#fffdf4', borderRadius: `${5 * s}px ${5 * s}px 0 0` }}></div>
    </div>
  );
  if (icon === 'phone') return (
    <div style={wrap}>
      <div style={{ position: 'absolute', left: 20 * s, top: 9 * s, width: 24 * s, height: 46 * s, background: color, borderRadius: 7 * s }}></div>
      <div style={{ position: 'absolute', left: 24 * s, top: 14 * s, width: 16 * s, height: 30 * s, background: '#fde7d8', borderRadius: 3 * s }}></div>
      <div style={{ position: 'absolute', left: 46 * s, top: 12 * s, width: 11 * s, height: 11 * s, background: '#f2c14e', borderRadius: '50%' }}></div>
      <div style={{ position: 'absolute', left: 50 * s, top: 8 * s, width: 3.5 * s, height: 8 * s, background: '#d9a430', borderRadius: 2 * s, transform: 'rotate(30deg)' }}></div>
    </div>
  );
  if (icon === 'cross') return ( // tenaga ahli — tas medis dengan palang
    <div style={wrap}>
      <div style={{ position: 'absolute', left: 10 * s, top: 20 * s, width: 44 * s, height: 32 * s, background: color, borderRadius: 8 * s }}></div>
      <div style={{ position: 'absolute', left: 25 * s, top: 12 * s, width: 14 * s, height: 11 * s, border: `${4 * s}px solid ${color}`, borderBottom: 'none', borderRadius: `${6 * s}px ${6 * s}px 0 0` }}></div>
      <div style={{ position: 'absolute', left: 28.5 * s, top: 27 * s, width: 7 * s, height: 19 * s, background: '#fffdf4', borderRadius: 2 * s }}></div>
      <div style={{ position: 'absolute', left: 22.5 * s, top: 33 * s, width: 19 * s, height: 7 * s, background: '#fffdf4', borderRadius: 2 * s }}></div>
    </div>
  );
  if (icon === 'rings') return ( // pisah harta — sepasang cincin
    <div style={wrap}>
      <div style={{ position: 'absolute', left: 9 * s, top: 22 * s, width: 26 * s, height: 26 * s, border: `${6 * s}px solid ${color}`, borderRadius: '50%' }}></div>
      <div style={{ position: 'absolute', left: 30 * s, top: 22 * s, width: 26 * s, height: 26 * s, border: `${6 * s}px solid #d9a430`, borderRadius: '50%' }}></div>
      <div style={{ position: 'absolute', left: 18 * s, top: 12 * s, width: 9 * s, height: 9 * s, background: '#f2c14e', borderRadius: 2.5 * s, transform: 'rotate(45deg)' }}></div>
    </div>
  );
  if (icon === 'cane') return ( // pensiunan — kursi santai & tongkat
    <div style={wrap}>
      <div style={{ position: 'absolute', left: 12 * s, top: 14 * s, width: 8 * s, height: 36 * s, background: color, borderRadius: 5 * s }}></div>
      <div style={{ position: 'absolute', left: 12 * s, top: 32 * s, width: 32 * s, height: 8 * s, background: color, borderRadius: 4 * s }}></div>
      <div style={{ position: 'absolute', left: 38 * s, top: 32 * s, width: 7 * s, height: 18 * s, background: color, borderRadius: 4 * s }}></div>
      <div style={{ position: 'absolute', left: 48 * s, top: 16 * s, width: 5 * s, height: 34 * s, background: '#d9a430', borderRadius: 3 * s, transform: 'rotate(8deg)' }}></div>
      <div style={{ position: 'absolute', left: 44 * s, top: 12 * s, width: 11 * s, height: 5 * s, background: '#d9a430', borderRadius: 3 * s }}></div>
    </div>
  );
  return <div style={{ ...wrap, background: color, borderRadius: 14 }}></div>;
}

// ---- Indikator langkah ----
function StepDots({ total, current }) {
  return (
    <div style={{ display: 'flex', gap: 6, justifyContent: 'center' }}>
      {Array.from({ length: total }).map((_, i) => (
        <div key={i} style={{
          width: i === current ? 22 : 8, height: 8, borderRadius: 99,
          background: i <= current ? 'var(--orange)' : 'var(--line)',
          transition: 'all 0.3s',
        }}></div>
      ))}
    </div>
  );
}

Object.assign(window, { Btn, Modal, CountUp, flyCoins, confettiBurst, useToasts, RoleGlyph, StepDots, floatNum });
