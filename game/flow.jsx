// ====== TAXMIGO — Modul Materi, Manfaat Pajak & Hasil Pencapaian ======

// ---------- MODUL MATERI (5 modul, +50 poin per modul dibaca) ----------
function MateriBlocks({ blocks }) {
  return (
    <div style={{ display: 'grid', gap: 8 }}>
      {blocks.map((bl, i) => {
        if (bl.h) return <p key={i} style={{ fontWeight: 800, fontSize: 14, color: 'var(--navy-deep)', marginTop: 4 }}>{bl.h}</p>;
        if (bl.ul) return (
          <ul key={i} style={{ margin: 0, paddingLeft: 20, display: 'grid', gap: 4 }}>
            {bl.ul.map((li, j) => <li key={j} style={{ fontSize: 13.5, fontWeight: 600, color: 'var(--ink-soft)', lineHeight: 1.55 }}>{li}</li>)}
          </ul>
        );
        if (bl.note) return (
          <div key={i} style={{ background: 'var(--green-soft)', borderRadius: 12, padding: '10px 14px' }}>
            <p style={{ fontSize: 13, fontWeight: 700, color: 'var(--green-deep)', lineHeight: 1.55 }}>📌 {bl.note}</p>
          </div>
        );
        return <p key={i} style={{ fontSize: 13.5, fontWeight: 600, color: 'var(--ink-soft)', lineHeight: 1.6 }}>{bl.p}</p>;
      })}
    </div>
  );
}

