// ====== KOTA MAKMUR — Wizard Kalkulasi PPh (Mode Belajar) ======
// Memandu pemain menghitung pajaknya langkah demi langkah, dengan
// pertanyaan "tebak dulu" di konsep-konsep kunci.

function buildWizardSteps(role, incomeLines) {
  const bruto = incomeLines.reduce((s, l) => s + l.amt, 0);
  const R = rupiah;

  if (role.id === 'umkm') {
    const pph = Math.round(bruto * TAX.UMKM_RATE);
    return {
      pph, label: 'PPh Final UMKM',
      steps: [
        {
          title: 'Omzet Bulan Ini',
          hint: 'UMKM tidak perlu hitung laba untuk pajak ini — dasarnya adalah omzet (peredaran bruto).',
          rows: [...incomeLines.map((l) => ({ label: l.label, val: R(l.amt) })),
            { label: 'Total omzet', val: R(bruto), cls: 'total' }],
        },
        {
          title: 'Tarif PPh Final UMKM',
          hint: 'PP 55/2022 memberi tarif super ringan untuk UMKM beromzet ≤ Rp4,8 M per tahun.',
          q: { prompt: 'Coba tebak: berapa tarif PPh Final UMKM?', o: ['0,5% dari omzet', '5% dari omzet', '11% dari omzet'], a: 0, ex: 'Benar 0,5%! Cukup kalikan omzet bulanan dengan 0,5%.' },
          rows: [
            { label: 'Omzet × 0,5%', val: `${R(bruto)} × 0,5%` },
            { label: 'PPh Final terutang', val: R(pph), cls: 'total' },
            { label: 'Catatan: omzet Rp500 juta pertama dalam setahun sebenarnya bebas PPh. Di simulasi ini kita anggap batas itu sudah terlampaui.', cls: 'hint' },
          ],
        },
        {
          title: 'Setor via e-Billing',
          hint: 'Buat kode billing di DJP Online, lalu bayar lewat m-banking / minimarket sebelum tanggal 15 bulan berikutnya.',
          rows: [
            { label: 'Kode billing dibuat', val: '✓' },
            { label: 'PPh Final siap disetor', val: R(pph), cls: 'total' },
          ],
          pay: true,
        },
      ],
    };
  }

  if (role.id === 'pegawai') {
    const bj = Math.min(Math.round(bruto * TAX.BIAYA_JABATAN_RATE), TAX.BIAYA_JABATAN_MAX_BLN);
    const neto = bruto - bj;
    const netoThn = neto * 12;
    const pkp = Math.max(0, netoThn - TAX.PTKP_TK0);
    const prog = hitungProgresif(pkp);
    const pph = Math.round(prog.total / 12);
    return {
      pph, label: 'PPh 21',
      steps: [
        {
          title: 'Penghasilan Bruto',
          hint: 'Semua yang kamu terima dari pemberi kerja: gaji, tunjangan, bonus, THR.',
          rows: [...incomeLines.map((l) => ({ label: l.label, val: R(l.amt) })),
            { label: 'Bruto sebulan', val: R(bruto), cls: 'total' }],
        },
        {
          title: 'Kurangi Biaya Jabatan',
          hint: 'Negara mengakui ada "biaya untuk bekerja" — transport, dll. Ini pengurang otomatis untuk semua karyawan.',
          q: { prompt: 'Berapa besar biaya jabatan?', o: ['5% bruto (maks Rp500rb/bln)', '10% bruto tanpa batas', 'Rp1 juta tetap'], a: 0, ex: 'Tepat! 5% dari bruto, dibatasi maksimal Rp500 ribu per bulan.' },
          rows: [
            { label: `5% × ${R(bruto)}`, val: R(Math.round(bruto * 0.05)) },
            { label: 'Dipakai (maks Rp500rb)', val: '−' + R(bj).slice(2), cls: 'minus' },
            { label: 'Penghasilan neto sebulan', val: R(neto), cls: 'total' },
          ],
        },
        {
          title: 'Setahunkan, lalu Kurangi PTKP',
          hint: 'PPh dihitung per TAHUN. PTKP = penghasilan minimum untuk hidup layak yang TIDAK dipajaki.',
          q: { prompt: 'Berapa PTKP setahun untuk lajang (TK/0)?', o: ['Rp36 juta', 'Rp54 juta', 'Rp60 juta'], a: 1, ex: 'Betul, Rp54 juta per tahun. Punya tanggungan? PTKP-mu lebih besar lagi.' },
          rows: [
            { label: `Neto setahun (${R(neto)} × 12)`, val: R(netoThn) },
            { label: 'PTKP (TK/0)', val: '−' + R(TAX.PTKP_TK0).slice(2), cls: 'minus' },
            { label: 'Penghasilan Kena Pajak (PKP)', val: R(pkp), cls: 'total' },
          ],
        },
        {
          title: 'Terapkan Tarif Progresif',
          hint: 'Makin besar penghasilan, makin tinggi tarifnya — tapi bertingkat, bukan langsung semua.',
          q: { prompt: 'Tarif untuk lapisan PKP pertama (s.d. Rp60 juta)?', o: ['5%', '15%', '25%'], a: 0, ex: 'Benar! 5% untuk Rp60 juta pertama, lalu 15% untuk lapisan berikutnya.' },
          rows: [
            ...prog.rows.map((r) => ({ label: `${Math.round(r.tarif * 100)}% × ${R(r.dasar)}`, val: R(r.pajak) })),
            { label: 'PPh setahun', val: R(prog.total), cls: 'total' },
          ],
        },
        {
          title: 'PPh 21 Bulan Ini',
          hint: 'Perusahaan memotong ini dari gajimu dan menyetorkannya ke negara atas namamu.',
          rows: [
            { label: `PPh setahun ÷ 12`, val: `${R(prog.total)} ÷ 12` },
            { label: 'PPh 21 bulan ini', val: R(pph), cls: 'total' },
          ],
          pay: true,
        },
      ],
    };
  }

  // freelancer & influencer — Norma 50% + angsuran PPh 25
  const neto = Math.round(bruto * TAX.NORMA);
  const netoThn = neto * 12;
  const pkp = Math.max(0, netoThn - TAX.PTKP_TK0);
  const prog = hitungProgresif(pkp);
  const pph = Math.round(prog.total / 12);
  const nihil = pph <= 0;
  return {
    pph, label: 'Angsuran PPh 25', nihil,
    steps: [
      {
        title: 'Penghasilan Bruto',
        hint: 'Catat semua pemasukan bulan ini. Pembukuan rapi = hidup tenang saat lapor SPT!',
        rows: [...incomeLines.map((l) => ({ label: l.label, val: R(l.amt) })),
          { label: 'Bruto sebulan', val: R(bruto), cls: 'total' }],
      },
      {
        title: 'Pakai Norma (NPPN)',
        hint: 'Daripada repot hitung biaya satu-satu, pekerja lepas boleh memakai Norma: neto dianggap persentase tertentu dari bruto.',
        q: { prompt: 'Dengan NPPN jasa kreatif, penghasilan neto dianggap…', o: ['±50% dari bruto', '100% dari bruto', '10% dari bruto'], a: 0, ex: 'Benar! Setengahnya dianggap biaya, setengahnya penghasilan neto.' },
        rows: [
          { label: `Norma 50% × ${R(bruto)}`, val: R(neto) },
          { label: 'Penghasilan neto sebulan', val: R(neto), cls: 'total' },
        ],
      },
      {
        title: 'Setahunkan, lalu Kurangi PTKP',
        hint: 'Proyeksikan setahun, lalu kurangi PTKP — bagian yang tidak dipajaki.',
        q: { prompt: 'Berapa PTKP setahun untuk lajang (TK/0)?', o: ['Rp54 juta', 'Rp36 juta', 'Rp4,5 juta'], a: 0, ex: 'Tepat! Rp54 juta setahun = Rp4,5 juta per bulan.' },
        rows: [
          { label: `Neto setahun (${R(neto)} × 12)`, val: R(netoThn) },
          { label: 'PTKP (TK/0)', val: '−' + R(TAX.PTKP_TK0).slice(2), cls: 'minus' },
          { label: 'Penghasilan Kena Pajak (PKP)', val: R(pkp), cls: 'total' },
        ],
      },
      {
        title: 'Tarif Progresif → Angsuran',
        hint: 'PPh setahun dibagi 12 jadi angsuran PPh 25 yang kamu setor sendiri tiap bulan.',
        q: { prompt: 'Tarif lapisan PKP pertama (s.d. Rp60 juta)?', o: ['15%', '5%', '0,5%'], a: 1, ex: 'Benar, 5%! Lapisan berikutnya baru 15%, dan seterusnya.' },
        rows: [
          ...prog.rows.map((r) => ({ label: `${Math.round(r.tarif * 100)}% × ${R(r.dasar)}`, val: R(r.pajak) })),
          { label: 'PPh setahun', val: R(prog.total), cls: 'total' },
          { label: 'Angsuran bulan ini (÷12)', val: R(pph), cls: 'total' },
          ...(nihil ? [{ label: 'Penghasilanmu di bawah PTKP — tidak ada PPh terutang. Tapi tetap wajib lapor ya!', cls: 'hint' }] : []),
        ],
        pay: true,
      },
    ],
  };
}

