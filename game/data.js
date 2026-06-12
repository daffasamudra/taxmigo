// ====== TAXMIGO — Data Game ======
// Materi & mekanisme mengikuti "MODUL VALIDASI MATERI TAXMIGO KPP":
// UU HPP No. 7/2021 (tarif progresif 5 lapisan), PMK-101/PMK.010/2016 (PTKP),
// PP 23/2018 (PPh Final UMKM 0,5%), PER-17/PJ/2015 (Norma), PMK 112/2022
// (NIK = NPWP), dan Coretax DJP (berlaku mulai 1 Januari 2025).

const TAX = {
  PTKP: [
    { id: 'TK0', label: 'TK/0 — Belum Menikah',        val: 54000000 },
    { id: 'K0',  label: 'K/0 — Menikah, 0 Tanggungan', val: 58500000 },
    { id: 'K1',  label: 'K/1 — Menikah, 1 Tanggungan', val: 63000000 },
    { id: 'K2',  label: 'K/2 — Menikah, 2 Tanggungan', val: 67500000 },
    { id: 'K3',  label: 'K/3 — Menikah, 3 Tanggungan', val: 72000000 },
  ],
  BIAYA_JABATAN_RATE: 0.05,  BIAYA_JABATAN_MAX: 6000000,  // 5% bruto, maks Rp6 jt/tahun (pegawai tetap)
  BIAYA_PENSIUN_RATE: 0.05,  BIAYA_PENSIUN_MAX: 2400000,  // 5% bruto, maks Rp2,4 jt/tahun (pensiunan)
  NORMA: 0.5,                // contoh norma 50% (tenaga ahli/pekerjaan bebas — PER-17/PJ/2015)
  UMKM_RATE: 0.005,          // PPh Final UMKM 0,5% (PP 23/2018)
  UMKM_BATAS_OMZET: 4800000000,
  BRACKETS: [
    { upTo: 60000000,   rate: 0.05 },
    { upTo: 250000000,  rate: 0.15 },
    { upTo: 500000000,  rate: 0.25 },
    { upTo: 5000000000, rate: 0.30 },
    { upTo: Infinity,   rate: 0.35 },
  ],
};

// Hitung PPh progresif dari PKP setahun. Mengembalikan {total, rows}
function hitungProgresif(pkp) {
  let sisa = Math.max(0, pkp), prev = 0, total = 0;
  const rows = [];
  for (const b of TAX.BRACKETS) {
    if (sisa <= 0) break;
    const lebar = b.upTo - prev;
    const dasar = Math.min(sisa, lebar);
    const pajak = Math.round(dasar * b.rate);
    rows.push({ tarif: b.rate, dasar, pajak, batas: b.upTo });
    total += pajak;
    sisa -= dasar;
    prev = b.upTo;
  }
  return { total, rows };
}

function rupiah(n) {
  const neg = n < 0;
  return (neg ? '−Rp' : 'Rp') + Math.abs(Math.round(n)).toLocaleString('id-ID');
}
function rnd(min, max) { return Math.round(min + Math.random() * (max - min)); }
function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }

// ====== POIN & DANA PEMBANGUNAN (sistem gamifikasi sesuai modul validasi) ======
const POIN = {
  PERAN: 50,      // memilih peran +50 poin
  MATERI: 50,     // membaca 1 modul materi +50 poin
  KUIS: 150,      // menjawab kuis benar +150 poin per soal
  HITUNG: 100,    // menyelesaikan simulasi perhitungan +100 poin
  SORT_BENAR: 20, // bonus mini game sortir pajak
};
const FUND = {
  PERAN: 70, MATERI: 50, HITUNG: 120, KUIS_BENAR: 35, MANFAAT: 100, SORT_BENAR: 10,
};

