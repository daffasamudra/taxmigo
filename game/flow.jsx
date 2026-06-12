// ====== KOTA MAKMUR — Alur Bulanan & Akhir ======

// ---------- TERIMA PENGHASILAN ----------
function IncomeModal({ month, lines, onDone }) {
  const total = lines.reduce((s, l) => s + l.amt, 0);
  const [taken, setTaken] = React.useState(() => lines.map(() => false));
  const allTaken = taken.every(Boolean);
  const btnRef = React.useRef(null);

  function take(i, e) {
    if (taken[i]) return;
    flyCoins(e.currentTarget, '#hud-wallet', 5);
    setTaken((t) => t.map((v, j) => (j === i ? true : v)));
  }

  return (
    <Modal label="Terima Penghasilan">
      <span className="chip">Pemasukan · {BULAN[month - 1]}</span>
      <h2 style={{ fontSize: 24, margin: '10px 0 4px' }}>Penghasilanmu sudah cair! 💸</h2>
      <p className="tiny" style={{ marginBottom: 14 }}>Ketuk tiap pemasukan untuk mengumpulkannya ke dompetmu.</p>
      <div style={{ display: 'grid', gap: 6, marginBottom: 16 }}>
        {lines.map((l, i) => (
          <div key={i} className={`calc-row income-row ${taken[i] ? 'taken' : ''}`}
            style={{ animationDelay: `${0.12 + i * 0.14}s` }}
            onClick={(e) => take(i, e)}>
            <span>{taken[i] ? '✓ ' : ''}{l.label}</span><span className="val">{rupiah(l.amt)}</span>
          </div>
        ))}
        {allTaken && (
          <div className="calc-row total bounce-in">
            <span>Total bulan ini</span>
            <span className="val"><CountUp to={total} dur={800} /></span>
          </div>
        )}
      </div>
      <div style={{ textAlign: 'center' }} ref={btnRef}>
        <Btn big variant="green" disabled={!allTaken} className={allTaken ? 'pulse' : ''}
          onClick={() => { flyCoins(btnRef.current, '#hud-wallet', 8); onDone(total); }}>
          {allTaken ? 'Masukkan ke Dompet' : `Ambil dulu ${taken.filter(Boolean).length}/${lines.length} pemasukan…`}
        </Btn>
      </div>
    </Modal>
  );
}

// ---------- KEJADIAN ----------
function EventModal({ ev, onDone }) {
  const tones = {
    good: { c: 'var(--green-deep)', bg: 'var(--green-soft)', label: 'Kabar Baik!' },
    bad: { c: 'var(--red)', bg: 'var(--red-soft)', label: 'Waduh…' },
    info: { c: 'var(--navy-deep)', bg: '#dde8f2', label: 'Info Pajak' },
  };
  const t = tones[ev.tone] || tones.info;
  return (
    <Modal label="Kejadian Bulan Ini">
      <div style={{ textAlign: 'center' }}>
        <div className="bounce-in" style={{
          width: 74, height: 74, borderRadius: '50%', margin: '4px auto 12px',
          background: t.bg, border: `4px solid ${t.c}`,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: 32, fontFamily: 'var(--font-display)', color: t.c, fontWeight: 600,
        }}>{ev.tone === 'good' ? '+' : ev.tone === 'bad' ? '!' : 'i'}</div>
        <span className="chip" style={{ background: t.bg, color: t.c }}>{t.label}</span>
        <h2 style={{ fontSize: 23, margin: '10px 0 8px' }}>{ev.t}</h2>
        <p style={{ fontWeight: 600, color: 'var(--ink-soft)', lineHeight: 1.55, marginBottom: 16 }}>{ev.d}</p>
        <div style={{ display: 'flex', gap: 8, justifyContent: 'center', flexWrap: 'wrap', marginBottom: 18 }}>
          {ev.wallet ? <span className={`chip ${ev.wallet > 0 ? '' : 'red'}`}>{ev.wallet > 0 ? '+' : ''}{rupiah(ev.wallet)} dompet</span> : null}
          {ev.score ? <span className="chip yellow">+{ev.score} skor</span> : null}
          {ev.xp ? <span className="chip navy">+{ev.xp} XP</span> : null}
        </div>
        <Btn variant="navy" big onClick={() => onDone(ev)}>Oke, Lanjut!</Btn>
      </div>
    </Modal>
  );
}

