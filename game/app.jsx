// ====== TAXMIGO — App Utama ======
const TWEAK_DEFAULTS = /*EDITMODE-BEGIN*/{
  "accent": "#e2702a",
  "speed": 1,
  "crt": true
}/*EDITMODE-END*/;

const SAVE_KEY = 'taxmigo_save_v1';
const GAME_PHASES = ['menu', 'role', 'hitung', 'materi', 'kuis', 'manfaat', 'hasil'];

function freshGame(roleId, cityName) {
  return {
    phase: 'menu', role: roleId, cityName,
    score: 0, fund: 0, built: 0,
    placedB: {}, decor: [], pendingBuilds: [], pendingDecor: null,
    materiRead: [], hitungDone: false,
    kuisDone: false, kuisBenar: 0,
    manfaatRead: false, sortDone: false,
    badges: [],
  };
}

// ---------- HUD ----------
function Hud({ g, soundOn, onSound, onHome }) {
  const li = getLevelIdx(g.score);
  const lv = LEVELS[li], next = LEVELS[li + 1];
  const prog = next ? (g.score - lv.min) / (next.min - lv.min) : 1;
  return (
    <div className="hud">
      <button className="hud-icon" title="Kembali" onClick={() => { Sfx.click(); onHome(); }}>
        <div style={{ width: 0, height: 0, borderLeft: '6px solid transparent', borderRight: '6px solid transparent', borderBottom: '9px solid var(--navy)' }}></div>
      </button>
      <div className="hud-stat" id="hud-score">
        <div style={{ width: 18, height: 18, borderRadius: '50%', background: 'var(--yellow)', border: '2px solid var(--yellow-deep)', flex: 'none', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 10, fontWeight: 900, color: '#7a5a14' }}>★</div>
        <span className="num" style={{ color: 'var(--orange-deep)' }}>{g.score.toLocaleString('id-ID')} Poin</span>
      </div>
      <div className="hud-stat" style={{ gap: 9 }}>
        <span className="lbl">{lv.nama}</span>
        <div className="xpbar"><div style={{ width: prog * 100 + '%' }}></div></div>
      </div>
      <div className="hud-stat" id="hud-fund">
        <span className="lbl">Dana</span>
        <span className="num" style={{ color: 'var(--green-deep)' }}>{g.fund}</span>
      </div>
      <div style={{ flex: 1 }}></div>
      <button className="hud-icon" title={soundOn ? 'Matikan suara' : 'Nyalakan suara'} onClick={onSound} style={{ opacity: soundOn ? 1 : 0.45 }}>
        <span style={{ fontSize: 14 }}>{soundOn ? '🔊' : '🔇'}</span>
      </button>
    </div>
  );
}