// ====== LEVEL (Pemula → Novice → Intermediate → Advanced → Expert → Master) ======
const LEVELS = [
  { min: 0,    nama: 'Pemula',       desc: 'Perjalanan belajar pajakmu baru dimulai!' },
  { min: 300,  nama: 'Novice',       desc: 'Kamu mulai paham dasar-dasar PPh OP.' },
  { min: 700,  nama: 'Intermediate', desc: 'Tarif progresif & PTKP sudah di genggamanmu.' },
  { min: 1200, nama: 'Advanced',     desc: 'Perhitungan PPh bukan lagi hal menakutkan!' },
  { min: 1800, nama: 'Expert',       desc: 'Kamu layak membantu WP lain memahami pajak.' },
  { min: 2500, nama: 'Master',       desc: 'Master Coretax & PPh OP — luar biasa!' },
];
function getLevelIdx(score) {
  let i = 0;
  for (let k = 0; k < LEVELS.length; k++) if (score >= LEVELS[k].min) i = k;
  return i;
}

// ====== BADGE & REWARD ======
const BADGES = [
  { id: 'peran',   nama: 'Identitas WP',     icon: '🎭', desc: 'Memilih peran wajib pajak',            check: (g) => !!g.role },
  { id: 'hitung',  nama: 'Kalkulator Andal', icon: '🧮', desc: 'Menyelesaikan simulasi perhitungan PPh', check: (g) => g.hitungDone },
  { id: 'materi',  nama: 'Kutu Buku Pajak',  icon: '📚', desc: 'Membaca kelima modul materi',          check: (g) => (g.materiRead || []).length >= 5 },
  { id: 'kuis',    nama: 'Penakluk Kuis',    icon: '🎯', desc: 'Menyelesaikan kuis 10 soal',           check: (g) => g.kuisDone },
  { id: 'combo',   nama: 'Combo Master',     icon: '🔥', desc: 'Menjawab benar 10/10 soal kuis',       check: (g) => g.kuisBenar >= 10 },
  { id: 'manfaat', nama: 'Visioner Pajak',   icon: '🌟', desc: 'Memahami manfaat pajak untuk masa depan', check: (g) => g.manfaatRead },
  { id: 'kota',    nama: 'Arsitek Kota',     icon: '🏙️', desc: 'Membangun 8 fasilitas publik di kota', check: (g) => g.built >= 8 },
];

// ====== 6 PERAN (sesuai modul validasi: pegawai tetap, freelancer, UMKM,
//        tenaga ahli, pisah harta/MT, pensiunan) ======
const ROLES = [
  {
    id: 'pegawai', nama: 'Pegawai Tetap', chip: 'PPh 21', chip2: 'SPT Tahunan OP',
    icon: 'briefcase', warna: '#33597f', metode: 'jabatan',
    desc: 'Gaji tetap bulanan, PPh 21 dipotong pemberi kerja. Kamu tetap wajib paham hitungannya dan lapor SPT Tahunan.',
    fakta: 'Pegawai tetap berhak pengurang "biaya jabatan" 5% dari bruto, maksimal Rp6 juta per tahun.',
  },
  {
    id: 'freelancer', nama: 'Freelancer', chip: 'Norma NPPN', chip2: 'SPT Tahunan OP',
    icon: 'laptop', warna: '#b3622e', metode: 'norma',
    desc: 'Pekerja lepas dengan penghasilan dari berbagai klien. Penghasilan neto dihitung memakai Norma (NPPN).',
    fakta: 'Persentase norma berbeda per jenis pekerjaan & lokasi — diatur PER-17/PJ/2015 (contoh simulasi: 50%).',
  },
  {
    id: 'umkm', nama: 'Pelaku UMKM', chip: 'PPh Final 0,5%', chip2: 'PP 23/2018',
    icon: 'store', warna: '#3e7c52', metode: 'final',
    desc: 'Omzet ≤ Rp4,8 miliar/tahun cukup bayar PPh Final 0,5% dari omzet — tanpa perlu menghitung PKP.',
    fakta: 'PPh Final UMKM berlaku maksimal 7 tahun bagi WP orang pribadi (PP 23/2018).',
  },
  {
    id: 'ahli', nama: 'Tenaga Ahli', chip: 'Norma / Pembukuan', chip2: 'PER-17/PJ/2015',
    icon: 'cross', warna: '#7e57a8', metode: 'norma',
    desc: 'Dokter, pengacara, akuntan, konsultan. Penghasilan neto dihitung dengan norma (contoh: 50% × omzet).',
    fakta: 'Pengguna norma wajib memberitahu KPP dalam 3 bulan pertama tahun pajak.',
  },
  {
    id: 'pisah', nama: 'Pisah Harta / MT', chip: 'SPT Terpisah', chip2: 'UU HPP Ps. 8',
    icon: 'rings', warna: '#a8504f', metode: 'pisah',
    desc: 'Suami-istri dengan perjanjian pisah harta, atau istri Memilih Terpisah (MT) dengan NPWP sendiri. Masing-masing lapor SPT.',
    fakta: 'Saat pisah harta/MT, masing-masing memakai PTKP pribadi & tanggungan anak hanya di satu pihak.',
  },
  {
    id: 'pensiunan', nama: 'Pensiunan', chip: 'Biaya Pensiun', chip2: 'SPT via Coretax',
    icon: 'cane', warna: '#5d7d46', metode: 'pensiun',
    desc: 'Uang pensiun & penghasilan pasif. Berhak pengurang biaya pensiun 5% dari bruto, maksimal Rp2,4 juta/tahun.',
    fakta: 'Penerima pensiun berkala tetap wajib lapor SPT Tahunan — kini lebih mudah lewat Coretax.',
  },
];

