// ====== TAXMIGO — Kuis Pajak & Mini Game Bonus ======

// ---------- KUIS PAJAK (10 soal pilihan ganda + combo poin) ----------
function KuisScreen({ g, onAnswer, onDone, onBack }) {
  const [idx, setIdx] = React.useState(0);
  const [chosen, setChosen] = React.useState(null);
  const [benar, setBenar] = React.useState(0);
  const [streak, setStreak] = React.useState(0);
  const [lastGain, setLastGain] = React.useState(0);
  const [finished, setFinished] = React.useState(false);
  const [latihan] = React.useState(!!g.kuisDone); // pengulangan = mode latihan tanpa poin
  const answered = chosen !== null;
  const q = SOAL[idx];
  const huruf = ['A', 'B', 'C', 'D'];

  function answer(i) {
    if (answered) return;
    setChosen(i);
    if (i === q.a) {
      const s = streak + 1;
      const combo = s >= 2 ? s * 50 : 0;
      const gain = latihan ? 0 : POIN.KUIS + combo;
      setBenar(benar + 1); setStreak(s); setLastGain(gain);
      Sfx.good();
      onAnswer(true, combo);
      if (gain && window.floatNum) floatNum('#hud-score', `+${gain}`, 'var(--orange-deep)');
    } else {
      setStreak(0); setLastGain(0);
      Sfx.bad();
      onAnswer(false, 0);
    }
  }

  function nextQ() {
    if (idx < SOAL.length - 1) { setIdx(idx + 1); setChosen(null); Sfx.pop(); }
    else { setFinished(true); if (benar / SOAL.length >= 0.8) { confettiBurst(60); Sfx.level(); } }
  }

  if (finished) {
    const pct = Math.round((benar / SOAL.length) * 100);
    const grade =
      pct >= 90 ? '🏆 Nilai A — Luar biasa! Kamu ahli PPh OP!' :
      pct >= 75 ? '🥇 Nilai B — Bagus sekali! Terus tingkatkan!' :
      pct >= 60 ? '🥈 Nilai C — Cukup baik, pelajari lagi modul materi!' :
      pct >= 40 ? '🥉 Nilai D — Perlu belajar lebih giat, baca ulang modul!' :
      '📚 Nilai E — Ayo ulangi modul materi dari awal!';
    return (
      <div className="screen" data-screen-label="Hasil Kuis" style={{ maxWidth: 560, textAlign: 'center' }}>
        <div className="card bounce-in" style={{ padding: 28, marginTop: 24 }}>
          <div style={{
            width: 96, height: 96, margin: '0 auto 14px', borderRadius: '50%',
            background: pct >= 75 ? 'var(--green-soft)' : 'var(--orange-soft)',
            border: `4px solid ${pct >= 75 ? 'var(--green)' : 'var(--orange)'}`,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontFamily: 'var(--font-display)', fontSize: 28, fontWeight: 600,
            color: pct >= 75 ? 'var(--green-deep)' : 'var(--orange-deep)',
          }}>{benar}/{SOAL.length}</div>
          <h2 style={{ fontSize: 26, marginBottom: 6 }}>Kuis Selesai! 🎉</h2>
          <p style={{ fontWeight: 700, color: 'var(--ink-soft)', marginBottom: 8 }}>
            Kamu menjawab benar {benar} dari {SOAL.length} soal ({pct}%)
          </p>
          <p style={{ fontWeight: 800, color: 'var(--navy-deep)', fontSize: 15.5, marginBottom: 20 }}>{grade}</p>
          <Btn big variant="green" onClick={() => onDone(benar)}>Selesai →</Btn>
        </div>
      </div>
    );
  }

  return (
    <div className="screen" data-screen-label="Kuis Pajak" style={{ maxWidth: 640 }}>
      <div style={{ textAlign: 'center', margin: '8px 0 14px' }}>
        <span className="chip red">🎯 Kuis Perpajakan</span>
        <h1 style={{ fontSize: 'clamp(24px, 4.5vw, 32px)', margin: '10px 0 4px', color: 'var(--navy-deep)' }}>10 Soal Pilihan Ganda</h1>
        <p style={{ fontWeight: 700, color: 'var(--ink-soft)', fontSize: 14 }}>
          {latihan ? '📖 Mode latihan — poin kuis sudah diberikan pada percobaan pertama.' : `Jawab benar +${POIN.KUIS} poin — jawaban benar beruntun memberi bonus combo!`}
        </p>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
        <span className="chip orange">Soal {idx + 1}/{SOAL.length} · 📂 {q.kat}</span>
        <span className="chip">Benar: {benar}{streak >= 2 ? ` · 🔥 Combo ×${streak}` : ''}</span>
      </div>
      <div className="bar orange thin" style={{ marginBottom: 16 }}>
        <div style={{ width: (idx / SOAL.length) * 100 + '%' }}></div>
      </div>

      <div className="card" style={{ padding: 22, marginBottom: 14 }}>
        <h2 style={{ fontSize: 19, lineHeight: 1.45, marginBottom: 16 }}>{q.q}</h2>
        <div style={{ display: 'grid', gap: 9 }}>
          {q.o.map((o, i) => {
            let cls = 'opt';
            if (answered) {
              if (i === q.a) cls += ' correct';
              else if (i === chosen) cls += ' wrong';
              else cls += ' dim';
            }
            return (
              <button key={i} className={cls} onClick={() => answer(i)} style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <span style={{
                  width: 28, height: 28, flex: 'none', borderRadius: 8, background: 'var(--bg-deep)',
                  display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
                  fontFamily: 'var(--font-display)', fontWeight: 600, fontSize: 14, color: 'var(--navy-deep)',
                }}>{huruf[i]}</span>
                <span>{o}</span>
              </button>
            );
          })}
        </div>
        {answered && (
          <div className="bounce-in" style={{ marginTop: 14 }}>
            {chosen === q.a && streak >= 2 && (
              <span className="chip orange">🔥 COMBO ×{streak}!{latihan ? '' : ` Bonus +${streak * 50} poin`}</span>
            )}
            <div style={{
              marginTop: 8, borderRadius: 14, padding: '13px 16px',
              background: chosen === q.a ? 'var(--green-soft)' : 'var(--red-soft)',
              border: `2px solid ${chosen === q.a ? 'var(--green)' : 'var(--red)'}`,
            }}>
              <p style={{ fontSize: 14, fontWeight: 700, color: chosen === q.a ? 'var(--green-deep)' : 'var(--red)', lineHeight: 1.55 }}>
                {chosen === q.a ? (lastGain ? `✓ Benar! +${lastGain} poin. ` : '✓ Benar! ') : '✗ Kurang tepat. '}{q.ex}
              </p>
            </div>
            <div style={{ textAlign: 'right', marginTop: 12 }}>
              <Btn variant="navy" onClick={nextQ}>{idx < SOAL.length - 1 ? 'Soal Berikutnya →' : 'Lihat Hasil Kuis'}</Btn>
            </div>
          </div>
        )}
      </div>

      {!answered && (
        <div style={{ textAlign: 'left' }}>
          <Btn small variant="ghost" onClick={onBack}>← Menu</Btn>
        </div>
      )}
    </div>
  );
}