function TaxWizard({ role, month, incomeLines, onDone }) {
  const [wiz] = React.useState(() => buildWizardSteps(role, incomeLines));
  const [stepIdx, setStepIdx] = React.useState(0);
  const [answered, setAnswered] = React.useState(false);
  const [chosen, setChosen] = React.useState(null);
  const [correctCount, setCorrectCount] = React.useState(0);
  const [totalQ, setTotalQ] = React.useState(0);
  const payRef = React.useRef(null);

  const step = wiz.steps[stepIdx];
  const showRows = !step.q || answered;

  function answer(i) {
    if (answered) return;
    setChosen(i);
    setAnswered(true);
    setTotalQ((t) => t + 1);
    if (i === step.q.a) { Sfx.good(); setCorrectCount((c) => c + 1); }
    else Sfx.bad();
  }

  function next() {
    if (stepIdx < wiz.steps.length - 1) {
      setStepIdx(stepIdx + 1);
      setAnswered(false);
      setChosen(null);
      Sfx.pop();
    }
  }

  function pay() {
    if (payRef.current) flyCoins(payRef.current, '#hud-city-fund', 9);
    onDone({ tax: wiz.pph, correct: correctCount, totalQ, label: wiz.label });
  }

  return (
    <Modal wide label={`Wizard Pajak — ${step.title}`}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6 }}>
        <span className="chip navy">{wiz.label} · {BULAN[month - 1]}</span>
        <span className="tiny">Langkah {stepIdx + 1}/{wiz.steps.length}</span>
      </div>
      <h2 style={{ fontSize: 25, marginBottom: 4 }}>{step.title}</h2>
      <p style={{ fontSize: 14.5, color: 'var(--ink-soft)', fontWeight: 600, lineHeight: 1.5, marginBottom: 14 }}>{step.hint}</p>

      {step.q && (
        <div style={{ background: 'var(--bg)', border: '2px solid var(--line)', borderRadius: 16, padding: 16, marginBottom: 14 }}>
          <p style={{ fontWeight: 800, fontSize: 15.5, marginBottom: 10 }}>
            <span className="chip orange" style={{ marginRight: 8 }}>Tebak dulu!</span>{step.q.prompt}
          </p>
          <div style={{ display: 'grid', gap: 8 }}>
            {step.q.o.map((o, i) => {
              let cls = 'opt';
              if (answered) {
                if (i === step.q.a) cls += ' correct';
                else if (i === chosen) cls += ' wrong';
                else cls += ' dim';
              }
              return <button key={i} className={cls} onClick={() => answer(i)}>{o}</button>;
            })}
          </div>
          {answered && (
            <p className="bounce-in" style={{ marginTop: 10, fontSize: 13.5, fontWeight: 700, color: chosen === step.q.a ? 'var(--green-deep)' : 'var(--red)' }}>
              {chosen === step.q.a ? '✓ ' : '✗ Belum tepat. '}{step.q.ex}
            </p>
          )}
        </div>
      )}

      {showRows && (
        <div style={{ display: 'grid', gap: 2, marginBottom: 18 }}>
          {step.rows.map((r, i) => (
            <div key={i} className={`calc-row ${r.cls || ''}`} style={{ animationDelay: `${i * 0.09}s` }}>
              <span>{r.label}</span>
              {r.val ? <span className="val">{r.val}</span> : null}
            </div>
          ))}
        </div>
      )}

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}>
        <StepDots total={wiz.steps.length} current={stepIdx} />
        {step.pay ? (
          showRows && (
            <span ref={payRef}>
              <Btn variant="green" big onClick={pay}>
                {wiz.pph > 0 ? `Bayar ${rupiah(wiz.pph)}` : 'Lapor Nihil'}
              </Btn>
            </span>
          )
        ) : (
          <Btn variant="navy" onClick={next} disabled={step.q && !answered}>Lanjut →</Btn>
        )}
      </div>
    </Modal>
  );
}

Object.assign(window, { TaxWizard, buildWizardSteps });
