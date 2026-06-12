// ====== TAXMIGO — Layar Utama ======

// ---------- LAYAR BERANDA ----------
function TitleScreen({ onStart, onContinue, onAbout, hasSave }) {
  return (
    <div className="screen" data-screen-label="Beranda" style={{ textAlign: 'center', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
      <div className="bounce-in" style={{ marginTop: 18, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 14 }}>
        <span aria-hidden="true" style={{ flex: '0 1 44px', minWidth: 0, height: 3, background: 'linear-gradient(90deg, transparent, var(--yellow-deep))', borderRadius: 2 }}></span>
        <span style={{
          flex: 'none',
          fontFamily: "'VT323', monospace", fontSize: 'clamp(10.5px, 2.2vw, 19px)', lineHeight: 1.1, letterSpacing: '0.06em',
          background: '#20303f', color: '#f7e9c3', padding: '5px 13px 3px',
          borderRadius: 4, boxShadow: '0 2px 0 #d9a430, 0 5px 12px rgba(31,47,66,0.16)',
          textTransform: 'uppercase', whiteSpace: 'nowrap',
        }}>Game Interaktif Edukasi Pajak Penghasilan Orang Pribadi</span>
        <span aria-hidden="true" style={{ flex: '0 1 44px', minWidth: 0, height: 3, background: 'linear-gradient(270deg, transparent, var(--yellow-deep))', borderRadius: 2 }}></span>
      </div>
      <h1 className="float" style={{
        fontSize: 'clamp(52px, 9vw, 96px)', lineHeight: 1, margin: '14px 0 4px',
        color: 'var(--navy-deep)', letterSpacing: '-0.01em',
        textShadow: '0 4px 0 rgba(217, 164, 48, 0.35)',
      }}>
        TAX<span style={{ color: 'var(--orange)' }}>MIGO</span>
      </h1>
      <p style={{ fontSize: 'clamp(16px, 2.4vw, 20px)', fontWeight: 700, color: 'var(--ink-soft)', marginBottom: 14 }}>
        Temanmu menguasai perhitungan & pelaporan PPh Orang Pribadi —<br />lengkap dengan materi Coretax & digitalisasi pajak terkini!
      </p>
      <div style={{ display: 'flex', gap: 10, justifyContent: 'center', flexWrap: 'wrap', marginBottom: 20 }}>
        {[['6', 'Pilihan Peran'], ['5', 'Modul Materi'], ['10', 'Soal Kuis']].map(([n, l]) => (
          <div key={l} className="card" style={{ padding: '10px 18px', boxShadow: 'none' }}>
            <p style={{ fontFamily: 'var(--font-display)', fontSize: 24, fontWeight: 600, color: 'var(--orange-deep)' }}>{n}</p>
            <p className="tiny" style={{ fontWeight: 700 }}>{l}</p>
          </div>
        ))}
      </div>
      <div style={{ maxWidth: 760, width: '100%', margin: '0 auto 26px' }}>
        <CityScape built={8} height={230} />
      </div>
      <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
        <Btn big onClick={onStart} className="pulse">▶ &nbsp;Mulai Simulasi</Btn>
        {hasSave && <Btn big variant="green" onClick={onContinue}>Lanjutkan Permainan</Btn>}
        <Btn big variant="ghost" onClick={onAbout}>📖 Tentang Game</Btn>
      </div>
      <p className="tiny" style={{ marginTop: 26 }}>
        Berdasarkan UU HPP No. 7/2021 · PMK-101/2016 · PP 23/2018 · PMK 112/2022 · Coretax DJP 2025
      </p>
    </div>
  );
}

// ---------- TENTANG GAME ----------
function AboutScreen({ onBack }) {
  const acard = { padding: 20, marginBottom: 12 };
  return (
    <div className="screen" data-screen-label="Tentang Game" style={{ maxWidth: 720 }}>
      <div style={{ textAlign: 'center', margin: '10px 0 18px' }}>
        <h1 style={{ fontSize: 'clamp(34px, 6vw, 48px)', color: 'var(--navy-deep)' }}>
          TAX<span style={{ color: 'var(--orange)' }}>MIGO</span>
        </h1>
        <span className="chip yellow">Media Edukasi Pajak · 2026</span>
      </div>
      <div className="card" style={acard}>
        <h3 style={{ fontSize: 18, marginBottom: 8, color: 'var(--orange-deep)' }}>🎯 Apa itu TAXMIGO?</h3>
        <p style={{ fontSize: 14.5, fontWeight: 600, color: 'var(--ink-soft)', lineHeight: 1.65 }}>
          TAXMIGO ("Tax" = pajak, "Migo" dari "Amigo" = teman) adalah game edukasi interaktif yang mendampingi
          Wajib Pajak Orang Pribadi memahami konsep, kalkulasi, dan pelaporan Pajak Penghasilan (PPh) —
          termasuk sistem <b>Coretax DJP</b> yang berlaku mulai 1 Januari 2025. Belajar lewat pengalaman
          langsung: pilih peran, hitung pajakmu sendiri, dan saksikan kotamu tumbuh dari kontribusi pajak!
        </p>
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 10 }}>
          <span className="chip navy">📚 Game-Based Learning</span>
          <span className="chip">🖥 Coretax DJP</span>
          <span className="chip orange">📱 Digitalisasi Pajak</span>
        </div>
      </div>
      <div className="card" style={acard}>
        <h3 style={{ fontSize: 18, marginBottom: 8, color: 'var(--orange-deep)' }}>🌟 6 Fitur Utama</h3>
        <div style={{ fontSize: 14, fontWeight: 600, color: 'var(--ink-soft)', lineHeight: 2 }}>
          1️⃣ <b style={{ color: 'var(--ink)' }}>Pilih Peran</b> — 6 karakter WP Orang Pribadi yang berbeda<br />
          2️⃣ <b style={{ color: 'var(--ink)' }}>Simulasi Hitung</b> — tarif progresif, biaya pengurang, zakat & pisah harta<br />
          3️⃣ <b style={{ color: 'var(--ink)' }}>Modul Materi</b> — 5 modul PPh OP + Coretax<br />
          4️⃣ <b style={{ color: 'var(--ink)' }}>Kuis Pajak</b> — 10 soal pilihan ganda dengan combo poin<br />
          5️⃣ <b style={{ color: 'var(--ink)' }}>Manfaat Pajak</b> — pajak untuk masa depan Indonesia<br />
          6️⃣ <b style={{ color: 'var(--ink)' }}>Hasil & Pencapaian</b> — level, badge, dan alur resmi lapor SPT
        </div>
      </div>
      <div className="card" style={acard}>
        <h3 style={{ fontSize: 18, marginBottom: 8, color: 'var(--orange-deep)' }}>🏅 Sistem Gamifikasi</h3>
        <p style={{ fontSize: 14, fontWeight: 600, color: 'var(--ink-soft)', lineHeight: 1.8 }}>
          • Poin: pilih peran <b>+50</b>, baca modul <b>+50</b>, jawaban kuis benar <b>+150</b> (plus bonus combo beruntun)<br />
          • Level: Pemula → Novice → Intermediate → Advanced → Expert → Master<br />
          • Badge khusus untuk tiap misi yang diselesaikan<br />
          • Poinmu mengisi <b>dana pembangunan</b> — bangun 8 fasilitas publik di kotamu sendiri!
        </p>
      </div>
      <div className="card" style={{ ...acard, background: '#faf0d2', border: '2px dashed var(--yellow-deep)' }}>
        <h3 style={{ fontSize: 17, marginBottom: 8, color: '#93702a' }}>⚠️ Disclaimer</h3>
        <p style={{ fontSize: 13.5, fontWeight: 600, color: '#7a5a14', lineHeight: 1.65 }}>
          TAXMIGO adalah media simulasi edukasi. Angka perhitungan bersifat ilustratif berdasarkan regulasi
          PPh OP yang berlaku. Untuk pelaporan resmi, gunakan <b>Coretax DJP (coretaxdjp.pajak.go.id)</b> atau
          konsultasikan dengan konsultan pajak terdaftar.
        </p>
      </div>
      <div style={{ textAlign: 'center', marginTop: 16 }}>
        <Btn big onClick={onBack}>← Kembali ke Beranda</Btn>
      </div>
    </div>
  );
}

