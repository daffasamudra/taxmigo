// ====== KOTA MAKMUR — Mini Games ======
const MG = { QUIZ_TIME: 12 }; // detik per soal

// ---------- KUIS KILAT ----------
function QuizGame({ onDone }) {
  const [qs] = React.useState(() => {
    const pool = [...QUIZ].sort(() => Math.random() - 0.5);
    return pool.slice(0, 5);
  });
  const [idx, setIdx] = React.useState(0);
  const [chosen, setChosen] = React.useState(null);
  const [timeLeft, setTimeLeft] = React.useState(MG.QUIZ_TIME);
  const [stats, setStats] = React.useState({ correct: 0, score: 0, streak: 0 });
  const [lastGain, setLastGain] = React.useState(0);
  const [finished, setFinished] = React.useState(false);
  const answered = chosen !== null;
  const q = qs[idx];

  React.useEffect(() => {
    if (answered || finished) return;
    if (timeLeft <= 0) { setChosen(-1); Sfx.bad(); return; }
    const t = setTimeout(() => {
      setTimeLeft((s) => s - 1);
      if (timeLeft <= 4) Sfx.tick();
    }, 1000);
    return () => clearTimeout(t);
  }, [timeLeft, answered, finished]);

  function answer(i) {
    if (answered) return;
    setChosen(i);
    if (i === q.a) {
      const streak = stats.streak + 1;
      const bonus = Math.round(timeLeft * 5) + (streak >= 2 ? streak * 15 : 0);
      const gain = 60 + bonus;
      setLastGain(gain);
      setStats((s) => ({ correct: s.correct + 1, score: s.score + gain, streak }));
      Sfx.good();
      if (window.floatNum) floatNum('#hud-score', `+${gain}`, 'var(--orange-deep)');
    } else {
      setStats((s) => ({ ...s, streak: 0 }));
      Sfx.bad();
    }
  }

  function nextQ() {
    if (idx < qs.length - 1) {
      setIdx(idx + 1); setChosen(null); setTimeLeft(MG.QUIZ_TIME); Sfx.pop();
    } else setFinished(true);
  }

  if (finished) return <MiniGameResult title="Kuis Kilat" correct={stats.correct} total={qs.length} score={stats.score} onDone={onDone} />;

  return (
    <Modal wide label="Mini Game — Kuis Kilat">
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
        <span className="chip orange">Kuis Kilat · Soal {idx + 1}/{qs.length}</span>
        <span className="chip" style={{ background: timeLeft <= 4 ? 'var(--red-soft)' : undefined, color: timeLeft <= 4 ? 'var(--red)' : undefined }}>⏱ {timeLeft} dtk</span>
      </div>
      <div className="bar orange thin" style={{ marginBottom: 16 }}>
        <div style={{ width: (timeLeft / MG.QUIZ_TIME) * 100 + '%', transition: 'width 1s linear' }}></div>
      </div>
      <h2 style={{ fontSize: 21, lineHeight: 1.35, marginBottom: 16 }}>{q.q}</h2>
      <div style={{ display: 'grid', gap: 9 }}>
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
      {answered && (
        <div className="bounce-in" style={{ marginTop: 14 }}>
          {chosen === q.a && stats.streak >= 2 && (
            <span className="chip orange">Combo ×{stats.streak}! Bonus jawaban beruntun</span>
          )}
          <p style={{ fontSize: 14, fontWeight: 700, color: chosen === q.a ? 'var(--green-deep)' : 'var(--red)', margin: '8px 0 12px' }}>
            {chosen === q.a ? `✓ Benar! +${lastGain} poin. ` : chosen === -1 ? '⏱ Waktu habis! ' : '✗ Belum tepat. '}{q.ex}
          </p>
          <div style={{ textAlign: 'right' }}>
            <Btn variant="navy" onClick={nextQ}>{idx < qs.length - 1 ? 'Soal Berikutnya →' : 'Lihat Hasil'}</Btn>
          </div>
        </div>
      )}
    </Modal>
  );
}

// ---------- SORTIR PAJAK ----------
function SortGame({ onDone }) {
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
      setStats((s) => ({ correct: s.correct + 1, score: s.score + 50 }));
      Sfx.good();
      if (window.floatNum) floatNum('#hud-score', '+50', 'var(--orange-deep)');
    } else Sfx.bad();
  }
  function nextItem() {
    if (idx < items.length - 1) { setIdx(idx + 1); setChosen(null); Sfx.pop(); }
    else setFinished(true);
  }

  if (finished) return <MiniGameResult title="Sortir Pajak" correct={stats.correct} total={items.length} score={stats.score} onDone={onDone} />;

  return (
    <Modal wide label="Mini Game — Sortir Pajak">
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
          let style = { textAlign: 'center' };
          if (answered) {
            if (b.id === item.b) cls += ' correct';
            else if (b.id === chosen) cls += ' wrong';
            else cls += ' dim';
          }
          return (
            <button key={b.id} className={cls} style={style} onClick={() => answer(b.id)}>
              <span style={{ fontFamily: 'var(--font-display)', fontSize: 17, display: 'block' }}>{b.label}</span>
              <span className="tiny" style={{ fontWeight: 700 }}>{b.sub}</span>
            </button>
          );
        })}
      </div>
      {answered && (
        <div className="bounce-in" style={{ marginTop: 14 }}>
          <p style={{ fontSize: 14, fontWeight: 700, color: chosen === item.b ? 'var(--green-deep)' : 'var(--red)', marginBottom: 12 }}>
            {chosen === item.b ? '✓ Benar! +50 poin. ' : '✗ Belum tepat. '}{item.ex}
          </p>
          <div style={{ textAlign: 'right' }}>
            <Btn variant="navy" onClick={nextItem}>{idx < items.length - 1 ? 'Lanjut →' : 'Lihat Hasil'}</Btn>
          </div>
        </div>
      )}
    </Modal>
  );
}

// ---------- HASIL ----------
function MiniGameResult({ title, correct, total, score, onDone }) {
  const pct = correct / total;
  const great = pct >= 0.8;
  React.useEffect(() => { if (great) { confettiBurst(40); Sfx.level(); } }, []);
  return (
    <Modal label={`Hasil ${title}`}>
      <div style={{ textAlign: 'center', padding: '8px 0' }}>
        <div className="bounce-in" style={{
          width: 92, height: 92, margin: '0 auto 14px', borderRadius: '50%',
          background: great ? 'var(--green-soft)' : 'var(--orange-soft)',
          border: `4px solid ${great ? 'var(--green)' : 'var(--orange)'}`,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontFamily: 'var(--font-display)', fontSize: 30, fontWeight: 600,
          color: great ? 'var(--green-deep)' : 'var(--orange-deep)',
        }}>{correct}/{total}</div>
        <h2 style={{ fontSize: 24, marginBottom: 6 }}>
          {great ? 'Luar biasa!' : pct >= 0.5 ? 'Lumayan banget!' : 'Terus belajar!'}
        </h2>
        <p style={{ fontWeight: 700, color: 'var(--ink-soft)', marginBottom: 6 }}>{title} selesai</p>
        <p style={{ fontSize: 28, fontFamily: 'var(--font-display)', color: 'var(--orange-deep)', marginBottom: 18 }}>
          +<CountUp to={score} money={false} /> poin
        </p>
        <Btn variant="green" big onClick={() => onDone({ score, correct, total })}>Ambil Poin</Btn>
      </div>
    </Modal>
  );
}

Object.assign(window, { QuizGame, SortGame });