// ---------- REKAP BULAN ----------
function pilihEquiv(tax) {
  let best = null;
  for (const e of EQUIV) {
    const n = Math.floor(tax / e.per);
    if (n >= 2) best = { n, label: e.label };
  }
  return best;
}

function RecapModal({ g, recap, onNext }) {
  const eq = recap.tax > 0 ? pilihEquiv(recap.tax) : null;
  return (
    <Modal label={`Rekap Bulan ${g.month}`}>
      <div style={{ textAlign: 'center', marginBottom: 14 }}>
        <span className="chip navy">Rekap · {BULAN[g.month - 1]}</span>
        <h2 style={{ fontSize: 25, marginTop: 8 }}>Bulan yang produktif!</h2>
      </div>
      <div style={{ display: 'grid', gap: 2, marginBottom: 14 }}>
        <div className="calc-row" style={{ background: 'var(--bg)' }}>
          <span>Penghasilan diterima</span><span className="val">{rupiah(recap.income)}</span>
        </div>
        <div className="calc-row" style={{ background: 'var(--bg)' }}>
          <span>{recap.taxLabel} dibayar</span><span className="val">{rupiah(recap.tax)}</span>
        </div>
        <div className="calc-row total">
          <span>Skor bertambah</span><span className="val">+{recap.scoreGain}</span>
        </div>
      </div>
      {eq && (
        <div style={{ background: 'var(--green-soft)', borderRadius: 14, padding: '13px 16px', marginBottom: 14 }}>
          <p style={{ fontSize: 14, fontWeight: 700, color: 'var(--green-deep)', lineHeight: 1.5 }}>
            🏙️ Pajakmu bulan ini setara <b>{eq.n.toLocaleString('id-ID')} {eq.label}</b>. Itulah gotong royong lewat pajak!
          </p>
        </div>
      )}
      {recap.newBuilding && (
        <div className="bounce-in" style={{ background: '#faf0d2', border: '2px dashed var(--yellow-deep)', borderRadius: 14, padding: '13px 16px', marginBottom: 14, textAlign: 'center' }}>
          <p style={{ fontWeight: 800, color: '#93702a' }}>🏗️ {recap.newBuilding.nama} siap dibangun!</p>
          <p className="tiny" style={{ fontWeight: 600 }}>{recap.newBuilding.desc} Setelah ini, pilih lokasinya di peta kotamu — ketuk petak yang menyala!</p>
        </div>
      )}
      <div style={{ textAlign: 'center' }}>
        <Btn big onClick={onNext}>{g.month < 6 ? `Lanjut ke ${BULAN[g.month]} →` : 'Saatnya SPT Tahunan →'}</Btn>
      </div>
    </Modal>
  );
}

// ---------- PERINGKAT KOMUNITAS ----------
function LeaderboardModal({ g, onClose }) {
  const rows = [...g.bots.map((b) => ({ nama: b.nama, score: b.score, me: false })),
    { nama: g.cityName + ' (Kamu)', score: g.score, me: true }]
    .sort((a, b) => b.score - a.score);
  return (
    <Modal label="Peringkat Komunitas" onClose={onClose}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
        <h2 style={{ fontSize: 23 }}>🏆 Komunitas Taat Pajak</h2>
        <Btn small variant="ghost" onClick={onClose}>Tutup</Btn>
      </div>
      <p className="tiny" style={{ marginBottom: 12, fontWeight: 600 }}>Kota-kota se-kabupaten berlomba jadi komunitas paling sadar pajak. Kumpulkan skor lewat kepatuhan & ilmu!</p>
      <div style={{ display: 'grid', gap: 7 }}>
        {rows.map((r, i) => (
          <div key={r.nama} style={{
            display: 'flex', alignItems: 'center', gap: 12, padding: '11px 14px',
            borderRadius: 13,
            background: r.me ? 'var(--green-soft)' : 'var(--bg)',
            border: r.me ? '2.5px solid var(--green)' : '2px solid var(--line)',
            animation: `rowIn 0.4s ${i * 0.07}s cubic-bezier(.22,1,.36,1) both`,
          }}>
            <div style={{
              width: 30, height: 30, borderRadius: '50%', flex: 'none',
              background: i === 0 ? 'var(--yellow)' : i === 1 ? '#d8d8d2' : i === 2 ? '#dfa172' : 'var(--bg-deep)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontFamily: 'var(--font-display)', fontWeight: 600, fontSize: 14,
            }}>{i + 1}</div>
            <span style={{ flex: 1, fontWeight: 800, fontSize: 15 }}>{r.nama}</span>
            <span className="num" style={{ fontWeight: 800, color: r.me ? 'var(--green-deep)' : 'var(--ink-soft)' }}>{r.score.toLocaleString('id-ID')}</span>
          </div>
        ))}
      </div>
    </Modal>
  );
}

