// ====== KOTA MAKMUR — App Utama ======
const TWEAK_DEFAULTS = /*EDITMODE-BEGIN*/{
  "accent": "#e2702a",
  "speed": 1,
  "crt": true
}/*EDITMODE-END*/;

const SAVE_KEY = 'kotaMakmur_save_v1';

function freshGame(roleId, cityName) {
  const role = ROLES.find((r) => r.id === roleId);
  return {
    phase: 'month', role: roleId, cityName,
    month: 1, wallet: 3000000, score: 0, xp: 0,
    fund: 0, built: 0, totalIncome: 0, totalTax: 0,
    placedB: {}, decor: [], pendingBuilds: [], pendingDecor: null,
    tasks: { income: false, event: false, minigame: false, tax: false },
    incomeLines: role.income(1),
    bots: BOT_TEAMS.map((b) => ({ nama: b.nama, score: b.base + rnd(-80, 80) })),
    pendingRecap: { income: 0, tax: 0, taxLabel: '', scoreGain: 0 },
  };
}

function levelOf(xp) { return Math.floor(Math.sqrt(xp / 60)) + 1; }
function levelProgress(xp) {
  const lvl = levelOf(xp);
  const prev = 60 * Math.pow(lvl - 1, 2), next = 60 * Math.pow(lvl, 2);
  return (xp - prev) / (next - prev);
}