// ====== 5 MODUL MATERI (sesuai modul validasi) ======
const MATERI = [
  {
    id: 'mat1', icon: '📊', warna: '#33597f',
    judul: 'Tarif PPh Progresif & Biaya Pengurang',
    sub: 'UU HPP No. 7/2021 · Berlaku sejak tahun pajak 2022',
    tags: ['📈 Tarif Progresif', '✅ UU HPP 2021', '🕌 Zakat'],
    blocks: [
      { p: 'Pajak Penghasilan Orang Pribadi bersifat progresif — semakin tinggi penghasilan, semakin tinggi tarifnya. Prinsip ini disebut "ability to pay".' },
      { h: 'Lapisan Tarif PPh OP (UU HPP No. 7 Tahun 2021):' },
      { ul: [
        'PKP s.d. Rp60 juta → 5%',
        'PKP Rp60 jt – Rp250 jt → 15%',
        'PKP Rp250 jt – Rp500 jt → 25%',
        'PKP Rp500 jt – Rp5 miliar → 30%',
        'PKP > Rp5 miliar → 35% (lapisan baru dari UU HPP 2021)',
      ] },
      { h: 'Biaya Pengurang Sebelum PTKP:' },
      { ul: [
        'Biaya Jabatan: 5% × bruto, maks Rp6.000.000/tahun (Rp500.000/bulan) — khusus pegawai tetap',
        'Biaya Pensiun: 5% × bruto, maks Rp2.400.000/tahun — untuk penerima pensiun',
        'Iuran Pensiun & JHT yang dibayar pegawai sendiri ke dana pensiun resmi dapat dikurangkan dari bruto',
        'Zakat Penghasilan ke BAZNAS/LAZ resmi mengurangi penghasilan neto (UU HPP Ps. 9 ayat 1g)',
      ] },
    ],
  },
  {
    id: 'mat2', icon: '💳', warna: '#3e7c52',
    judul: 'PTKP, PKP & Pisah Harta',
    sub: 'PMK-101/PMK.010/2016 · UU HPP Pasal 7 & 8',
    tags: ['✅ PTKP 2016–2024', '👨‍👩‍👧 Syarat Tanggungan', '💑 Pisah Harta'],
    blocks: [
      { p: 'PTKP (Penghasilan Tidak Kena Pajak) adalah batas penghasilan yang tidak dikenakan pajak, diatur PMK-101/PMK.010/2016.' },
      { h: 'Besaran PTKP per tahun:' },
      { ul: [
        'WP sendiri: Rp54.000.000 (TK/0)',
        'Tambahan status menikah: Rp4.500.000',
        'Tambahan tiap tanggungan (maks 3 orang): Rp4.500.000/orang',
        'Contoh: K/3 = Rp54 jt + Rp4,5 jt + (3 × Rp4,5 jt) = Rp72.000.000',
      ] },
      { h: 'Siapa yang boleh menjadi tanggungan? (UU PPh Pasal 7)' },
      { ul: [
        'Boleh: anak kandung/angkat yang belum menikah & tak berpenghasilan, orang tua/mertua yang ditanggung penuh, saudara sedarah garis lurus tanpa penghasilan',
        'Tidak boleh: anggota keluarga yang berpenghasilan sendiri, anak yang sudah menikah, ipar/sepupu, serta istri ber-NPWP sendiri (MT)',
      ] },
      { h: 'Pisah Harta / Memilih Terpisah (MT) — UU HPP Pasal 8:' },
      { ul: [
        'Berlaku jika ada perjanjian pisah harta tertulis, ATAU istri memilih melaksanakan kewajiban pajak sendiri (MT)',
        'Masing-masing lapor SPT dengan NPWP sendiri',
        'Masing-masing hanya mendapat PTKP pribadi (Rp54 jt); tanggungan anak dicatat di salah satu pihak saja',
      ] },
      { note: 'Rumus: Penghasilan Neto − PTKP = PKP (Penghasilan Kena Pajak). PKP inilah yang dikenai tarif progresif.' },
    ],
  },
  {
    id: 'mat3', icon: '📋', warna: '#b3622e',
    judul: 'Formulir SPT & Cara Lapor Pajak',
    sub: 'Coretax DJP 2025 · Batas Waktu & Sanksi UU KUP',
    tags: ['🖥️ Coretax DJP', '⚠️ Sanksi KUP'],
    blocks: [
      { h: 'Pelaporan SPT Tahunan OP via Coretax DJP:' },
      { p: 'Sejak Coretax DJP diluncurkan 1 Januari 2025, pelaporan SPT Tahunan dilakukan melalui platform Coretax. Formulir 1770, 1770S, dan 1770SS kini terintegrasi dalam antarmuka digital Coretax.' },
      { ul: [
        'Akses di coretaxdjp.pajak.go.id atau aplikasi mobile DJP',
        'Login dengan NIK/NPWP 16 digit + password + kode otorisasi',
        'Data bukti potong (e-Bupot) tersedia otomatis — tinggal verifikasi, lengkapi, dan submit',
      ] },
      { h: 'Batas Waktu Pelaporan:' },
      { ul: [
        'SPT Tahunan Orang Pribadi → paling lambat 31 Maret tahun berikutnya',
        'SPT Tahunan Badan → paling lambat 30 April',
      ] },
      { h: 'Sanksi Pajak (UU KUP):' },
      { ul: [
        'Terlambat lapor SPT Tahunan OP: denda Rp100.000',
        'Terlambat lapor SPT Tahunan Badan: denda Rp1.000.000',
        'Terlambat bayar: bunga sesuai suku bunga acuan Menteri Keuangan (per bulan)',
      ] },
    ],
  },
  {
    id: 'mat4', icon: '🏪', warna: '#7e57a8',
    judul: 'PPh Final UMKM & Norma Penghasilan',
    sub: 'PP 23/2018 · PER-17/PJ/2015',
    tags: ['🏪 UMKM 0,5%', '📊 Norma NPPN'],
    blocks: [
      { h: 'PPh Final UMKM (PP No. 23 Tahun 2018):' },
      { ul: [
        'Tarif 0,5% dari omzet bruto — tidak perlu menghitung PKP',
        'Berlaku untuk WP dengan omzet ≤ Rp4,8 miliar/tahun',
        'Masa berlaku: WP OP 7 tahun, CV/Firma 4 tahun, PT 3 tahun',
        'Dibayar per bulan via e-Billing / Coretax',
      ] },
      { h: 'Norma Penghitungan Penghasilan Neto (NPPN):' },
      { ul: [
        'Untuk WP OP pekerjaan bebas/usaha beromzet < Rp4,8 M yang tidak menyelenggarakan pembukuan',
        'Persentase norma berbeda per jenis pekerjaan & lokasi (PER-17/PJ/2015) — contoh sebagian tenaga ahli: 50% × omzet',
        'Wajib memberitahu KPP dalam 3 bulan pertama tahun pajak',
      ] },
    ],
  },
  {
    id: 'mat5', icon: '💻', warna: '#2a7d83',
    judul: 'Coretax DJP & Digitalisasi Pajak',
    sub: 'NIK = NPWP (PMK 112/2022) · Coretax DJP 2025',
    tags: ['💻 Coretax', '🆔 NIK=NPWP', '📱 Digitalisasi'],
    blocks: [
      { h: 'NIK sebagai NPWP (PMK No. 112/PMK.03/2022):' },
      { ul: [
        'Mulai 1 Januari 2024, NIK (16 digit KTP) resmi menjadi NPWP bagi seluruh WP OP penduduk Indonesia',
        'Menggantikan NPWP 15 digit lama secara penuh',
        'Aktivasi di coretaxdjp.pajak.go.id atau KPP terdekat',
      ] },
      { h: 'Coretax DJP — Sistem Pajak Generasi Baru (mulai 1 Januari 2025):' },
      { ul: [
        'Terintegrasi dengan Dukcapil, BPJS, perbankan, dan sistem pemerintah lain',
        'Fitur: lapor SPT, e-Billing, e-Faktur, e-Objection, pendaftaran NPWP online, notifikasi otomatis',
      ] },
      { h: '7 Langkah Lapor SPT via Coretax:' },
      { ul: [
        '1. Buka coretaxdjp.pajak.go.id atau aplikasi mobile DJP',
        '2. Login dengan NIK/NPWP + password / kode otorisasi',
        '3. Pilih menu Lapor SPT → SPT Tahunan OP',
        '4. Sistem otomatis mengambil data e-Bupot & pihak ketiga',
        '5. Verifikasi data, isi kekurangan, hitung PPh terutang',
        '6. Bayar via e-Billing jika kurang bayar',
        '7. Submit → BPE (Bukti Penerimaan Elektronik) otomatis terbit',
      ] },
    ],
  },
];