// ---------- TOKO DEKORASI ----------
function DecorShopModal({ g, onBuy, onClose }) {
  return (
    <Modal label="Toko Dekorasi" onClose={onClose}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
        <h2 style={{ fontSize: 23 }}>🌳 Toko Dekorasi</h2>
        <Btn small variant="ghost" onClick={onClose}>Tutup</Btn>
      </div>
      <p className="tiny" style={{ marginBottom: 14, fontWeight: 600 }}>Percantik kotamu dengan uang dompetmu sendiri — bukti warga yang peduli! Setelah membeli, ketuk petak rumput untuk menempatkannya.</p>
      <div style={{ display: 'grid', gap: 9 }}>
        {DECOR.map((d) => {
          const mampu = g.wallet >= d.harga;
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
                {rupiah(d.harga)}
              </Btn>
            </div>
          );
        })}
      </div>
      {g.pendingDecor && <p className="tiny bounce-in" style={{ marginTop: 10, fontWeight: 700, color: 'var(--orange-deep)' }}>Masih ada dekorasi menunggu ditempatkan — ketuk petak rumput di peta dulu!</p>}
    </Modal>
  );
}

// ---------- SPT TAHUNAN ----------
function AnnualScreen({ g, onDone }) {
  const [answered, setAnswered] = React.useState(false);
  const [chosen, setChosen] = React.useState(null);
  const [sent, setSent] = React.useState(false);
  const role = ROLES.find((r) => r.id === g.role);
  const q = { prompt: 'Satu hal terakhir — kapan batas akhir lapor SPT Tahunan orang pribadi?', o: ['31 Desember', '31 Maret tahun berikutnya', '17 Agustus'], a: 1, ex: 'Benar! SPT Tahunan OP paling lambat 31 Maret. Telat = denda Rp100.000.' };

  function answer(i) {
    if (answered) return;
    setChosen(i); setAnswered(true);
    if (i === q.a) Sfx.good(); else Sfx.bad();
  }
  function kirim() {
    setSent(true);
    confettiBurst(80);
    Sfx.build();
    setTimeout(() => onDone(chosen === q.a), 2600);
  }

  return (
    <div className="screen" data-screen-label="SPT Tahunan" style={{ maxWidth: 640 }}>
      <div style={{ textAlign: 'center', margin: '14px 0 18px' }}>
        <span className="chip orange">Misi Pamungkas</span>
        <h1 style={{ fontSize: 'clamp(28px, 5vw, 38px)', margin: '10px 0 6px', color: 'var(--navy-deep)' }}>Lapor SPT Tahunan 📋</h1>
        <p style={{ fontWeight: 700, color: 'var(--ink-soft)' }}>Tahun fiskalmu selesai! Rangkum semuanya dan kirim lewat e-Filing di DJP Online.</p>
      </div>
      <div className="card" style={{ padding: 22 }}>
        <div style={{ display: 'grid', gap: 2, marginBottom: 16 }}>
          <div className="calc-row" style={{ background: 'var(--bg)' }}>
            <span>Status</span><span className="val">{role.nama} · {role.pph}</span>
          </div>
          <div className="calc-row" style={{ background: 'var(--bg)' }}>
            <span>Total penghasilan (6 bulan)</span><span className="val">{rupiah(g.totalIncome)}</span>
          </div>
          <div className="calc-row" style={{ background: 'var(--bg)' }}>
            <span>Total pajak disetor</span><span className="val">{rupiah(g.totalTax)}</span>
          </div>
          <div className="calc-row total">
            <span>Status SPT</span><span className="val">{g.role === 'pegawai' ? 'NIHIL — sudah dipotong' : 'LUNAS — disetor sendiri'}</span>
          </div>
        </div>
        {!sent ? (
          <div>
            <div style={{ background: 'var(--bg)', border: '2px solid var(--line)', borderRadius: 16, padding: 16, marginBottom: 16 }}>
              <p style={{ fontWeight: 800, fontSize: 15.5, marginBottom: 10 }}>{q.prompt}</p>
              <div style={{ display: 'grid', gap: 8 }}>
                {q.o.map((o, i) => {
                  let cls = 'opt';
                  if (answered) {
                    if (i === q.a) cls += ' correct';
                    else if (i === chosen) cls += ' wrong';
                    else cls += ' dim';
                  }
                  return <button key={i} className={cls} onClick={() => answer(i)}>{o}</button>;
                })}
              </div>
              {answered && <p className="bounce-in" style={{ marginTop: 10, fontSize: 13.5, fontWeight: 700, color: chosen === q.a ? 'var(--green-deep)' : 'var(--red)' }}>{q.ex}</p>}
            </div>
            <div style={{ textAlign: 'center' }}>
              <Btn big variant="green" disabled={!answered} onClick={kirim} className={answered ? 'pulse' : ''}>Kirim e-Filing 🚀</Btn>
            </div>
          </div>
        ) : (
          <div className="bounce-in" style={{ textAlign: 'center', padding: '10px 0' }}>
            <div style={{
              width: 86, height: 86, borderRadius: '50%', margin: '0 auto 12px',
              background: 'var(--green-soft)', border: '4px solid var(--green)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: 40, color: 'var(--green-deep)',
            }}>✓</div>
            <h2 style={{ fontSize: 24, color: 'var(--green-deep)' }}>SPT diterima!</h2>
            <p style={{ fontWeight: 700, color: 'var(--ink-soft)' }}>Bukti Penerimaan Elektronik dikirim ke emailmu. Menghitung hasil akhir…</p>
          </div>
        )}
      </div>
    </div>
  );
}

