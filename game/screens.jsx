// ====== KOTA MAKMUR — Layar Utama ======

// ---------- LAYAR JUDUL ----------
function TitleScreen({ onStart, onContinue, hasSave }) {
  return (
    <div className="screen" data-screen-label="Layar Judul" style={{ textAlign: 'center', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
      <div style={{ marginTop: 18 }}>
        <span className="chip navy bounce-in">Simulasi Interaktif Pajak Penghasilan</span>
      </div>
      <h1 className="float" style={{
        fontSize: 'clamp(52px, 9vw, 96px)', lineHeight: 1, margin: '14px 0 4px',
        color: 'var(--navy-deep)', letterSpacing: '-0.01em',
        textShadow: '0 4px 0 rgba(217, 164, 48, 0.35)',
      }}>
        KOTA <span style={{ color: 'var(--orange)' }}>MAKMUR</span>
      </h1>
      <p style={{ fontSize: 'clamp(16px, 2.4vw, 20px)', fontWeight: 700, color: 'var(--ink-soft)', marginBottom: 22 }}>
        Pilih perannya, kelola penghasilanmu, bayar pajakmu —<br />dan saksikan kotamu tumbuh!
      </p>
      <div style={{ maxWidth: 760, width: '100%', margin: '0 auto 26px' }}>
        <CityScape built={8} height={230} />
      </div>
      <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
        <Btn big onClick={onStart} className="pulse">▶ &nbsp;Main Baru</Btn>
        {hasSave && <Btn big variant="ghost" onClick={onContinue}>Lanjutkan Permainan</Btn>}
      </div>
      <p className="tiny" style={{ marginTop: 26 }}>
        Belajar PPh 21, PPh 25, dan PPh Final UMKM lewat simulasi 6 bulan · Berdasarkan UU HPP & PP 55/2022
      </p>
    </div>
  );
}

// ---------- PILIH PERAN ----------
function RoleSelect({ onPick }) {
  const [sel, setSel] = React.useState(null);
  const [cityName, setCityName] = React.useState('');
  const role = ROLES.find((r) => r.id === sel);
  return (
    <div className="screen" data-screen-label="Pilih Peran" style={{ maxWidth: 880 }}>
      <div style={{ textAlign: 'center', margin: '8px 0 22px' }}>
        <span className="chip orange">Langkah 1 dari 1</span>
        <h1 style={{ fontSize: 'clamp(28px, 5vw, 40px)', margin: '10px 0 6px', color: 'var(--navy-deep)' }}>Kamu mau jadi siapa?</h1>
        <p style={{ fontWeight: 700, color: 'var(--ink-soft)' }}>Tiap peran punya cara menghitung pajak yang berbeda. Pilih yang paling mirip kamu — atau yang paling menantang!</p>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(290px, 1fr))', gap: 14, marginBottom: 22 }}>
        {ROLES.map((r) => (
          <button key={r.id} onClick={() => { Sfx.pop(); setSel(r.id); }} className="card" style={{
            textAlign: 'left', cursor: 'pointer', padding: 18, display: 'flex', gap: 14,
            border: sel === r.id ? `3px solid ${r.warna}` : '2px solid var(--line)',
            transform: sel === r.id ? 'translateY(-3px) scale(1.01)' : 'none',
            boxShadow: sel === r.id ? `0 12px 28px ${r.warna}33` : 'var(--shadow)',
            transition: 'all 0.18s', fontFamily: 'var(--font-body)',
          }}>
            <div style={{ width: 76, height: 76, flex: 'none', borderRadius: 18, background: r.warna + '1c', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <RoleGlyph icon={r.icon} color={r.warna} size={58} />
            </div>
            <div>
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center', marginBottom: 4 }}>
                <h3 style={{ fontSize: 18.5, color: 'var(--ink)' }}>{r.nama}</h3>
              </div>
              <div style={{ display: 'flex', gap: 6, marginBottom: 7 }}>
                <span className="chip navy" style={{ fontSize: 11.5 }}>{r.pph}</span>
                <span className="chip yellow" style={{ fontSize: 11.5 }}>{r.sulit}</span>
              </div>
              <p style={{ fontSize: 13.5, fontWeight: 600, color: 'var(--ink-soft)', lineHeight: 1.45 }}>{r.desc}</p>
            </div>
          </button>
        ))}
      </div>
      {role && (
        <div className="card bounce-in" style={{ padding: 20, display: 'flex', gap: 16, alignItems: 'center', flexWrap: 'wrap', justifyContent: 'space-between' }}>
          <div style={{ flex: '1 1 280px' }}>
            <p style={{ fontSize: 13.5, fontWeight: 700, color: 'var(--green-deep)', marginBottom: 10 }}>💡 {role.fakta}</p>
            <label className="tiny" style={{ display: 'block', marginBottom: 5 }}>BERI NAMA KOTAMU</label>
            <input
              value={cityName}
              onChange={(e) => setCityName(e.target.value)}
              placeholder="Kota Makmur"
              maxLength={22}
              style={{
                fontFamily: 'var(--font-display)', fontSize: 17, fontWeight: 600,
                padding: '11px 14px', borderRadius: 13, border: '2.5px solid var(--line)',
                background: 'var(--bg)', color: 'var(--ink)', width: '100%', maxWidth: 300, outline: 'none',
              }}
            />
          </div>
          <Btn big variant="green" onClick={() => onPick(role.id, cityName.trim() || 'Kota Makmur')}>
            Mulai Simulasi →
          </Btn>
        </div>
      )}
    </div>
  );
}

// ---------- KARTU TUGAS BULANAN ----------
function TaskCard({ num, title, desc, state, cta, onGo, accent }) {
  // state: 'done' | 'active' | 'locked'
  const done = state === 'done', locked = state === 'locked';
  return (
    <div className="card" style={{
      padding: '15px 17px', display: 'flex', alignItems: 'center', gap: 13,
      opacity: locked ? 0.55 : 1,
      border: state === 'active' ? `2.5px solid ${accent || 'var(--orange)'}` : '2px solid var(--line)',
      transition: 'all 0.25s',
    }}>
      <div style={{
        width: 38, height: 38, borderRadius: '50%', flex: 'none',
        background: done ? 'var(--green)' : state === 'active' ? (accent || 'var(--orange)') : 'var(--bg-deep)',
        color: done || state === 'active' ? '#fff' : 'var(--ink-soft)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontFamily: 'var(--font-display)', fontWeight: 600, fontSize: done ? 19 : 17,
        transition: 'all 0.25s',
      }}>{done ? '✓' : num}</div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <h3 style={{ fontSize: 16.5 }}>{title}</h3>
        <p className="tiny" style={{ fontWeight: 600 }}>{desc}</p>
      </div>
      {state === 'active' && <Btn small onClick={onGo} className="pulse" style={{ background: accent || undefined, boxShadow: accent ? `0 4px 0 rgba(0,0,0,0.25)` : undefined }}>{cta}</Btn>}
      {locked && <span className="tiny" style={{ flex: 'none' }}>🔒</span>}
    </div>
  );
}

// ---------- MASKOT: KAK FISKA ----------
function MascotAvatar({ size = 54 }) {
  return (
    <div style={{ position: 'relative', width: size, height: size, flex: 'none', borderRadius: '50%', background: '#dde8f2', overflow: 'hidden', border: '2px solid var(--line)' }}>
      <div style={{ position: 'absolute', bottom: -size * 0.12, left: '50%', transform: 'translateX(-50%)', width: size * 0.78, height: size * 0.5, background: 'var(--navy)', borderRadius: '46% 46% 0 0' }}></div>
      <div style={{ position: 'absolute', top: size * 0.16, left: '50%', transform: 'translateX(-50%)', width: size * 0.46, height: size * 0.44, background: '#e8b88a', borderRadius: '50%' }}></div>
      <div style={{ position: 'absolute', top: size * 0.11, left: '50%', transform: 'translateX(-50%)', width: size * 0.52, height: size * 0.2, background: '#3a2e25', borderRadius: '50% 50% 30% 30%' }}></div>
      <div style={{ position: 'absolute', top: size * 0.33, left: size * 0.40, width: 3, height: 3, background: '#3a2e25', borderRadius: '50%' }}></div>
      <div style={{ position: 'absolute', top: size * 0.33, left: size * 0.55, width: 3, height: 3, background: '#3a2e25', borderRadius: '50%' }}></div>
      <div style={{ position: 'absolute', top: size * 0.44, left: '50%', transform: 'translateX(-50%)', width: size * 0.14, height: size * 0.07, borderBottom: '2px solid #b3622e', borderRadius: '0 0 50% 50%' }}></div>
      <div style={{ position: 'absolute', bottom: size * 0.06, left: '50%', transform: 'translateX(-50%)', width: size * 0.1, height: size * 0.16, background: 'var(--yellow)', borderRadius: 2 }}></div>
    </div>
  );
}

function Mascot({ context }) {
  const [tip, setTip] = React.useState(null);
  const [wig, setWig] = React.useState(0);
  function nextTip() { Sfx.pop(); setTip(pick(TIPS)); setWig((w) => w + 1); }
  return (
    <div className="mascot-card" onClick={nextTip}>
      <div key={wig} className={wig ? 'mascot-wiggle' : ''}><MascotAvatar /></div>
      <div className="mascot-bubble">
        <p className="tiny" style={{ textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 3 }}>Kak Fiska · Penyuluh Pajak — klik aku!</p>
        <p>{tip || context}</p>
      </div>
    </div>
  );
}

const MASCOT_CONTEXT = {
  income: 'Gajian dulu! Ambil penghasilanmu di misi pertama — ketuk tiap pemasukan untuk mengumpulkannya.',
  event: 'Ada kabar bulan ini… buka kejadiannya, siapa tahu rezeki nomplok!',
  minigame: 'Asah ilmumu di mini game — jawaban benar ikut mengisi dana pembangunan kota lho.',
  tax: 'Saatnya tunaikan kewajiban! Tenang, aku pandu hitung pajakmu langkah demi langkah.',
  done: 'Bulan yang rapi! Tutup buku dan saksikan kotamu bertumbuh. Aku bangga padamu!',
};

// ---------- HUB BULANAN ----------
function MonthHub({ g, onTask, onCloseMonth, onLeaderboard, pending, onPlace, onShop }) {
  const tasks = g.tasks; // {income, event, minigame, tax}
  const order = ['income', 'event', 'minigame', 'tax'];
  const firstPending = order.find((k) => !tasks[k]);
  const stateOf = (k) => tasks[k] ? 'done' : k === firstPending ? 'active' : 'locked';
  const allDone = !firstPending;
  const role = ROLES.find((r) => r.id === g.role);
  const nextB = BUILDINGS[g.built];
  const progress = nextB ? Math.min(1, g.fund / nextB.cost) : 1;

  return (
    <div className="screen" data-screen-label={`Hub Bulan ${g.month}`}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10, margin: '6px 0 16px' }}>
        <div>
          <h1 style={{ fontSize: 'clamp(26px, 4.5vw, 34px)', color: 'var(--navy-deep)' }}>
            Bulan {g.month} — {BULAN[g.month - 1]}
          </h1>
          <p style={{ fontWeight: 700, color: 'var(--ink-soft)', fontSize: 14 }}>
            {role.nama} · {g.cityName}
          </p>
        </div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <Btn small variant="ghost" onClick={onShop}>🌳 Dekorasi</Btn>
          <Btn small variant="ghost" onClick={onLeaderboard}>🏆 Peringkat Komunitas</Btn>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(310px, 1fr))', gap: 18, alignItems: 'start' }}>
        {/* Checklist misi */}
        <div style={{ display: 'grid', gap: 10 }}>
          <p className="tiny" style={{ textTransform: 'uppercase', letterSpacing: '0.06em' }}>Misi bulan ini</p>
          <TaskCard num="1" title="Terima Penghasilan" desc="Cek pemasukanmu bulan ini" state={stateOf('income')} cta="Terima" onGo={() => onTask('income')} accent="var(--green)" />
          <TaskCard num="2" title="Kejadian Bulan Ini" desc="Hidup selalu penuh kejutan…" state={stateOf('event')} cta="Buka" onGo={() => onTask('event')} accent="var(--navy)" />
          <TaskCard num="3" title={g.month % 2 === 1 ? 'Mini Game: Kuis Kilat' : 'Mini Game: Sortir Pajak'} desc="Asah ilmu pajakmu, raih poin ekstra" state={stateOf('minigame')} cta="Main" onGo={() => onTask('minigame')} accent="var(--orange)" />
          <TaskCard num="4" title="Lapor & Bayar Pajak" desc={role.pph + ' — dipandu langkah demi langkah'} state={stateOf('tax')} cta="Hitung" onGo={() => onTask('tax')} accent="var(--red)" />
          {allDone && (
            <div className="bounce-in" style={{ textAlign: 'center', marginTop: 6 }}>
              <Btn big variant="green" onClick={onCloseMonth} className="pulse">
                {g.month < 6 ? `Tutup Buku ${BULAN[g.month - 1]} →` : 'Akhiri Tahun: Lapor SPT! →'}
              </Btn>
            </div>
          )}
        </div>

        {/* Kota */}
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 8 }}>
            <p className="tiny" style={{ textTransform: 'uppercase', letterSpacing: '0.06em' }}>{g.cityName} · {g.built}/8 fasilitas</p>
            {nextB && <span className="tiny num">{Math.round(progress * 100)}% menuju {nextB.nama}</span>}
          </div>
          <CityScape built={g.built} placedB={g.placedB} decor={g.decor} pending={pending} onPlace={onPlace} height={280} />
          <div style={{ marginTop: 10 }} id="hud-city-fund">
            <div className="bar yellow">
              <div style={{ width: progress * 100 + '%' }}></div>
            </div>
            <p className="tiny" style={{ marginTop: 6, textAlign: 'center' }}>
              {nextB
                ? <span>Dana pembangunan: <b className="num">{g.fund}</b>/{nextB.cost} — bayar pajak & jawab benar untuk mengisi!</span>
                : 'Semua fasilitas terbangun — kotamu makmur sempurna! 🎉'}
            </p>
          </div>
          <div style={{ marginTop: 12 }}>
            <Mascot context={MASCOT_CONTEXT[firstPending || 'done']} />
          </div>
        </div>
      </div>
    </div>
  );
}

Object.assign(window, { TitleScreen, RoleSelect, MonthHub, TaskCard, Mascot, MascotAvatar });