function MateriScreen({ g, onRead, onBack }) {
  const [open, setOpen] = React.useState(null);
  const read = g.materiRead || [];

  function toggle(m) {
    const willOpen = open !== m.id;
    setOpen(willOpen ? m.id : null);
    if (willOpen) {
      Sfx.pop();
      if (!read.includes(m.id)) onRead(m.id);
    }
  }

  return (
    <div className="screen" data-screen-label="Modul Materi" style={{ maxWidth: 720 }}>
      <div style={{ textAlign: 'center', margin: '8px 0 18px' }}>
        <span className="chip">📚 Modul Materi PPh OP</span>
        <h1 style={{ fontSize: 'clamp(26px, 5vw, 36px)', margin: '10px 0 6px', color: 'var(--navy-deep)' }}>5 Modul Perpajakan Interaktif</h1>
        <p style={{ fontWeight: 700, color: 'var(--ink-soft)' }}>
          Berdasarkan regulasi terkini + Coretax DJP. Buka tiap modul untuk membaca dan raih <b>+{POIN.MATERI} poin per modul!</b>
        </p>
        <span className="chip yellow" style={{ marginTop: 8 }}>📖 {read.length}/5 modul dibaca</span>
      </div>

      <div style={{ display: 'grid', gap: 12, marginBottom: 20 }}>
        {MATERI.map((m) => {
          const isOpen = open === m.id;
          const isRead = read.includes(m.id);
          return (
            <div key={m.id} className="card" style={{ overflow: 'hidden', border: isOpen ? `2.5px solid ${m.warna}` : '2px solid var(--line)' }}>
              <button onClick={() => toggle(m)} style={{
                width: '100%', display: 'flex', alignItems: 'center', gap: 13, padding: '15px 17px',
                background: 'none', border: 'none', cursor: 'pointer', textAlign: 'left', fontFamily: 'var(--font-body)',
              }}>
                <div style={{
                  width: 46, height: 46, flex: 'none', borderRadius: 13, fontSize: 22,
                  background: m.warna + '1c', display: 'flex', alignItems: 'center', justifyContent: 'center',
                }}>{m.icon}</div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <h3 style={{ fontSize: 16, color: 'var(--ink)' }}>{m.judul}</h3>
                  <p className="tiny" style={{ fontWeight: 600 }}>{m.sub}</p>
                </div>
                {isRead && <span className="chip" style={{ fontSize: 11 }}>✓ +{POIN.MATERI}</span>}
                <span style={{
                  fontFamily: 'var(--font-display)', fontSize: 20, color: 'var(--ink-soft)',
                  transform: isOpen ? 'rotate(90deg)' : 'none', transition: 'transform 0.25s',
                }}>›</span>
              </button>
              {isOpen && (
                <div className="bounce-in" style={{ padding: '4px 18px 18px' }}>
                  <MateriBlocks blocks={m.blocks} />
                  <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 12 }}>
                    {m.tags.map((t) => <span key={t} className="chip navy" style={{ fontSize: 11 }}>{t}</span>)}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12 }}>
        <Btn variant="ghost" onClick={onBack}>← Menu</Btn>
        <Btn variant="green" onClick={onBack}>✅ Selesai Baca →</Btn>
      </div>
    </div>
  );
}

// ---------- MANFAAT PAJAK UNTUK MASA DEPAN ----------
function ManfaatScreen({ g, onVisit, onBack, onHasil }) {
  React.useEffect(() => { if (!g.manfaatRead) onVisit(); }, []);
  return (
    <div className="screen" data-screen-label="Manfaat Pajak" style={{ maxWidth: 760 }}>
      <div style={{ textAlign: 'center', margin: '8px 0 18px' }}>
        <span className="chip">🌟 Manfaat Pajak untuk Masa Depan</span>
        <h1 style={{ fontSize: 'clamp(26px, 5vw, 36px)', margin: '10px 0 6px', color: 'var(--navy-deep)' }}>Pajakmu Membangun Indonesia</h1>
        <p style={{ fontWeight: 700, color: 'var(--ink-soft)' }}>Setiap rupiah pajak yang kamu bayar kembali sebagai layanan publik untuk semua.</p>
      </div>

      <div className="card" style={{ padding: '15px 18px', marginBottom: 16, background: '#dde8f2', border: '2px solid var(--navy)' }}>
        <p style={{ fontWeight: 800, color: 'var(--navy-deep)', fontSize: 15 }}>📊 Kontribusi Pajak bagi Negara</p>
        <p style={{ fontWeight: 600, color: 'var(--navy-deep)', fontSize: 13.5 }}>Penerimaan pajak menyumbang sekitar ±80% dari total APBN Indonesia — sumber utama pembiayaan pembangunan.</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: 12, marginBottom: 16 }}>
        {MANFAAT.map((m, i) => (
          <div key={m.nama} className="card" style={{ padding: 16, animation: `rowIn 0.4s ${i * 0.06}s cubic-bezier(.22,1,.36,1) both` }}>
            <div style={{
              width: 46, height: 46, borderRadius: 13, fontSize: 24, marginBottom: 8,
              background: 'var(--bg-deep)', display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}>{m.icon}</div>
            <h3 style={{ fontSize: 15.5, marginBottom: 4 }}>{m.nama}</h3>
            <p style={{ fontSize: 13, fontWeight: 600, color: 'var(--ink-soft)', lineHeight: 1.5, marginBottom: 8 }}>{m.desc}</p>
            <span className="chip" style={{ fontSize: 11 }}>{m.tag}</span>
          </div>
        ))}
      </div>

      <div className="card" style={{ padding: 20, marginBottom: 16, background: 'var(--navy)', border: 'none' }}>
        <h3 style={{ fontSize: 17, color: 'var(--yellow)', marginBottom: 8 }}>🖥️ Coretax: Pajak di Era Digital</h3>
        <p style={{ fontSize: 13.5, fontWeight: 600, color: '#cfe0ef', lineHeight: 1.7 }}>
          Dengan hadirnya <b style={{ color: '#fff' }}>Coretax DJP (2025)</b>, membayar dan melaporkan pajak semakin mudah secara digital.
          Transparansi meningkat, kebocoran berkurang, dan dana pajak lebih tepat sasaran membangun negeri.
          <br /><br /><b style={{ color: '#fff' }}>Digitalisasi pajak = kepatuhan lebih mudah = penerimaan lebih optimal = pembangunan lebih merata.</b>
        </p>
      </div>

      <div style={{ background: 'var(--green-soft)', borderRadius: 14, padding: '13px 16px', marginBottom: 18 }}>
        <p style={{ fontSize: 13.5, fontWeight: 700, color: 'var(--green-deep)', lineHeight: 1.55 }}>
          💡 <b>Ingat:</b> dengan membayar pajak tepat waktu dan benar, kamu bukan hanya memenuhi kewajiban hukum —
          kamu turut membangun Indonesia untuk generasi berikutnya.
        </p>
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12 }}>
        <Btn variant="ghost" onClick={onBack}>← Menu</Btn>
        <Btn onClick={onHasil}>🏆 Lihat Hasil & Skor →</Btn>
      </div>
    </div>
  );
}