// ---------- SORTIR PAJAK (mini game bonus) ----------
function SortGame({ onDone, onClose }) {
  const [items] = React.useState(() => [...SORT_ITEMS].sort(() => Math.random() - 0.5).slice(0, 6));
  const [idx, setIdx] = React.useState(0);
  const [chosen, setChosen] = React.useState(null);
  const [stats, setStats] = React.useState({ correct: 0, score: 0 });
  const [finished, setFinished] = React.useState(false);
  const item = items[idx];
  const answered = chosen !== null;

  function answer(bucketId) {
    if (answered) return;
    setChosen(bucketId);
    if (bucketId === item.b) {
      setStats((s) => ({ correct: s.correct + 1, score: s.score + POIN.SORT_BENAR }));
      Sfx.good();
      if (window.floatNum) floatNum('#hud-score', `+${POIN.SORT_BENAR}`, 'var(--orange-deep)');
    } else Sfx.bad();
  }
  function nextItem() {
    if (idx < items.length - 1) { setIdx(idx + 1); setChosen(null); Sfx.pop(); }
    else setFinished(true);
  }

  if (finished) {
    const great = stats.correct / items.length >= 0.8;
    return (
      <Modal label="Hasil Sortir Pajak">
        <div style={{ textAlign: 'center', padding: '8px 0' }}>
          <div className="bounce-in" style={{
            width: 92, height: 92, margin: '0 auto 14px', borderRadius: '50%',
            background: great ? 'var(--green-soft)' : 'var(--orange-soft)',
            border: `4px solid ${great ? 'var(--green)' : 'var(--orange)'}`,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontFamily: 'var(--font-display)', fontSize: 30, fontWeight: 600,
            color: great ? 'var(--green-deep)' : 'var(--orange-deep)',
          }}>{stats.correct}/{items.length}</div>
          <h2 style={{ fontSize: 24, marginBottom: 6 }}>{great ? 'Luar biasa!' : stats.correct >= 3 ? 'Lumayan banget!' : 'Terus belajar!'}</h2>
          <p style={{ fontWeight: 700, color: 'var(--ink-soft)', marginBottom: 6 }}>Bonus Sortir Pajak selesai</p>
          <p style={{ fontSize: 28, fontFamily: 'var(--font-display)', color: 'var(--orange-deep)', marginBottom: 18 }}>
            +<CountUp to={stats.score} money={false} /> poin
          </p>
          <Btn variant="green" big onClick={() => onDone({ score: stats.score, correct: stats.correct, total: items.length })}>Ambil Poin</Btn>
        </div>
      </Modal>
    );
  }

  return (
    <Modal wide label="Bonus — Sortir Pajak" onClose={onClose}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
        <span className="chip orange">Sortir Pajak · {idx + 1}/{items.length}</span>
        <span className="tiny">Pajak apa ini?</span>
      </div>
      <div key={idx} className="bounce-in" style={{
        background: 'var(--bg)', border: '2.5px solid var(--line)', borderRadius: 18,
        padding: '26px 20px', textAlign: 'center', marginBottom: 16,
      }}>
        <h2 style={{ fontSize: 22 }}>{item.t}</h2>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 9 }}>
        {SORT_BUCKETS.map((b) => {
          let cls = 'opt';
          if (answered) {
            if (b.id === item.b) cls += ' correct';
            else if (b.id === chosen) cls += ' wrong';
            else cls += ' dim';
          }
          return (
            <button key={b.id} className={cls} style={{ textAlign: 'center' }} onClick={() => answer(b.id)}>
              <span style={{ fontFamily: 'var(--font-display)', fontSize: 17, display: 'block' }}>{b.label}</span>
              <span className="tiny" style={{ fontWeight: 700 }}>{b.sub}</span>
            </button>
          );
        })}
      </div>
      {answered && (
        <div className="bounce-in" style={{ marginTop: 14 }}>
          <p style={{ fontSize: 14, fontWeight: 700, color: chosen === item.b ? 'var(--green-deep)' : 'var(--red)', marginBottom: 12 }}>
            {chosen === item.b ? `✓ Benar! +${POIN.SORT_BENAR} poin. ` : '✗ Belum tepat. '}{item.ex}
          </p>
          <div style={{ textAlign: 'right' }}>
            <Btn variant="navy" onClick={nextItem}>{idx < items.length - 1 ? 'Lanjut →' : 'Lihat Hasil'}</Btn>
          </div>
        </div>
      )}
    </Modal>
  );
}

Object.assign(window, { KuisScreen, SortGame });