// ---------- PILIH PERAN (6 karakter) ----------
function RoleSelect({ onPick }) {
  const [sel, setSel] = React.useState(null);
  const [cityName, setCityName] = React.useState('');
  const role = ROLES.find((r) => r.id === sel);
  return (
    <div className="screen" data-screen-label="Pilih Peran" style={{ maxWidth: 980 }}>
      <div style={{ textAlign: 'center', margin: '8px 0 22px' }}>
        <span className="chip orange">🎭 Pilih Peranmu — 6 Karakter</span>
        <h1 style={{ fontSize: 'clamp(28px, 5vw, 40px)', margin: '10px 0 6px', color: 'var(--navy-deep)' }}>Kamu mau jadi siapa?</h1>
        <p style={{ fontWeight: 700, color: 'var(--ink-soft)' }}>Tiap peran punya karakteristik penghasilan & cara perhitungan pajak berbeda. Pilih yang paling sesuai kondisimu!</p>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 14, marginBottom: 22 }}>
        {ROLES.map((r) => (
          <button key={r.id} onClick={() => { Sfx.pop(); setSel(r.id); }} className="card" style={{
            textAlign: 'left', cursor: 'pointer', padding: 18, display: 'flex', gap: 14,
            border: sel === r.id ? `3px solid ${r.warna}` : '2px solid var(--line)',
            transform: sel === r.id ? 'translateY(-3px) scale(1.01)' : 'none',
            boxShadow: sel === r.id ? `0 12px 28px ${r.warna}33` : 'var(--shadow)',
            transition: 'all 0.18s', fontFamily: 'var(--font-body)',
          }}>
            <div style={{ width: 72, height: 72, flex: 'none', borderRadius: 18, background: r.warna + '1c', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <RoleGlyph icon={r.icon} color={r.warna} size={54} />
            </div>
            <div>
              <h3 style={{ fontSize: 18, color: 'var(--ink)', marginBottom: 4 }}>{r.nama}</h3>
              <div style={{ display: 'flex', gap: 6, marginBottom: 7, flexWrap: 'wrap' }}>
                <span className="chip navy" style={{ fontSize: 11 }}>{r.chip}</span>
                <span className="chip yellow" style={{ fontSize: 11 }}>{r.chip2}</span>
              </div>
              <p style={{ fontSize: 13, fontWeight: 600, color: 'var(--ink-soft)', lineHeight: 1.45 }}>{r.desc}</p>
            </div>
          </button>
        ))}
      </div>
      {role ? (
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
            Pilih Peran Ini (+{POIN.PERAN} Poin) →
          </Btn>
        </div>
      ) : (
        <p className="tiny" style={{ textAlign: 'center', fontWeight: 700 }}>👆 Pilih salah satu dari 6 peran di atas untuk melanjutkan</p>
      )}
    </div>
  );
}