// ====== 10 SOAL KUIS (+150 poin per jawaban benar, combo untuk jawaban beruntun) ======
const SOAL = [
  {
    q: 'Berdasarkan UU HPP No. 7 Tahun 2021, tarif PPh Orang Pribadi untuk PKP sampai dengan Rp60.000.000 (Lapisan 1) adalah…',
    o: ['2%', '5%', '10%', '15%'], a: 1, kat: 'Tarif Progresif',
    ex: 'Lapisan pertama tarif progresif PPh OP sesuai UU HPP No. 7/2021 adalah 5%, berlaku untuk PKP s.d. Rp60 juta per tahun (sejak tahun pajak 2022).',
  },
  {
    q: 'UU HPP No. 7 Tahun 2021 menambahkan lapisan tarif kelima PPh OP. Tarif untuk PKP di atas Rp5 miliar adalah…',
    o: ['25%', '30%', '35%', '40%'], a: 2, kat: 'Tarif Progresif',
    ex: 'UU HPP menambah lapisan ke-5 sebesar 35% untuk PKP di atas Rp5 miliar. Sebelumnya hanya ada 4 lapisan dengan tarif tertinggi 30%.',
  },
  {
    q: 'Dalam sistem tarif progresif PPh OP (UU HPP No. 7/2021), berapa tarif untuk lapisan PKP Rp60 juta s.d. Rp250 juta?',
    o: ['5%', '10%', '15%', '25%'], a: 2, kat: 'Tarif Progresif',
    ex: 'Lapisan kedua tarif progresif PPh OP adalah 15%, berlaku untuk PKP antara Rp60 juta hingga Rp250 juta.',
  },
  {
    q: 'Besaran PTKP untuk Wajib Pajak lajang (TK/0) sesuai PMK-101/PMK.010/2016 yang masih berlaku adalah…',
    o: ['Rp36.000.000', 'Rp48.000.000', 'Rp54.000.000', 'Rp60.000.000'], a: 2, kat: 'PTKP',
    ex: 'PTKP TK/0 = Rp54.000.000 per tahun berdasarkan PMK-101/PMK.010/2016 — PTKP dasar untuk WP belum menikah tanpa tanggungan.',
  },
  {
    q: 'Besaran tambahan PTKP karena status menikah berdasarkan PMK-101/PMK.010/2016 adalah…',
    o: ['Rp3.000.000', 'Rp4.500.000', 'Rp6.000.000', 'Rp9.000.000'], a: 1, kat: 'PTKP',
    ex: 'Tambahan PTKP karena menikah adalah Rp4.500.000/tahun, sehingga PTKP K/0 = Rp54 jt + Rp4,5 jt = Rp58.500.000.',
  },
  {
    q: 'Besaran tambahan PTKP untuk setiap tanggungan berdasarkan PMK-101/PMK.010/2016 adalah… dengan maksimal tanggungan…',
    o: ['Rp3.000.000, maks 3 orang', 'Rp4.500.000, maks 3 orang', 'Rp4.500.000, maks 4 orang', 'Rp6.000.000, maks 3 orang'], a: 1, kat: 'PTKP',
    ex: 'Tiap tanggungan menambah PTKP Rp4.500.000, maksimal 3 orang. PTKP K/3 = Rp54 jt + Rp4,5 jt + (3 × Rp4,5 jt) = Rp72.000.000.',
  },
  {
    q: 'Biaya jabatan yang dapat dikurangkan dari penghasilan bruto pegawai tetap adalah… dengan batas maksimum per tahun…',
    o: ['5%, maks Rp4.000.000', '5%, maks Rp6.000.000', '10%, maks Rp6.000.000', '10%, maks Rp12.000.000'], a: 1, kat: 'Biaya Jabatan',
    ex: 'Biaya jabatan = 5% × bruto, maks Rp6.000.000/tahun (Rp500.000/bulan) khusus pegawai tetap — pengurang sebelum PTKP untuk menghitung PKP.',
  },
  {
    q: 'Zakat penghasilan yang dibayarkan ke BAZNAS/LAZ resmi dalam perhitungan PPh OP berfungsi sebagai…',
    o: ['Penambah Penghasilan Kena Pajak', 'Pengurang penghasilan neto', 'Tidak berpengaruh pada PPh', 'Pengurang langsung PPh terutang'], a: 1, kat: 'Zakat & PKP',
    ex: 'Berdasarkan UU HPP Pasal 9 ayat (1) huruf g, zakat ke BAZNAS/LAZ resmi mengurangi penghasilan neto, sehingga PKP dan PPh terutang ikut turun.',
  },
  {
    q: 'Berdasarkan UU HPP Pasal 8 ayat (2), kondisi yang mewajibkan suami-istri melaporkan SPT secara terpisah dengan NPWP masing-masing adalah…',
    o: ['Jika penghasilan suami lebih kecil dari istri', 'Jika memiliki perjanjian pisah harta tertulis atau istri memilih MT', 'Jika keduanya ASN / pegawai negeri', 'Jika memiliki anak lebih dari 2'], a: 1, kat: 'Pisah Harta / MT',
    ex: 'Pisah harta/MT berlaku jika: (1) ada perjanjian pisah harta tertulis, atau (2) istri Memilih Terpisah (MT). Masing-masing lapor SPT dengan NPWP sendiri.',
  },
  {
    q: 'Saat suami-istri pisah harta / Memilih Terpisah (MT), bagaimana ketentuan PTKP masing-masing pihak?',
    o: ['Keduanya tetap mendapat PTKP K/0 penuh', 'Masing-masing hanya PTKP pribadi (Rp54 jt) dan tanggungan anak hanya di satu pihak', 'Suami mendapat PTKP ganda, istri tidak mendapat PTKP', 'Tidak ada PTKP karena pisah harta'], a: 1, kat: 'Pisah Harta / MT',
    ex: 'Saat pisah harta/MT masing-masing hanya mendapat PTKP pribadi Rp54 juta. Tanggungan anak hanya boleh dicatat di salah satu pihak (UU HPP Pasal 8 ayat 2).',
  },
];

