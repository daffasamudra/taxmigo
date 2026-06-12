// ====== TAXMIGO — Simulasi Perhitungan PPh ======
// Pengguna mengisi penghasilan bruto, status PTKP, dan biaya pengurang
// (biaya jabatan otomatis, iuran pensiun/JHT, zakat) — PPh terutang terisi
// otomatis. Termasuk perhitungan suami-istri pisah harta / MT (UU HPP Ps. 8).

const TARIF_WARNA = ['var(--green)', 'var(--navy)', 'var(--yellow-deep)', 'var(--orange)', 'var(--red)'];
const TARIF_LABEL = ['≤ Rp60 jt', 'Rp60–250 jt', 'Rp250–500 jt', 'Rp500 jt–5 M', '> Rp5 M'];

function angka(v) { const n = parseFloat(v); return isNaN(n) || n < 0 ? 0 : n; }

// Rincian dasar pengenaan per lapisan dari PKP
function lapisanDasar(pkp) {
  const out = [0, 0, 0, 0, 0];
  let prev = 0;
  TAX.BRACKETS.forEach((b, i) => {
    if (pkp > prev) out[i] = Math.min(pkp, b.upTo) - prev;
    prev = b.upTo;
  });
  return out;
}

// ---------- Visual lapisan tarif progresif ----------
function TarifVisual({ pkp }) {
  const dasar = lapisanDasar(pkp);
  const mx = Math.max(...dasar, 1);
  return (
    <div className="card" style={{ padding: 18, marginBottom: 14 }}>
      <h3 style={{ fontSize: 15.5, marginBottom: 12 }}>📊 Lapisan Tarif Progresif (UU HPP No. 7/2021)</h3>
      <div style={{ display: 'grid', gap: 9 }}>
        {TAX.BRACKETS.map((b, i) => (
          <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <span className="tiny" style={{ width: 92, flex: 'none', fontWeight: 700 }}>{TARIF_LABEL[i]}<br /><span style={{ opacity: 0.7 }}>Lapisan {i + 1}</span></span>
            <div className="bar thin" style={{ flex: 1 }}>
              <div style={{ width: (dasar[i] / mx) * 100 + '%', background: TARIF_WARNA[i] }}></div>
            </div>
            <span className="num" style={{ width: 40, textAlign: 'right', fontWeight: 800, color: TARIF_WARNA[i], fontSize: 14.5 }}>{Math.round(b.rate * 100)}%</span>
          </div>
        ))}
      </div>
    </div>
  );
}

// ---------- Input rupiah / select ----------
function FieldRp({ label, hint, value, onChange, placeholder }) {
  return (
    <div style={{ marginBottom: 14 }}>
      <label style={{ display: 'block', fontWeight: 800, fontSize: 14, marginBottom: 3 }}>{label}</label>
      {hint && <p className="tiny" style={{ fontWeight: 600, marginBottom: 6 }}>{hint}</p>}
      <input type="number" min="0" value={value} placeholder={placeholder || 'Contoh: 120000000'}
        onChange={(e) => onChange(e.target.value)}
        style={{
          width: '100%', fontFamily: 'var(--font-body)', fontSize: 15.5, fontWeight: 700,
          padding: '12px 14px', borderRadius: 13, border: '2.5px solid var(--line)',
          background: '#fff', color: 'var(--ink)', outline: 'none',
        }} />
    </div>
  );
}

function FieldPTKP({ label, value, onChange, opsi }) {
  return (
    <div style={{ marginBottom: 14 }}>
      <label style={{ display: 'block', fontWeight: 800, fontSize: 14, marginBottom: 6 }}>{label}</label>
      <select value={value} onChange={(e) => onChange(e.target.value)}
        style={{
          width: '100%', fontFamily: 'var(--font-body)', fontSize: 15, fontWeight: 700,
          padding: '12px 14px', borderRadius: 13, border: '2.5px solid var(--line)',
          background: '#fff', color: 'var(--ink)', outline: 'none',
        }}>
        {(opsi || TAX.PTKP).map((p) => (
          <option key={p.id} value={p.id}>{p.label} ({rupiah(p.val)})</option>
        ))}
      </select>
    </div>
  );
}