// ---------- KARTU FITUR / MISI ----------
function FeatureCard({ num, title, desc, state, cta, onGo, accent, badge }) {
  // state: 'done' | 'active' | 'open'
  const done = state === 'done';
  return (
    <div className="card" style={{
      padding: '15px 17px', display: 'flex', alignItems: 'center', gap: 13,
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
        {badge ? <span className="chip" style={{ fontSize: 11, marginTop: 4 }}>{badge}</span> : null}
      </div>
      <Btn small onClick={onGo} className={state === 'active' ? 'pulse' : ''}
        variant={done ? 'ghost' : ''}
        style={!done && accent ? { background: accent } : undefined}>{cta}</Btn>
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
  hitung: 'Saatnya simulasi! Masukkan penghasilan bruto & status PTKP-mu — PPh terutang langsung terhitung otomatis.',
  materi: 'Buka 5 modul materi yuk — tiap modul yang kamu baca bernilai +50 poin!',
  kuis: 'Uji pemahamanmu di kuis 10 soal. Jawab benar beruntun untuk bonus combo!',
  manfaat: 'Sudah tahu belum, pajakmu jadi apa saja? Intip fitur Manfaat Pajak!',
  hasil: 'Semua misi selesai! Cek level, badge, dan alur resmi lapor SPT via Coretax di Hasil & Pencapaian.',
  done: 'Kamu luar biasa! Jangan lupa: lapor SPT asli lewat Coretax sebelum 31 Maret ya!',
};

// ---------- MENU UTAMA (HUB) ----------
function MenuHub({ g, onGo, onSort, onCloseToTitle, onLeaderless, pending, onPlace, onShop, onBuild, onReset }) {
  const role = ROLES.find((r) => r.id === g.role);
  const nextB = BUILDINGS[g.built];
  const progress = nextB ? Math.min(1, g.fund / nextB.cost) : 1;
  const canBuild = nextB && g.fund >= nextB.cost && !(g.pendingBuilds || []).length && !g.pendingDecor;

  // urutan alur: Peran → Simulasi → Materi → Kuis → Manfaat → Hasil
  const steps = [
    { id: 'role',    done: !!g.role,                        title: '🎭 Pilih Peran',     desc: g.role ? `Peranmu: ${role.nama}` : '6 karakter WP berbeda', cta: g.role ? 'Ganti' : 'Mulai', accent: 'var(--navy)' },
    { id: 'hitung',  done: g.hitungDone,                    title: '🧮 Simulasi Hitung', desc: 'Tarif progresif, zakat & pisah harta', cta: 'Hitung', accent: 'var(--orange)' },
    { id: 'materi',  done: (g.materiRead || []).length >= 5, title: '📚 Modul Materi',    desc: `${(g.materiRead || []).length}/5 modul dibaca · +${POIN.MATERI} poin/modul`, cta: 'Baca', accent: 'var(--green)' },
    { id: 'kuis',    done: g.kuisDone,                      title: '🎯 Kuis Pajak',      desc: g.kuisDone ? `Skor: ${g.kuisBenar}/10 benar` : `10 soal · +${POIN.KUIS} poin/benar + combo`, cta: 'Main', accent: 'var(--red)' },
    { id: 'manfaat', done: g.manfaatRead,                   title: '🌟 Manfaat Pajak',   desc: 'Pajak untuk masa depan Indonesia', cta: 'Lihat', accent: 'var(--navy)' },
    { id: 'hasil',   done: false,                           title: '🏆 Hasil & Pencapaian', desc: 'Level, badge & alur lapor SPT via Coretax', cta: 'Cek', accent: 'var(--orange)' },
  ];
  const firstPending = steps.find((s) => !s.done && s.id !== 'hasil');
  const allDone = !firstPending;
  const stateOf = (s) => s.done ? 'done' : (firstPending && s.id === firstPending.id) ? 'active' : 'open';

  return (
    <div className="screen" data-screen-label="Menu Utama">
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10, margin: '6px 0 16px' }}>
        <div>
          <h1 style={{ fontSize: 'clamp(26px, 4.5vw, 34px)', color: 'var(--navy-deep)' }}>
            TAX<span style={{ color: 'var(--orange)' }}>MIGO</span>
          </h1>
          <p style={{ fontWeight: 700, color: 'var(--ink-soft)', fontSize: 14 }}>
            {role ? `${role.nama} · ` : ''}{g.cityName} — pilih fitur yang ingin kamu pelajari
          </p>
        </div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <Btn small variant="ghost" onClick={onShop}>🌳 Dekorasi</Btn>
          <Btn small variant="ghost" onClick={onSort}>🃏 Bonus: Sortir Pajak</Btn>
          <Btn small variant="ghost" onClick={onReset}>🔄 Ulangi Game</Btn>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(310px, 1fr))', gap: 18, alignItems: 'start' }}>
        {/* Daftar fitur (alur linier) */}
        <div style={{ display: 'grid', gap: 10 }}>
          <p className="tiny" style={{ textTransform: 'uppercase', letterSpacing: '0.06em' }}>Alur belajar — ikuti urutannya, atau jelajah bebas</p>
          {steps.map((s, i) => (
            <FeatureCard key={s.id} num={i + 1} title={s.title} desc={s.desc}
              state={stateOf(s)} cta={s.cta} accent={s.accent}
              onGo={() => onGo(s.id)} />
          ))}
          {allDone && (
            <div className="bounce-in" style={{ textAlign: 'center', marginTop: 6 }}>
              <Btn big variant="green" onClick={() => onGo('hasil')} className="pulse">🏆 Lihat Hasil & Pencapaianmu →</Btn>
            </div>
          )}
        </div>

        {/* Kota interaktif */}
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
                ? <span>Dana pembangunan: <b className="num">{g.fund}</b>/{nextB.cost} — baca materi, hitung pajak & jawab kuis untuk mengisi!</span>
                : 'Semua fasilitas terbangun — kotamu makmur sempurna! 🎉'}
            </p>
            {canBuild && (
              <div className="bounce-in" style={{ textAlign: 'center', marginTop: 8 }}>
                <Btn small variant="green" onClick={onBuild} className="pulse">🏗️ Bangun {nextB.nama} ({nextB.cost} dana)</Btn>
              </div>
            )}
          </div>
          <div style={{ marginTop: 12 }}>
            <Mascot context={MASCOT_CONTEXT[firstPending ? firstPending.id : 'done'] || MASCOT_CONTEXT.done} />
          </div>
        </div>
      </div>
    </div>
  );
}

Object.assign(window, { TitleScreen, AboutScreen, RoleSelect, MenuHub, FeatureCard, Mascot, MascotAvatar });