// ====== MANFAAT PAJAK UNTUK MASA DEPAN (7 sektor) ======
const MANFAAT = [
  { icon: '🏫', nama: 'Pendidikan Berkualitas', tag: '🎓 20% APBN',
    desc: 'Dana BOS, beasiswa KIP, pembangunan sekolah & universitas negeri. Anggaran pendidikan minimal 20% APBN bersumber dari pajak.' },
  { icon: '🏥', nama: 'Layanan Kesehatan & JKN', tag: '🩺 BPJS Subsidi',
    desc: 'Subsidi BPJS Kesehatan keluarga tidak mampu, pembangunan puskesmas & RSUD, serta pengadaan vaksin nasional.' },
  { icon: '🛣️', nama: 'Infrastruktur & Konektivitas', tag: '🏗️ Infrastruktur',
    desc: 'Jalan tol, jembatan, pelabuhan, bandara, dan kereta cepat — mempercepat ekonomi dan membuka lapangan kerja.' },
  { icon: '🛡️', nama: 'Keamanan & Pertahanan', tag: '🛡️ Pertahanan',
    desc: 'Anggaran TNI/Polri menjaga keamanan wilayah, perbatasan, dan ketertiban masyarakat — fondasi investasi dan kemakmuran.' },
  { icon: '🤝', nama: 'Perlindungan Sosial & PKH', tag: '🤝 PKH & Bansos',
    desc: 'Program Keluarga Harapan, bansos, subsidi pangan, dan BLT — melindungi masyarakat rentan dan mengurangi kesenjangan.' },
  { icon: '🌱', nama: 'Lingkungan & Energi Hijau', tag: '♻️ Green Economy',
    desc: 'Subsidi energi terbarukan, reforestasi, pengelolaan sampah nasional, dan adaptasi perubahan iklim.' },
  { icon: '💼', nama: 'Pengembangan UMKM & Digitalisasi', tag: '🚀 UMKM & Digital',
    desc: 'Insentif pajak UMKM (0,5% — PP 23/2018), pembiayaan KUR, dan digitalisasi layanan publik termasuk Coretax DJP.' },
];