// ---------- HUD ----------
function Hud({ g, soundOn, onSound, onHome }) {
  const lvl = levelOf(g.xp);
  return (
    <div className="hud">
      <button className="hud-icon" title="Ke layar judul" onClick={() => { Sfx.click(); onHome(); }}>
        <div style={{ width: 0, height: 0, borderLeft: '6px solid transparent', borderRight: '6px solid transparent', borderBottom: '9px solid var(--navy)' }}></div>
      </button>
      <div className="hud-stat" id="hud-wallet">
        <div style={{ width: 18, height: 18, borderRadius: '50%', background: 'var(--yellow)', border: '2px solid var(--yellow-deep)', flex: 'none' }}></div>
        <span className="num">{rupiah(g.wallet)}</span>
      </div>
      <div className="hud-stat" id="hud-score">
        <span className="lbl">Skor</span>
        <span className="num" style={{ color: 'var(--orange-deep)' }}>{g.score.toLocaleString('id-ID')}</span>
      </div>
      <div className="hud-stat" style={{ gap: 9 }}>
        <span className="lbl">Lv {lvl}</span>
        <div className="xpbar"><div style={{ width: levelProgress(g.xp) * 100 + '%' }}></div></div>
      </div>
      <div style={{ flex: 1 }}></div>
      {g.phase === 'month' && <span className="chip navy" style={{ flex: 'none' }}>Bulan {g.month}/6</span>}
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
      if (s && s.role && ['month', 'annual', 'end'].includes(s.phase)) return { phase: 'title', resume: s };
    } catch (e) {}
    return { phase: 'title' };
  });
  const [overlay, setOverlay] = React.useState(null); // income|event|minigame|tax|recap|leaderboard
  const [currentEvent, setCurrentEvent] = React.useState(null);
  const [recap, setRecap] = React.useState(null);
  const [soundOn, setSoundOn] = React.useState(() => localStorage.getItem('kotaMakmur_sound') !== '0');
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

  React.useEffect(() => { Sfx.setOn(soundOn); localStorage.setItem('kotaMakmur_sound', soundOn ? '1' : '0'); }, [soundOn]);

  // simpan progres
  React.useEffect(() => {
    if (g.role && ['month', 'annual', 'end'].includes(g.phase)) {
      const { resume, ...save } = g;
      localStorage.setItem(SAVE_KEY, JSON.stringify(save));
    }
  }, [g]);

  // deteksi naik level
  React.useEffect(() => {
    if (!g.role) return;
    const lvl = levelOf(g.xp || 0);
    if (prevLevel.current === null) { prevLevel.current = lvl; return; }
    if (lvl > prevLevel.current) {
      pushToast(`Naik ke Level ${lvl}!`, 'star');
      Sfx.level();
    }
    prevLevel.current = lvl;
  }, [g.xp]);

  const patch = (fn) => setG((old) => ({ ...old, ...fn(old) }));

  // ----- aksi tugas -----
  function handleTask(kind) { setOverlay(kind); if (kind === 'event') setCurrentEvent(pickEvent()); }

  function pickEvent() {
    const pool = [...EVENTS.umum, ...(EVENTS[g.role] || [])];
    return pick(pool);
  }

  function doneIncome(total) {
    patch((o) => ({
      wallet: o.wallet + total, totalIncome: o.totalIncome + total,
      xp: o.xp + 12,
      tasks: { ...o.tasks, income: true },
      pendingRecap: { ...o.pendingRecap, income: total },
    }));
    setOverlay(null);
    pushToast(`+${rupiah(total)} masuk dompet`, 'coin');
  }

  function doneEvent(ev) {
    patch((o) => ({
      wallet: o.wallet + (ev.wallet || 0),
      score: o.score + (ev.score || 0),
      xp: o.xp + (ev.xp || 0),
      tasks: { ...o.tasks, event: true },
      pendingRecap: { ...o.pendingRecap, scoreGain: o.pendingRecap.scoreGain + (ev.score || 0) },
    }));
    setOverlay(null);
    if (ev.wallet) pushToast(`${ev.wallet > 0 ? '+' : ''}${rupiah(ev.wallet)} — ${ev.t}`, ev.wallet > 0 ? 'up' : 'down');
    else if (ev.score) pushToast(`+${ev.score} skor — ${ev.t}`, 'star');
    if (ev.wallet) floatNum('#hud-wallet', `${ev.wallet > 0 ? '+' : '−'}${rupiah(Math.abs(ev.wallet)).slice(2)}`, ev.wallet > 0 ? 'var(--green-deep)' : 'var(--red)');
    if (ev.score) floatNum('#hud-score', `+${ev.score}`, 'var(--orange-deep)');
  }

  function doneMinigame({ score, correct, total }) {
    const fundBonus = correct / total >= 0.8 ? 35 : correct / total >= 0.5 ? 15 : 0;
    patch((o) => ({
      score: o.score + score,
      xp: o.xp + correct * 15,
      fund: o.fund + fundBonus,
      tasks: { ...o.tasks, minigame: true },
      pendingRecap: { ...o.pendingRecap, scoreGain: o.pendingRecap.scoreGain + score },
    }));
    setOverlay(null);
    if (fundBonus) pushToast(`+${fundBonus} dana pembangunan kota!`, 'up');
    if (score) floatNum('#hud-score', `+${score}`, 'var(--orange-deep)');
  }

  function doneTax({ tax, correct, totalQ, label }) {
    const scoreGain = 400 + correct * 100;
    patch((o) => ({
      wallet: o.wallet - tax,
      totalTax: o.totalTax + tax,
      score: o.score + scoreGain,
      xp: o.xp + 40 + correct * 30,
      fund: o.fund + 100 + correct * 15,
      tasks: { ...o.tasks, tax: true },
      pendingRecap: { ...o.pendingRecap, tax, taxLabel: label, scoreGain: o.pendingRecap.scoreGain + scoreGain },
    }));
    setOverlay(null);
    pushToast(correct === totalQ ? `Sempurna! ${correct}/${totalQ} jawaban benar` : `Pajak dibayar tepat waktu! +${scoreGain} skor`, 'star');
    floatNum('#hud-score', `+${scoreGain}`, 'var(--orange-deep)');
  }

  // ----- tutup buku -----
  function closeMonth() {
    setG((o) => {
      let { fund, built } = o;
      let newBuilding = null;
      const queue = [...(o.pendingBuilds || [])];
      while (built < BUILDINGS.length && fund >= BUILDINGS[built].cost) {
        fund -= BUILDINGS[built].cost;
        newBuilding = BUILDINGS[built];
        queue.push(newBuilding.id);
        built++;
      }
      const r = { ...o.pendingRecap, newBuilding };
      setRecap(r);
      if (newBuilding) { Sfx.build(); confettiBurst(50); }
      return { ...o, fund, built, pendingBuilds: queue };
    });
    setOverlay('recap');
  }

  // ----- penempatan gedung & dekorasi di peta -----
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
    patch((o) => ({ wallet: o.wallet - d.harga, pendingDecor: d.id }));
    setOverlay(null);
    Sfx.coin();
    floatNum('#hud-wallet', '−' + rupiah(d.harga).slice(2), 'var(--red)');
    pushToast('Ketuk petak rumput untuk menempatkan!', 'star');
  }

  function nextMonth() {
    setOverlay(null);
    setG((o) => {
      if (o.month >= 6) return { ...o, phase: 'annual' };
      const role = ROLES.find((r) => r.id === o.role);
      const m = o.month + 1;
      return {
        ...o, month: m,
        incomeLines: role.income(m),
        tasks: { income: false, event: false, minigame: false, tax: false },
        bots: o.bots.map((b) => ({ ...b, score: b.score + rnd(120, 380) })),
        pendingRecap: { income: 0, tax: 0, taxLabel: '', scoreGain: 0 },
      };
    });
  }

  function doneAnnual(correct) {
    patch((o) => ({ phase: 'end', score: o.score + (correct ? 250 : 50), xp: o.xp + 80 }));
  }

  function restart() {
    localStorage.removeItem(SAVE_KEY);
    setG({ phase: 'title' });
    setOverlay(null);
  }

  // ----- render -----
  const inGame = g.role && ['month', 'annual', 'end'].includes(g.phase);
  const minigameComp = g.month % 2 === 1 ? QuizGame : SortGame;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
      {inGame && <Hud g={g} soundOn={soundOn} onSound={() => setSoundOn(!soundOn)} onHome={() => setG((o) => ({ ...o, phase: 'title', resume: o }))} />}

      {g.phase === 'title' && (
        <TitleScreen
          hasSave={!!g.resume}
          onStart={() => setG({ phase: 'role' })}
          onContinue={() => setG({ ...g.resume })}
        />
      )}
      {g.phase === 'role' && <RoleSelect onPick={(roleId, cityName) => { setG(freshGame(roleId, cityName)); Sfx.whoosh(); }} />}
      {g.phase === 'month' && (
        <MonthHub g={g} onTask={handleTask} onCloseMonth={closeMonth} onLeaderboard={() => setOverlay('leaderboard')}
          pending={pendingPlace} onPlace={handlePlace} onShop={() => setOverlay('shop')} />
      )}
      {g.phase === 'annual' && <AnnualScreen g={g} onDone={doneAnnual} />}
      {g.phase === 'end' && <EndScreen g={g} onRestart={restart} onLeaderboard={() => setOverlay('leaderboard')} />}

      {overlay === 'income' && <IncomeModal month={g.month} lines={g.incomeLines} onDone={doneIncome} />}
      {overlay === 'event' && currentEvent && <EventModal ev={currentEvent} onDone={doneEvent} />}
      {overlay === 'minigame' && React.createElement(minigameComp, { onDone: doneMinigame })}
      {overlay === 'tax' && (
        <TaxWizard role={ROLES.find((r) => r.id === g.role)} month={g.month} incomeLines={g.incomeLines} onDone={doneTax} />
      )}
      {overlay === 'recap' && recap && <RecapModal g={g} recap={recap} onNext={nextMonth} />}
      {overlay === 'leaderboard' && <LeaderboardModal g={g} onClose={() => setOverlay(null)} />}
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