// ---------- LAYAR AKHIR ----------
function EndScreen({ g, onRestart, onLeaderboard }) {
  const rank = getRank(g.score);
  const role = ROLES.find((r) => r.id === g.role);
  React.useEffect(() => { confettiBurst(110); Sfx.level(); }, []);
  const stat = (label, val) => (
    <div style={{ background: 'var(--bg)', borderRadius: 14, padding: '12px 14px', textAlign: 'center' }}>
      <p className="tiny" style={{ textTransform: 'uppercase', letterSpacing: '0.05em' }}>{label}</p>
      <p style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(16px, 2.6vw, 21px)', fontWeight: 600, color: 'var(--navy-deep)' }} className="num">{val}</p>
    </div>
  );
  return (
    <div className="screen" data-screen-label="Hasil Akhir" style={{ maxWidth: 760, textAlign: 'center' }}>
      <div style={{ margin: '10px 0 4px' }}>
        <span className="chip">Simulasi Selesai</span>
      </div>
      <h1 style={{ fontSize: 'clamp(30px, 5.5vw, 44px)', color: 'var(--navy-deep)', marginBottom: 4 }}>Gelarmu:</h1>
      <div className="bounce-in" style={{
        display: 'inline-block', margin: '8px 0 10px',
        background: 'linear-gradient(135deg, var(--yellow), #e8b13a)',
        borderRadius: 22, padding: '18px 34px',
        border: '3px solid var(--yellow-deep)', boxShadow: '0 10px 30px rgba(217,164,48,0.4)',
      }}>
        <p style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(24px, 4.5vw, 34px)', fontWeight: 700, color: '#6b4e0e' }}>★ {rank.nama} ★</p>
      </div>
      <p style={{ fontWeight: 700, color: 'var(--ink-soft)', marginBottom: 20 }}>{rank.desc}</p>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: 10, marginBottom: 20 }}>
        {stat('Skor Sadar Pajak', g.score.toLocaleString('id-ID'))}
        {stat('Pajak Disetor', rupiah(g.totalTax))}
        {stat('Fasilitas Dibangun', g.built + '/8')}
        {stat('Level', Math.floor(Math.sqrt((g.xp || 0) / 60)) + 1)}
      </div>
      <CityScape built={g.built} placedB={g.placedB} decor={g.decor} height={240} />
      <p style={{ fontWeight: 700, color: 'var(--green-deep)', margin: '14px 0 20px' }}>
        Berkat pajakmu, {g.cityName} kini punya {g.built} fasilitas publik baru. Pajak kuat, Indonesia maju! 🇮🇩
      </p>
      <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
        <Btn big onClick={onRestart}>Main Lagi — Coba Peran Lain</Btn>
        <Btn big variant="ghost" onClick={onLeaderboard}>🏆 Peringkat Akhir</Btn>
      </div>
    </div>
  );
}

Object.assign(window, { IncomeModal, EventModal, RecapModal, LeaderboardModal, AnnualScreen, EndScreen, DecorShopModal });