// ====== ALUR RESMI LAPOR SPT VIA CORETAX (5 langkah — layar Hasil) ======
const ALUR_CORETAX = [
  { t: 'Siapkan Dokumen', d: 'Bukti potong 1721-A1/A2, data penghasilan, NIK (NPWP), rekening bank, dan data zakat jika ada.' },
  { t: 'Login Coretax DJP', d: 'Buka coretaxdjp.pajak.go.id, login dengan NIK/NPWP + kode otorisasi.' },
  { t: 'Isi & Verifikasi Data SPT', d: 'Data e-Bupot sudah otomatis tersedia. Verifikasi penghasilan, pengurang, dan kredit pajak (PPh 21).' },
  { t: 'Bayar (jika Kurang Bayar)', d: 'Buat kode bayar via e-Billing di Coretax. Bayar di bank/ATM/m-banking sebelum 31 Maret.' },
  { t: 'Submit & Simpan BPE', d: 'Submit SPT lalu simpan Bukti Penerimaan Elektronik (BPE) sebagai bukti sah pelaporan.' },
];

// ====== SORTIR PAJAK (mini game bonus) ======
const SORT_BUCKETS = [
  { id: 'pph', label: 'PPh', sub: 'Pajak Penghasilan' },
  { id: 'ppn', label: 'PPN', sub: 'Pajak Pertambahan Nilai' },
  { id: 'daerah', label: 'Pajak Daerah', sub: 'Dipungut pemda' },
];
const SORT_ITEMS = [
  { t: 'Gaji bulanan karyawan', b: 'pph', ex: 'Gaji adalah penghasilan → objek PPh 21.' },
  { t: 'Honor proyek freelancer', b: 'pph', ex: 'Honor jasa = penghasilan → PPh.' },
  { t: 'Belanja barang di minimarket', b: 'ppn', ex: 'Harga barang sudah termasuk PPN.' },
  { t: 'Beli laptop baru', b: 'ppn', ex: 'Penyerahan barang kena pajak → PPN.' },
  { t: 'Pajak kendaraan bermotor (STNK)', b: 'daerah', ex: 'PKB dipungut pemerintah provinsi.' },
  { t: 'Makan di restoran', b: 'daerah', ex: 'Pajak restoran (PBJT) masuk kas daerah, bukan PPN.' },
  { t: 'PBB rumah tinggal', b: 'daerah', ex: 'PBB-P2 dikelola pemerintah kabupaten/kota.' },
  { t: 'Hadiah menang lomba', b: 'pph', ex: 'Hadiah adalah tambahan kemampuan ekonomis → PPh.' },
  { t: 'Langganan streaming film', b: 'ppn', ex: 'Layanan digital luar negeri pun dipungut PPN.' },
];