// ---------- APP ----------
function App() {
  const [t, setTweak] = useTweaks(TWEAK_DEFAULTS);
  const [g, setG] = React.useState(() => {
    try {
      const s = JSON.parse(localStorage.getItem(SAVE_KEY));
      if (s && s.role) return { phase: 'title', resume: { ...s, phase: 'menu' } };
    } catch (e) {}
    return { phase: 'title' };
  });
  const [overlay, setOverlay] = React.useState(null); // sort | shop
  const [soundOn, setSoundOn] = React.useState(() => localStorage.getItem('taxmigo_sound') !== '0');
  const [pushToast, toastView] = useToasts();
  const prevLevel = React.useRef(null);

  // Tweaks → CSS variables
  React.useEffect(() => {
    const root = document.documentElement.style;
    root.setProperty('--orange', t.accent);
    root.setProperty('--orange-deep', `color-mix(in oklab, ${t.accent}, black 28%)`);
    root.setProperty('--orange-soft', `color-mix(in oklab, ${t.accent}, white 80%)`);
    root.setProperty('--spd', t.speed);
    root.setProperty('--crt', t.crt ? 0.5 : 0);
  }, [t.accent, t.speed, t.crt]);

  React.useEffect(() => { Sfx.setOn(soundOn); localStorage.setItem('taxmigo_sound', soundOn ? '1' : '0'); }, [soundOn]);

  // simpan progres
  React.useEffect(() => {
    if (g.role && GAME_PHASES.includes(g.phase)) {
      const { resume, ...save } = g;
      localStorage.setItem(SAVE_KEY, JSON.stringify(save));
    }
  }, [g]);

  // deteksi naik level (Pemula → Novice → … → Master)
  React.useEffect(() => {
    if (!g.role) return;
    const li = getLevelIdx(g.score || 0);
    if (prevLevel.current === null) { prevLevel.current = li; return; }
    if (li > prevLevel.current) {
      pushToast(`Naik level: ${LEVELS[li].nama}! ${LEVELS[li].desc}`, 'star');
      Sfx.level();
      confettiBurst(45);
    }
    prevLevel.current = li;
  }, [g.score]);

  // badge & reward — cek tiap perubahan state
  React.useEffect(() => {
    if (!g.role) return;
    const earned = BADGES.filter((b) => b.check(g)).map((b) => b.id);
    const baru = earned.filter((id) => !(g.badges || []).includes(id));
    if (baru.length) {
      baru.forEach((id) => {
        const b = BADGES.find((x) => x.id === id);
        pushToast(`Badge baru: ${b.icon} ${b.nama}!`, 'star');
      });
      Sfx.good();
      setG((o) => ({ ...o, badges: [...(o.badges || []), ...baru] }));
    }
  }, [g]);

  const patch = (fn) => setG((old) => ({ ...old, ...fn(old) }));
  const goTo = (phase) => { setG((o) => ({ ...o, phase })); window.scrollTo(0, 0); };

  // ----- pilih peran (+50 poin pertama kali) -----
  function pickRole(roleId, cityName) {
    Sfx.whoosh();
    setG((old) => {
      if (old.role) {
        // ganti peran di tengah permainan — tanpa poin tambahan
        pushToast('Peran diganti — skenario perhitunganmu ikut berubah!', 'i');
        return { ...old, role: roleId, cityName, phase: 'menu' };
      }
      const game = freshGame(roleId, cityName);
      game.score = POIN.PERAN;
      game.fund = FUND.PERAN;
      setTimeout(() => pushToast(`Peran dipilih! +${POIN.PERAN} poin`, 'star'), 200);
      return game;
    });
    window.scrollTo(0, 0);
  }

  // ----- modul materi (+50 poin per modul) -----
  function readMateri(id) {
    patch((o) => {
      if ((o.materiRead || []).includes(id)) return {};
      const read = [...(o.materiRead || []), id];
      pushToast(`Modul dibaca! +${POIN.MATERI} poin (${read.length}/5 modul)`, 'star');
      return { materiRead: read, score: o.score + POIN.MATERI, fund: o.fund + FUND.MATERI };
    });
    floatNum('#hud-score', `+${POIN.MATERI}`, 'var(--orange-deep)');
  }

  // ----- simulasi hitung (+100 poin sekali) -----
  function doneHitung(adaHasil) {
    patch((o) => {
      if (o.hitungDone || !adaHasil) return { phase: 'menu' };
      pushToast(`Simulasi perhitungan selesai! +${POIN.HITUNG} poin`, 'star');
      return { phase: 'menu', hitungDone: true, score: o.score + POIN.HITUNG, fund: o.fund + FUND.HITUNG };
    });
    window.scrollTo(0, 0);
  }

  // ----- kuis (+150 per benar + combo; poin hanya percobaan pertama) -----
  function kuisAnswer(correct, combo) {
    if (!correct) return;
    patch((o) => {
      if (o.kuisDone) return {}; // ulangan = mode latihan, tanpa poin
      return { score: o.score + POIN.KUIS + combo, fund: o.fund + FUND.KUIS_BENAR };
    });
  }
  function kuisDone(benar) {
    patch((o) => ({
      phase: 'menu',
      kuisDone: true,
      kuisBenar: Math.max(o.kuisBenar || 0, benar),
    }));
    window.scrollTo(0, 0);
  }

  // ----- manfaat pajak -----
  function visitManfaat() {
    patch((o) => {
      if (o.manfaatRead) return {};
      pushToast('Wawasan manfaat pajak bertambah! +Dana pembangunan', 'up');
      return { manfaatRead: true, fund: o.fund + FUND.MANFAAT };
    });
  }

  // ----- bonus sortir pajak -----
  function doneSort({ score, correct }) {
    patch((o) => {
      if (o.sortDone) return {};
      return { sortDone: true, score: o.score + score, fund: o.fund + correct * FUND.SORT_BENAR };
    });
    setOverlay(null);
    if (score) pushToast(`Bonus Sortir Pajak: +${score} poin!`, 'star');
  }

  // ----- pembangunan kota -----
  function buildNext() {
    setG((o) => {
      const b = BUILDINGS[o.built];
      if (!b || o.fund < b.cost) return o;
      Sfx.build(); confettiBurst(50);
      pushToast(`${b.nama} siap dibangun — ketuk petak yang menyala di peta!`, 'up');
      return { ...o, fund: o.fund - b.cost, built: o.built + 1, pendingBuilds: [...(o.pendingBuilds || []), b.id] };
    });
  }

  const pendingPlace = (g.pendingBuilds || []).length
    ? { kind: 'b', id: g.pendingBuilds[0] }
    : g.pendingDecor ? { kind: 'd', type: g.pendingDecor } : null;

  function handlePlace(r, c) {
    if (!pendingPlace) return;
    if (pendingPlace.kind === 'b') {
      const b = BUILDINGS.find((x) => x.id === pendingPlace.id);
      patch((o) => ({
        placedB: { ...(o.placedB || {}), [b.id]: [r, c] },
        pendingBuilds: (o.pendingBuilds || []).slice(1),
      }));
      Sfx.build(); confettiBurst(35);
      pushToast(`${b.nama} berdiri di ${g.cityName}!`, 'up');
    } else {
      const d = DECOR.find((x) => x.id === pendingPlace.type);
      patch((o) => ({
        decor: [...(o.decor || []), { type: pendingPlace.type, r, c }],
        pendingDecor: null,
      }));
      Sfx.good();
      pushToast(`${d.nama} mempercantik kotamu!`, 'up');
    }
  }

  function buyDecor(d) {
    patch((o) => ({ fund: o.fund - d.harga, pendingDecor: d.id }));
    setOverlay(null);
    Sfx.coin();
    pushToast('Ketuk petak rumput untuk menempatkan!', 'star');
  }

  // ----- ulangi game -----
  function resetGame() {
    if (!window.confirm('Yakin ingin mengulang game dari awal? Semua poin akan di-reset.')) return;
    localStorage.removeItem(SAVE_KEY);
    prevLevel.current = null;
    setG({ phase: 'title' });
    setOverlay(null);
  }

  // ----- navigasi dari menu -----
  function onMenuGo(id) {
    Sfx.click();
    if (id === 'role') goTo('role');
    else goTo(id);
  }

  // ----- render -----
  const inGame = g.role && GAME_PHASES.includes(g.phase) && g.phase !== 'role';

  return (
    <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
      {inGame && (
        <Hud g={g} soundOn={soundOn} onSound={() => setSoundOn(!soundOn)}
          onHome={() => {
            if (g.phase === 'menu') setG((o) => ({ ...o, phase: 'title', resume: { ...o, phase: 'menu' } }));
            else goTo('menu');
          }} />
      )}

      {g.phase === 'title' && (
        <TitleScreen
          hasSave={!!g.resume}
          onStart={() => setG((o) => (o.resume ? { ...o, phase: 'role' } : { phase: 'role' }))}
          onContinue={() => setG({ ...g.resume })}
          onAbout={() => setG((o) => ({ ...o, phase: 'about' }))}
        />
      )}
      {g.phase === 'about' && <AboutScreen onBack={() => setG((o) => ({ ...o, phase: 'title' }))} />}
      {g.phase === 'role' && <RoleSelect onPick={pickRole} />}
      {g.phase === 'menu' && g.role && (
        <MenuHub g={g} onGo={onMenuGo}
          onSort={() => setOverlay('sort')}
          onShop={() => setOverlay('shop')}
          onBuild={buildNext}
          onReset={resetGame}
          pending={pendingPlace} onPlace={handlePlace} />
      )}
      {g.phase === 'hitung' && <SimulasiScreen g={g} onDone={doneHitung} onBack={() => goTo('menu')} />}
      {g.phase === 'materi' && <MateriScreen g={g} onRead={readMateri} onBack={() => goTo('menu')} />}
      {g.phase === 'kuis' && <KuisScreen g={g} onAnswer={kuisAnswer} onDone={kuisDone} onBack={() => goTo('menu')} />}
      {g.phase === 'manfaat' && <ManfaatScreen g={g} onVisit={visitManfaat} onBack={() => goTo('menu')} onHasil={() => goTo('hasil')} />}
      {g.phase === 'hasil' && <HasilScreen g={g} onBack={() => goTo('menu')} onReset={resetGame} />}

      {overlay === 'sort' && <SortGame onDone={doneSort} onClose={() => setOverlay(null)} />}
      {overlay === 'shop' && <DecorShopModal g={g} onBuy={buyDecor} onClose={() => setOverlay(null)} />}

      {toastView}

      <TweaksPanel>
        <TweakSection label="Tampilan" />
        <TweakColor label="Warna aksen" value={t.accent}
          options={['#e2702a', '#3e7c52', '#c94f38', '#2a4a68']}
          onChange={(v) => setTweak('accent', v)} />
        <TweakSlider label="Durasi animasi" value={t.speed} min={0.5} max={1.6} step={0.1} unit="×"
          onChange={(v) => setTweak('speed', v)} />
        <TweakToggle label="Efek CRT retro di kota" value={t.crt} onChange={(v) => setTweak('crt', v)} />
      </TweaksPanel>
    </div>
  );
}

ReactDOM.createRoot(document.getElementById('root')).render(<App />);