function ptkpVal(id) { const p = TAX.PTKP.find((x) => x.id === id); return p ? p.val : TAX.PTKP[0].val; }

// ---------- LAYAR SIMULASI ----------
function SimulasiScreen({ g, onDone, onBack }) {
  const role = ROLES.find((r) => r.id === g.role) || ROLES[0];
  const [tab, setTab] = React.useState(role.metode === 'pisah' ? 'pisah' : 'normal');

  // panel normal
  const [bruto, setBruto] = React.useState('');
  const [ptkp, setPtkp] = React.useState('TK0');
  const [iuran, setIuran] = React.useState('');
  const [zakat, setZakat] = React.useState('');

  // panel pisah harta
  const [brutoS, setBrutoS] = React.useState('');
  const [brutoI, setBrutoI] = React.useState('');
  const [ptkpS, setPtkpS] = React.useState('TK0');
  const [ptkpI, setPtkpI] = React.useState('TK0');

  const metode = role.metode === 'pisah' ? 'jabatan' : role.metode;
  const b = angka(bruto);

  // ----- perhitungan panel normal -----
  let hasil = null;
  if (b > 0) {
    if (metode === 'final') {
      hasil = { final: true, pph: Math.round(b * TAX.UMKM_RATE) };
    } else {
      let pengurang = 0, pengurangLabel = '';
      if (metode === 'jabatan') {
        pengurang = Math.min(b * TAX.BIAYA_JABATAN_RATE, TAX.BIAYA_JABATAN_MAX);
        pengurangLabel = 'Biaya Jabatan (5%, maks Rp6 jt/thn)';
      } else if (metode === 'pensiun') {
        pengurang = Math.min(b * TAX.BIAYA_PENSIUN_RATE, TAX.BIAYA_PENSIUN_MAX);
        pengurangLabel = 'Biaya Pensiun (5%, maks Rp2,4 jt/thn)';
      } else { // norma
        pengurang = Math.round(b * (1 - TAX.NORMA));
        pengurangLabel = `Norma Penghitungan (contoh: neto ${TAX.NORMA * 100}% × bruto — PER-17/PJ/2015)`;
      }
      const iu = metode === 'norma' ? 0 : angka(iuran);
      const zk = angka(zakat);
      const neto = Math.max(0, b - pengurang - iu - zk);
      const pv = ptkpVal(ptkp);
      const pkp = Math.max(0, neto - pv);
      const prog = hitungProgresif(pkp);
      hasil = { final: false, pengurang, pengurangLabel, iuran: iu, zakat: zk, neto, ptkp: pv, pkp, prog, pph: prog.total };
    }
  }

  // ----- perhitungan pisah harta -----
  const bs = angka(brutoS), bi = angka(brutoI);
  let pisah = null;
  if (bs > 0 || bi > 0) {
    const hit = (br, pid) => {
      const bj = Math.min(br * TAX.BIAYA_JABATAN_RATE, TAX.BIAYA_JABATAN_MAX);
      const pkp = Math.max(0, (br - bj) - ptkpVal(pid));
      return hitungProgresif(pkp).total;
    };
    const pphS = hit(bs, ptkpS), pphI = hit(bi, ptkpI);
    const brutoG = bs + bi;
    const bjG = Math.min(brutoG * TAX.BIAYA_JABATAN_RATE, TAX.BIAYA_JABATAN_MAX);
    const pkpG = Math.max(0, (brutoG - bjG) - ptkpVal('K0'));
    const pphG = hitungProgresif(pkpG).total;
    pisah = { pphS, pphI, total: pphS + pphI, gabung: pphG, selisih: (pphS + pphI) - pphG };
  }

  const adaHasil = tab === 'normal' ? !!hasil : !!pisah;
  const tabBtn = (id, label) => (
    <Btn small variant={tab === id ? '' : 'ghost'} style={{ flex: 1 }} onClick={() => setTab(id)}>{label}</Btn>
  );

  return (
    <div className="screen" data-screen-label="Simulasi Hitung PPh" style={{ maxWidth: 720 }}>
      <div style={{ textAlign: 'center', margin: '8px 0 18px' }}>
        <span className="chip orange">🧮 Simulasi Perhitungan PPh</span>
        <h1 style={{ fontSize: 'clamp(26px, 5vw, 36px)', margin: '10px 0 6px', color: 'var(--navy-deep)' }}>Hitung PPh Terutangmu</h1>
        <p style={{ fontWeight: 700, color: 'var(--ink-soft)' }}>
          Peran: <b>{role.nama}</b> — isi penghasilan setahun, PPh terutang terhitung otomatis sesuai regulasi.
        </p>
      </div>

      <div style={{ display: 'flex', gap: 8, marginBottom: 18 }}>
        {tabBtn('normal', '📊 Tarif Progresif')}
        {tabBtn('pisah', '💑 Pisah Harta / MT')}
      </div>

      {tab === 'normal' && (
        <div>
          <div className="card" style={{ padding: 20, marginBottom: 14 }}>
            <FieldRp label="💰 Penghasilan Bruto Setahun (Rp)"
              hint={metode === 'final' ? 'Masukkan total omzet usaha setahun (≤ Rp4,8 miliar)' : 'Total gaji / honorarium / omzet setahun sebelum pengurang'}
              value={bruto} onChange={setBruto} />
            {metode !== 'final' && <FieldPTKP label="👨‍👩‍👧 Status PTKP" value={ptkp} onChange={setPtkp} />}
            {(metode === 'jabatan' || metode === 'pensiun') && (
              <FieldRp label="🏦 Iuran Pensiun / JHT Setahun (Rp) — Opsional"
                hint="Iuran ke dana pensiun resmi yang kamu bayar sendiri, dapat mengurangi bruto"
                value={iuran} onChange={setIuran} placeholder="0 jika tidak ada" />
            )}
            {metode !== 'final' && (
              <FieldRp label="🕌 Zakat Penghasilan (Rp) — Opsional"
                hint="Zakat ke BAZNAS/LAZ resmi mengurangi penghasilan neto (UU HPP Ps. 9 ayat 1g)"
                value={zakat} onChange={setZakat} placeholder="0 jika tidak ada" />
            )}
          </div>

          {hasil && !hasil.final && <TarifVisual pkp={hasil.pkp} />}

          {hasil && (
            <div className="bounce-in">
              <div className="card" style={{ padding: 22, marginBottom: 14, textAlign: 'center', background: 'var(--navy)', border: 'none' }}>
                <p className="tiny" style={{ color: '#cfe0ef', textTransform: 'uppercase', letterSpacing: '0.08em' }}>PPh Terutang Setahun</p>
                <p style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(28px, 5vw, 38px)', fontWeight: 700, color: 'var(--yellow)' }}>
                  <CountUp to={hasil.pph} dur={600} />
                </p>
                <p className="tiny" style={{ color: '#cfe0ef' }}>
                  {hasil.final ? 'PPh Final 0,5% dari Omzet (PP 23/2018)'
                    : hasil.pph === 0 ? 'Penghasilan di bawah PTKP — tidak kena pajak, tapi tetap wajib lapor SPT!'
                    : 'Tarif Progresif 5 Lapisan (UU HPP No. 7/2021)'}
                </p>
              </div>

              <div className="card" style={{ padding: 18, marginBottom: 14 }}>
                {hasil.final ? (
                  <div style={{ display: 'grid', gap: 2 }}>
                    <div className="calc-row" style={{ background: 'var(--bg)' }}><span>Omzet bruto setahun</span><span className="val">{rupiah(b)}</span></div>
                    <div className="calc-row"><span>Tarif PPh Final UMKM</span><span className="val">0,5%</span></div>
                    <div className="calc-row hint"><span>PPh Final dihitung langsung dari omzet — tanpa biaya pengurang, PTKP, maupun PKP.</span></div>
                    <div className="calc-row total"><span>PPh Final terutang</span><span className="val">{rupiah(hasil.pph)}</span></div>
                  </div>
                ) : (
                  <div style={{ display: 'grid', gap: 2 }}>
                    <div className="calc-row" style={{ background: 'var(--bg)' }}><span>Penghasilan Bruto</span><span className="val">{rupiah(b)}</span></div>
                    <div className="calc-row minus"><span>{hasil.pengurangLabel}</span><span className="val">−{rupiah(hasil.pengurang).slice(2)}</span></div>
                    {hasil.iuran > 0 && <div className="calc-row minus"><span>Iuran Pensiun / JHT</span><span className="val">−{rupiah(hasil.iuran).slice(2)}</span></div>}
                    {hasil.zakat > 0 && <div className="calc-row minus"><span>Zakat Penghasilan (pengurang neto)</span><span className="val">−{rupiah(hasil.zakat).slice(2)}</span></div>}
                    <div className="calc-row" style={{ background: 'var(--bg)' }}><span>Penghasilan Neto</span><span className="val">{rupiah(hasil.neto)}</span></div>
                    <div className="calc-row minus"><span>PTKP ({TAX.PTKP.find((p) => p.id === ptkp).label.split(' — ')[0]})</span><span className="val">−{rupiah(hasil.ptkp).slice(2)}</span></div>
                    <div className="calc-row" style={{ background: 'var(--bg)' }}><span>PKP (Penghasilan Kena Pajak)</span><span className="val">{rupiah(hasil.pkp)}</span></div>
                    {hasil.prog.rows.map((r, i) => (
                      <div key={i} className="calc-row"><span>Lapisan {i + 1} — {Math.round(r.tarif * 100)}% × {rupiah(r.dasar)}</span><span className="val">{rupiah(r.pajak)}</span></div>
                    ))}
                    <div className="calc-row total"><span>PPh Terutang</span><span className="val">{rupiah(hasil.pph)}</span></div>
                  </div>
                )}
              </div>

              <div style={{ background: '#faf0d2', border: '2px dashed var(--yellow-deep)', borderRadius: 14, padding: '13px 16px', marginBottom: 16 }}>
                <p style={{ fontSize: 13.5, fontWeight: 700, color: '#93702a', lineHeight: 1.55 }}>
                  💡 <b>Catatan Simulasi:</b> angka bersifat ilustratif. Biaya jabatan = 5% × bruto (maks Rp6 juta/tahun).
                  Zakat ke BAZNAS/LAZ resmi mengurangi penghasilan neto. Untuk perhitungan & pelaporan resmi, gunakan <b>Coretax DJP</b>.
                </p>
              </div>
            </div>
          )}
        </div>
      )}

      {tab === 'pisah' && (
        <div>
          <div style={{ background: '#dde8f2', border: '2px solid var(--navy)', borderRadius: 14, padding: '13px 16px', marginBottom: 14 }}>
            <p style={{ fontSize: 13.5, fontWeight: 700, color: 'var(--navy-deep)', lineHeight: 1.6 }}>
              💑 <b>Pisah Harta / Memilih Terpisah (MT) — UU HPP Pasal 8 ayat (2):</b> berlaku jika suami-istri punya
              perjanjian pisah harta tertulis, ATAU istri memilih menjalankan kewajiban pajaknya sendiri.
              Masing-masing membuat SPT dengan NPWP berbeda.
            </p>
          </div>
          <div className="card" style={{ padding: 20, marginBottom: 14 }}>
            <FieldRp label="👔 Penghasilan Bruto Suami Setahun (Rp)" value={brutoS} onChange={setBrutoS} placeholder="Contoh: 150000000" />
            <FieldPTKP label="Status PTKP Suami (tanggungan anak biasanya di pihak suami)" value={ptkpS} onChange={setPtkpS}
              opsi={TAX.PTKP.filter((p) => p.id !== 'K0')} />
            <FieldRp label="👗 Penghasilan Bruto Istri Setahun (Rp)" value={brutoI} onChange={setBrutoI} placeholder="Contoh: 90000000" />
            <FieldPTKP label="Status PTKP Istri (umumnya PTKP pribadi TK/0)" value={ptkpI} onChange={setPtkpI}
              opsi={TAX.PTKP.filter((p) => p.id === 'TK0' || p.id === 'K0' || p.id === 'K1')} />
          </div>

          {pisah && (
            <div className="bounce-in">
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 14 }}>
                <div className="card" style={{ padding: 16, textAlign: 'center', background: 'var(--navy)', border: 'none' }}>
                  <p className="tiny" style={{ color: '#cfe0ef' }}>PPh Suami</p>
                  <p style={{ fontFamily: 'var(--font-display)', fontSize: 22, fontWeight: 700, color: 'var(--yellow)' }}>{rupiah(pisah.pphS)}</p>
                </div>
                <div className="card" style={{ padding: 16, textAlign: 'center', background: 'var(--green-deep)', border: 'none' }}>
                  <p className="tiny" style={{ color: '#d9ead9' }}>PPh Istri</p>
                  <p style={{ fontFamily: 'var(--font-display)', fontSize: 22, fontWeight: 700, color: 'var(--yellow)' }}>{rupiah(pisah.pphI)}</p>
                </div>
              </div>
              <div className="card" style={{ padding: 18, marginBottom: 14 }}>
                <div style={{ display: 'grid', gap: 2 }}>
                  <div className="calc-row total"><span>Total PPh Suami + Istri</span><span className="val">{rupiah(pisah.total)}</span></div>
                  <div className="calc-row" style={{ background: 'var(--bg)' }}><span>Perbandingan jika digabung (K/0)</span><span className="val">{rupiah(pisah.gabung)}</span></div>
                  <div className="calc-row"><span>Selisih (pisah vs gabung)</span>
                    <span className="val" style={{ color: pisah.selisih > 0 ? 'var(--red)' : 'var(--green-deep)' }}>
                      {pisah.selisih > 0 ? `+${rupiah(pisah.selisih).slice(2)} lebih besar jika pisah` : pisah.selisih < 0 ? `${rupiah(pisah.selisih)} lebih hemat jika pisah` : 'Sama'}
                    </span>
                  </div>
                </div>
              </div>
              <div style={{ background: '#dde8f2', borderRadius: 14, padding: '13px 16px', marginBottom: 16 }}>
                <p style={{ fontSize: 13, fontWeight: 700, color: 'var(--navy-deep)', lineHeight: 1.55 }}>
                  📌 <b>Catatan:</b> saat pisah harta/MT, tanggungan anak hanya diakui pada salah satu pihak (biasanya suami).
                  Istri memakai PTKP pribadi kecuali ada kesepakatan lain. Dasar hukum: UU HPP No. 7/2021 Pasal 8 ayat (2).
                </p>
              </div>
            </div>
          )}
        </div>
      )}

      <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}>
        <Btn variant="ghost" onClick={onBack}>← Menu</Btn>
        <Btn variant="green" disabled={!adaHasil && !g.hitungDone} onClick={() => onDone(adaHasil)} className={adaHasil && !g.hitungDone ? 'pulse' : ''}>
          {g.hitungDone ? 'Selesai →' : `Simpan Hasil Simulasi (+${POIN.HITUNG} Poin) →`}
        </Btn>
      </div>
    </div>
  );
}

Object.assign(window, { SimulasiScreen, TarifVisual });