// ====== GEDUNG KOTA (dibangun dengan dana pembangunan dari aktivitas belajar) ======
const BUILDINGS = [
  { id: 'taman',   nama: 'Taman Kota',     cost: 70,  desc: 'Ruang hijau untuk warga bersantai.' },
  { id: 'sekolah', nama: 'Sekolah Dasar',  cost: 75,  desc: 'Pendidikan gratis berkualitas.' },
  { id: 'puskes',  nama: 'Puskesmas',      cost: 80,  desc: 'Layanan kesehatan terjangkau.' },
  { id: 'perpus',  nama: 'Perpustakaan',   cost: 85,  desc: 'Jendela ilmu warga kota.' },
  { id: 'pasar',   nama: 'Pasar Rakyat',   cost: 90,  desc: 'Ekonomi warga makin berputar.' },
  { id: 'rs',      nama: 'Rumah Sakit',    cost: 95,  desc: 'Fasilitas kesehatan rujukan.' },
  { id: 'kampus',  nama: 'Universitas',    cost: 100, desc: 'Mencetak generasi unggul.' },
  { id: 'stadion', nama: 'Stadion',        cost: 110, desc: 'Kebanggaan olahraga kota!' },
];

// ====== DEKORASI (dibeli dengan dana pembangunan) ======
const DECOR = [
  { id: 'pohon',     nama: 'Pohon Rindang', harga: 40,  desc: 'Penghijauan kota — sejuk dipandang.' },
  { id: 'taman2',    nama: 'Taman Mini',    harga: 60,  desc: 'Taman kecil tempat warga bersantai.' },
  { id: 'airmancur', nama: 'Air Mancur',    harga: 90,  desc: 'Ikon kota yang menawan!' },
];