// ---------- HASIL & PENCAPAIAN ----------
const LEVEL_BG = [
  'linear-gradient(135deg, #51677c, #7a8a99)',
  'linear-gradient(135deg, #2a4a68, #33597f)',
  'linear-gradient(135deg, #2e6240, #3e7c52)',
  'linear-gradient(135deg, #b85518, #e2702a)',
  'linear-gradient(135deg, #93702a, #d9a430)',
  'linear-gradient(135deg, #5d3a7e, #7e57a8)',
];
const LEVEL_EMOJI = ['🌱', '📚', '🥈', '🥇', '🏆', '👑'];

function HasilScreen({ g, onBack, onReset }) {
  const li = getLevelIdx(g.score);
  const lv = LEVELS[li];
  const role = ROLES.find((r) => r.id === g.role);
  const nextLv = LEVELS[li + 1];
  React.useEffect(() => { confettiBurst(80); Sfx.level(); }, []);

  return (
    <div className="screen" data-screen-label="Hasil & Pencapaian" style={{ maxWidth: 760 }}>
      <div style={{ textAlign: 'center', margin: '8px 0 18px' }}>
        <span className="chip orange">🏆 Hasil & Pencapaianmu</span>
        <h1 style={{ fontSize: 'clamp(26px, 5vw, 36px)', margin: '10px 0 6px', color: 'var(--navy-deep)' }}>Ringkasan Perjalanan Belajarmu</h1>
      </div>

      {/* Kartu level */}
      <div className="card bounce-in" style={{ padding: 28, textAlign: 'center', marginBottom: 16, background: LEVEL_BG[li], border: 'none' }}>
        <div style={{ fontSize: 56, marginBottom: 8 }}>{LEVEL_EMOJI[li]}</div>
        <p style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(24px, 4.5vw, 32px)', fontWeight: 700, color: '#fff' }}>Level: {lv.nama}</p>
        <p style={{ fontWeight: 700, color: 'rgba(255,255,255,0.85)', marginTop: 4 }}>{lv.desc}</p>
        <div style={{
          display: 'inline-block', marginTop: 14, background: 'rgba(255,255,255,0.2)',
          borderRadius: 14, padding: '10px 22px',
          fontFamily: 'var(--font-display)', fontSize: 22, fontWeight: 700, color: '#fff',
        }} className="num">⭐ {g.score.toLocaleString('id-ID')} Poin</div>
        {nextLv && (
          <p className="tiny" style={{ color: 'rgba(255,255,255,0.75)', marginTop: 10, fontWeight: 700 }}>
            {nextLv.min - g.score} poin lagi menuju level {nextLv.nama}
          </p>
        )}
      </div>

      {/* Statistik */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: 10, marginBottom: 16 }}>
        {[
          ['Kuis Benar', `${g.kuisBenar || 0}/10`],
          ['Modul Dibaca', `${(g.materiRead || []).length}/5`],
          ['Peran', role ? role.nama : '—'],
          ['Fasilitas Kota', `${g.built}/8`],
        ].map(([l, v]) => (
          <div key={l} className="card" style={{ padding: '12px 14px', textAlign: 'center', boxShadow: 'none' }}>
            <p className="tiny" style={{ textTransform: 'uppercase', letterSpacing: '0.05em' }}>{l}</p>
            <p style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(15px, 2.4vw, 19px)', fontWeight: 600, color: 'var(--navy-deep)' }}>{v}</p>
          </div>
        ))}
      </div>

      {/* Badge */}
      <p className="tiny" style={{ textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 8 }}>Badge & Reward</p>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))', gap: 10, marginBottom: 20 }}>
        {BADGES.map((bd) => {
          const earned = (g.badges || []).includes(bd.id);
          return (
            <div key={bd.id} className="card" style={{
              padding: '12px 14px', display: 'flex', gap: 10, alignItems: 'center',
              opacity: earned ? 1 : 0.45, boxShadow: 'none',
              border: earned ? '2px solid var(--yellow-deep)' : '2px dashed var(--line)',
              background: earned ? '#faf0d2' : 'var(--card)',
            }}>
              <span style={{ fontSize: 26 }}>{earned ? bd.icon : '🔒'}</span>
              <div>
                <p style={{ fontWeight: 800, fontSize: 14 }}>{bd.nama}</p>
                <p className="tiny" style={{ fontWeight: 600 }}>{bd.desc}</p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Alur resmi lapor SPT via Coretax */}
      <p className="tiny" style={{ textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 8 }}>📋 Alur Resmi Lapor SPT via Coretax</p>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 10, marginBottom: 20 }}>
        {ALUR_CORETAX.map((a, i) => (
          <div key={i} className="card" style={{ padding: '13px 15px', boxShadow: 'none', animation: `rowIn 0.4s ${i * 0.08}s cubic-bezier(.22,1,.36,1) both` }}>
            <div style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
              <div style={{
                width: 28, height: 28, flex: 'none', borderRadius: 9, background: 'var(--navy)',
                color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontFamily: 'var(--font-display)', fontWeight: 600, fontSize: 14,
              }}>{i + 1}</div>
              <div>
                <p style={{ fontWeight: 800, fontSize: 14 }}>{a.t}</p>
                <p className="tiny" style={{ fontWeight: 600, lineHeight: 1.5 }}>{a.d}</p>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Kota */}
      <p className="tiny" style={{ textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 8 }}>{g.cityName} — buah dari poin belajarmu</p>
      <CityScape built={g.built} placedB={g.placedB} decor={g.decor} height={240} />
      <p style={{ fontWeight: 700, color: 'var(--green-deep)', margin: '14px 0 18px', textAlign: 'center' }}>
        Berkat semangat belajarmu, {g.cityName} kini punya {g.built} fasilitas publik. Pajak kuat, Indonesia maju!
      </p>

      <div style={{ background: '#faf0d2', border: '2px dashed var(--yellow-deep)', borderRadius: 14, padding: '13px 16px', marginBottom: 18 }}>
        <p style={{ fontSize: 13, fontWeight: 700, color: '#93702a', lineHeight: 1.55 }}>
          ⚠️ TAXMIGO adalah simulasi edukasi — angka bersifat ilustratif. Untuk pelaporan resmi gunakan <b>Coretax DJP (coretaxdjp.pajak.go.id)</b>.
        </p>
      </div>

      <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
        <Btn big variant="ghost" onClick={onBack}>← Kembali ke Menu</Btn>
        <Btn big onClick={onReset}>🔄 Main Lagi — Coba Peran Lain</Btn>
      </div>
    </div>
  );
}

// ---------- TOKO DEKORASI (dibeli dengan dana pembangunan) ----------
function DecorShopModal({ g, onBuy, onClose }) {
  return (
    <Modal label="Toko Dekorasi" onClose={onClose}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
        <h2 style={{ fontSize: 23 }}>🌳 Toko Dekorasi</h2>
        <Btn small variant="ghost" onClick={onClose}>Tutup</Btn>
      </div>
      <p className="tiny" style={{ marginBottom: 6, fontWeight: 600 }}>
        Percantik kotamu dengan dana pembangunan! Setelah membeli, ketuk petak rumput untuk menempatkannya.
      </p>
      <p style={{ fontWeight: 800, fontSize: 14, marginBottom: 14 }}>Dana pembangunanmu: <span className="num" style={{ color: 'var(--orange-deep)' }}>{g.fund}</span></p>
      <div style={{ display: 'grid', gap: 9 }}>
        {DECOR.map((d) => {
          const mampu = g.fund >= d.harga;
          return (
            <div key={d.id} className="card" style={{ padding: '13px 15px', display: 'flex', alignItems: 'center', gap: 12, boxShadow: 'none' }}>
              <div style={{ width: 44, height: 44, flex: 'none', borderRadius: 12, background: 'var(--green-soft)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 22 }}>
                {d.id === 'pohon' ? '🌳' : d.id === 'taman2' ? '🏞️' : '⛲'}
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <h3 style={{ fontSize: 16 }}>{d.nama}</h3>
                <p className="tiny" style={{ fontWeight: 600 }}>{d.desc}</p>
              </div>
              <Btn small variant="green" disabled={!mampu || !!g.pendingDecor} onClick={() => onBuy(d)}>
                {d.harga} dana
              </Btn>
            </div>
          );
        })}
      </div>
      {g.pendingDecor && <p className="tiny bounce-in" style={{ marginTop: 10, fontWeight: 700, color: 'var(--orange-deep)' }}>Masih ada dekorasi menunggu ditempatkan — ketuk petak rumput di peta dulu!</p>}
    </Modal>
  );
}

Object.assign(window, { MateriScreen, ManfaatScreen, HasilScreen, DecorShopModal });