// ====== TIPS MASKOT ======
const TIPS = [
  'Mulai 1 Januari 2024, NIK kamu resmi menjadi NPWP. Aktivasi di coretaxdjp.pajak.go.id!',
  'Lapor SPT itu GRATIS lho — yang kena denda justru kalau telat lapor (Rp100.000 untuk OP).',
  'SPT Tahunan Orang Pribadi paling lambat dilaporkan 31 Maret tahun berikutnya.',
  'Punya tanggungan keluarga? PTKP-mu lebih besar, pajakmu lebih kecil. Maksimal 3 tanggungan!',
  'Lapor pajak ≠ bayar pajak. Bisa saja SPT-mu nihil, tapi tetap wajib lapor!',
  'Tarif progresif itu adil: yang berpenghasilan kecil bayar persen kecil. Itu prinsip ability to pay.',
  'Zakat ke BAZNAS/LAZ resmi bisa mengurangi penghasilan neto-mu. Simpan bukti setornya!',
  'Pegawai: minta bukti potong 1721-A1 dari HRD tiap awal tahun — bekal lapor SPT.',
  'UMKM beromzet ≤ Rp4,8 M cukup bayar PPh Final 0,5% dari omzet. Ringan kan?',
  'Di Coretax, data bukti potongmu (e-Bupot) sudah terisi otomatis — tinggal verifikasi & submit!',
  'Setiap rupiah pajakmu kembali sebagai jalan, sekolah, dan rumah sakit.',
  'Setelah submit SPT di Coretax, simpan BPE (Bukti Penerimaan Elektronik) sebagai bukti sah.',
];

Object.assign(window, {
  TAX, hitungProgresif, rupiah, rnd, pick,
  POIN, FUND, LEVELS, getLevelIdx, BADGES,
  ROLES, MATERI, SOAL, MANFAAT, ALUR_CORETAX,
  SORT_BUCKETS, SORT_ITEMS, BUILDINGS, DECOR, TIPS,
});
