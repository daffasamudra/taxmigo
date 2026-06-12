// ====== KOTA MAKMUR — Data Game ======
// Aturan pajak mengikuti UU HPP (tarif progresif PPh OP), PTKP, biaya jabatan,
// NPPN (norma penghitungan), dan PPh Final UMKM PP 55/2022.

const TAX = {
  PTKP_TK0: 54000000,           // PTKP TK/0 per tahun
  BIAYA_JABATAN_RATE: 0.05,     // 5% dari bruto
  BIAYA_JABATAN_MAX_BLN: 500000,// maks Rp500.000/bulan
  NORMA: 0.5,                   // NPPN jasa kreatif ±50%
  UMKM_RATE: 0.005,             // PPh Final UMKM 0,5%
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

const BULAN = ['Januari','Februari','Maret','April','Mei','Juni'];

// ====== PERAN ======
const ROLES = [
  {
    id: 'pegawai', nama: 'Pegawai Kantoran', pph: 'PPh 21',
    sulit: 'Pemula', icon: 'briefcase', warna: '#33597f',
    desc: 'Gaji tetap tiap bulan. PPh 21-mu dipotong perusahaan — tapi kamu wajib paham hitungannya dan tetap lapor SPT Tahunan.',
    fakta: 'Karyawan berhak pengurang "biaya jabatan" 5% dari gaji bruto (maks Rp500 ribu/bulan).',
    income(month) {
      const gaji = 9000000;
      const lines = [{ label: 'Gaji pokok + tunjangan', amt: gaji }];
      if (month === 3) lines.push({ label: 'THR (Tunjangan Hari Raya)', amt: gaji });
      if (month === 6) lines.push({ label: 'Bonus kinerja semester', amt: rnd(2000000, 4000000) });
      return lines;
    },
  },
  {
    id: 'freelancer', nama: 'Freelancer Desain', pph: 'PPh 25 · Norma 50%',
    sulit: 'Menengah', icon: 'laptop', warna: '#b3622e',
    desc: 'Penghasilan naik-turun dari proyek klien. Kamu menghitung pajakmu sendiri memakai Norma (NPPN) dan menyetor angsuran PPh 25.',
    fakta: 'Freelancer boleh memakai Norma Penghitungan (NPPN): penghasilan neto dianggap ±50% dari bruto.',
    income() {
      const n = rnd(2, 4);
      const klien = ['Studio Branding', 'Toko Online "Berkah"', 'Kafe Senja', 'Startup EduTech', 'Penerbit Lokal', 'Agensi Iklan'];
      const lines = [];
      for (let i = 0; i < n; i++) lines.push({ label: 'Proyek — ' + pick(klien), amt: rnd(2500000, 6500000) });
      return lines;
    },
  },
  {
    id: 'umkm', nama: 'Pemilik Warung Kopi', pph: 'PPh Final 0,5%',
    sulit: 'Pemula+', icon: 'store', warna: '#3e7c52',
    desc: 'Omzet harian dari warung kopimu. UMKM dengan omzet ≤ Rp4,8 M/tahun cukup bayar PPh Final 0,5% dari omzet tiap bulan.',
    fakta: 'Sejak PP 55/2022, omzet Rp500 juta pertama WP orang pribadi UMKM bahkan bebas PPh!',
    income(month) {
      const omzet = rnd(26000000, 42000000) + month * 800000;
      return [
        { label: 'Omzet minuman & kopi', amt: Math.round(omzet * 0.7) },
        { label: 'Omzet makanan ringan', amt: Math.round(omzet * 0.3) },
      ];
    },
  },
  {
    id: 'influencer', nama: 'Konten Kreator', pph: 'PPh 25 · Norma 50%',
    sulit: 'Mahir', icon: 'phone', warna: '#a8504f',
    desc: 'Endorse dan AdSense yang bisa meledak sewaktu-waktu. Penghasilan paling fluktuatif — pajaknya juga paling menantang!',
    fakta: 'Penghasilan endorse, AdSense, dan affiliate semuanya objek PPh — wajib dihitung dan dilaporkan.',
    income(month) {
      const lines = [
        { label: 'Endorse brand', amt: rnd(5000000, 18000000) },
        { label: 'AdSense / monetisasi', amt: rnd(2000000, 8000000) },
      ];
      if (Math.random() < 0.3 || month === 4) lines.push({ label: 'Konten VIRAL! Bonus endorse', amt: rnd(10000000, 25000000) });
      return lines;
    },
  },
];

// ====== KEJADIAN BULANAN ======
const EVENTS = {
  umum: [
    { t: 'Sosialisasi Pajak Gratis', d: 'Kantor pajak mengadakan kelas online gratis. Kamu ikut dan jadi makin paham!', tone: 'good', score: 150, xp: 40 },
    { t: 'Lupa Password DJP Online', d: 'Untung bisa reset lewat email. Catat baik-baik ya — EFIN itu penting!', tone: 'info', score: 0, xp: 15 },
    { t: 'Teman Bertanya Soal Pajak', d: 'Kamu menjelaskan cara lapor SPT ke temanmu. Berbagi ilmu = poin kesadaran!', tone: 'good', score: 120, xp: 30 },
    { t: 'Servis Motor', d: 'Motor kesayangan harus turun mesin. Pengeluaran tak terduga…', tone: 'bad', wallet: -600000 },
    { t: 'Hadiah Kuis Radio', d: 'Kamu menang kuis! Ingat: hadiah juga objek pajak lho (dipotong penyelenggara).', tone: 'good', wallet: 800000, xp: 20 },
  ],
  pegawai: [
    { t: 'Lembur Proyek Besar', d: 'Uang lembur cair bulan ini. Lumayan!', tone: 'good', wallet: 900000 },
    { t: 'Iuran Kantor', d: 'Patungan kado pernikahan rekan kerja satu divisi.', tone: 'bad', wallet: -250000 },
    { t: 'Bukti Potong 1721-A1', d: 'HRD membagikan bukti potong pajakmu. Simpan — ini bekal lapor SPT Tahunan!', tone: 'info', score: 100, xp: 25 },
  ],
  freelancer: [
    { t: 'Klien Telat Bayar', d: 'Invoice bulan lalu baru dibayar separuh. Arus kas seret…', tone: 'bad', wallet: -500000 },
    { t: 'Repeat Order!', d: 'Klien lama puas dan kasih bonus tip.', tone: 'good', wallet: 1200000 },
    { t: 'Beli Lisensi Software', d: 'Software desain langganan tahunan harus diperpanjang.', tone: 'bad', wallet: -800000 },
  ],
  umkm: [
    { t: 'Harga Kopi Naik', d: 'Biaya bahan baku naik. Margin menipis bulan ini.', tone: 'bad', wallet: -700000 },
    { t: 'Diliput Food Vlogger', d: 'Warungmu ramai diserbu pembeli baru!', tone: 'good', wallet: 1500000 },
    { t: 'Pelatihan UMKM Naik Kelas', d: 'Dinas koperasi mengajakmu pelatihan pembukuan digital. Gratis!', tone: 'good', score: 130, xp: 35 },
  ],
  influencer: [
    { t: 'Kena Algoritma', d: 'Jangkauan kontenmu anjlok bulan ini. AdSense menurun.', tone: 'bad', wallet: -900000 },
    { t: 'Kolaborasi Kreator Besar', d: 'Kolab sukses! Follower dan tawaran endorse bertambah.', tone: 'good', wallet: 2000000 },
    { t: 'Beli Lighting Baru', d: 'Upgrade peralatan studio demi kualitas konten.', tone: 'bad', wallet: -1100000 },
  ],
};

// ====== KUIS KILAT ======
const QUIZ = [
  { q: 'Berapa tarif PPh lapisan pertama (PKP s.d. Rp60 juta)?', o: ['5%', '11%', '15%', '25%'], a: 0, ex: 'Sesuai UU HPP, lapisan pertama Rp0–60 juta dikenai tarif 5%.' },
  { q: 'Berapa PTKP setahun untuk wajib pajak lajang (TK/0)?', o: ['Rp36 juta', 'Rp54 juta', 'Rp60 juta', 'Rp4,5 juta'], a: 1, ex: 'PTKP TK/0 = Rp54 juta per tahun (Rp4,5 juta per bulan).' },
  { q: 'Kapan batas akhir lapor SPT Tahunan orang pribadi?', o: ['31 Desember', '1 Januari', '31 Maret', '30 April'], a: 2, ex: 'SPT Tahunan OP paling lambat 31 Maret tahun berikutnya.' },
  { q: 'Tarif PPh Final untuk UMKM (PP 55/2022) adalah…', o: ['0,5% dari omzet', '1% dari laba', '5% dari omzet', '10% dari laba'], a: 0, ex: 'UMKM beromzet ≤ Rp4,8 M/tahun cukup bayar 0,5% dari omzet bulanan.' },
  { q: 'Denda telat lapor SPT Tahunan orang pribadi adalah…', o: ['Rp10.000', 'Rp100.000', 'Rp1.000.000', 'Tidak ada denda'], a: 1, ex: 'Sanksi administrasi telat lapor SPT OP = Rp100.000.' },
  { q: 'Apa kepanjangan NPWP?', o: ['Nomor Pokok Wajib Pajak', 'Nomor Pajak Warga Pribadi', 'Nota Pembayaran Wajib Pajak', 'Nomor Pendaftaran WP'], a: 0, ex: 'NPWP = Nomor Pokok Wajib Pajak, identitas resmi wajib pajak.' },
  { q: 'Lapor SPT secara online dilakukan lewat…', o: ['e-Commerce', 'DJP Online (e-Filing)', 'Mobile banking', 'Kantor pos'], a: 1, ex: 'e-Filing di djponline.pajak.go.id adalah kanal resmi lapor SPT.' },
  { q: 'Biaya jabatan pegawai = 5% dari bruto, maksimal…', o: ['Rp100 ribu/bulan', 'Rp500 ribu/bulan', 'Rp1 juta/bulan', 'Tanpa batas'], a: 1, ex: 'Biaya jabatan maks Rp500 ribu/bulan (Rp6 juta/tahun).' },
  { q: 'Gaji yang dikenai PPh 21 dihitung dari…', o: ['Penghasilan bruto langsung', 'Penghasilan Kena Pajak (setelah PTKP)', 'Saldo rekening', 'Total belanja'], a: 1, ex: 'Tarif progresif dikenakan atas PKP = neto setahun − PTKP.' },
  { q: 'Norma (NPPN) untuk pekerja lepas jasa kreatif menganggap penghasilan neto sebesar…', o: ['±50% dari bruto', '100% dari bruto', '10% dari bruto', '75% dari bruto'], a: 0, ex: 'Dengan NPPN, freelancer menghitung neto ±50% dari penghasilan bruto.' },
  { q: 'Jika PKP setahun Rp80 juta, lapisan tarif yang dipakai…', o: ['5% saja', '15% saja', '5% lalu 15%', '25%'], a: 2, ex: 'Rp60 juta pertama kena 5%, sisanya Rp20 juta kena 15%. Progresif!' },
  { q: 'Uang pajak penghasilan yang terkumpul digunakan untuk…', o: ['Gaji direktur pajak saja', 'Sekolah, RS, jalan & layanan publik', 'Disimpan di bank', 'Dibagikan kembali tunai'], a: 1, ex: 'Pajak membiayai pendidikan, kesehatan, infrastruktur, dan subsidi.' },
];

// ====== SORTIR PAJAK ======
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

// ====== GEDUNG KOTA ======
const BUILDINGS = [
  { id: 'taman',   nama: 'Taman Kota',     cost: 130, desc: 'Ruang hijau untuk warga bersantai.' },
  { id: 'sekolah', nama: 'Sekolah Dasar',  cost: 130, desc: 'Pendidikan gratis berkualitas.' },
  { id: 'puskes',  nama: 'Puskesmas',      cost: 140, desc: 'Layanan kesehatan terjangkau.' },
  { id: 'perpus',  nama: 'Perpustakaan',   cost: 140, desc: 'Jendela ilmu warga kota.' },
  { id: 'pasar',   nama: 'Pasar Rakyat',   cost: 150, desc: 'Ekonomi warga makin berputar.' },
  { id: 'rs',      nama: 'Rumah Sakit',    cost: 150, desc: 'Fasilitas kesehatan rujukan.' },
  { id: 'kampus',  nama: 'Universitas',    cost: 160, desc: 'Mencetak generasi unggul.' },
  { id: 'stadion', nama: 'Stadion',        cost: 160, desc: 'Kebanggaan olahraga kota!' },
];

// Padanan "pajakmu jadi apa" — untuk narasi
const EQUIV = [
  { per: 15000,  label: 'porsi makan bergizi gratis anak sekolah' },
  { per: 120000, label: 'buku pelajaran untuk siswa' },
  { per: 350000, label: 'meter aspal jalan desa' },
  { per: 900000, label: 'paket imunisasi lengkap balita' },
];

// ====== TIPS MASKOT ======
const TIPS = [
  'NPWP itu seperti KTP-nya wajib pajak. Daftar sekali, berlaku seumur hidup!',
  'Lapor SPT itu GRATIS lho — yang kena denda justru kalau telat lapor.',
  'Simpan EFIN-mu baik-baik. Itu kunci masuk ke DJP Online.',
  'Punya tanggungan keluarga? PTKP-mu lebih besar, pajakmu lebih kecil.',
  'Lapor pajak ≠ bayar pajak. Bisa saja SPT-mu nihil, tapi tetap wajib lapor!',
  'Tarif progresif itu adil: yang berpenghasilan kecil bayar persen kecil.',
  'Pembukuan rapi tiap bulan bikin lapor SPT Tahunan jadi 10 menit saja.',
  'Pegawai: minta bukti potong 1721-A1 dari HRD tiap awal tahun.',
  'Omzet Rp500 juta pertama UMKM orang pribadi bebas PPh. Keren kan?',
  'Setiap rupiah pajakmu kembali sebagai jalan, sekolah, dan rumah sakit.',
  'e-Filing bisa dari HP! Tidak perlu antre di kantor pajak lagi.',
];

// ====== DEKORASI (dibeli dengan uang dompet) ======
const DECOR = [
  { id: 'pohon',     nama: 'Pohon Rindang', harga: 350000,  desc: 'Penghijauan kota — sejuk dipandang.' },
  { id: 'taman2',    nama: 'Taman Mini',    harga: 900000,  desc: 'Taman kecil tempat warga bersantai.' },
  { id: 'airmancur', nama: 'Air Mancur',    harga: 1800000, desc: 'Ikon kota yang menawan!' },
];

// ====== PERINGKAT ======
const RANKS = [
  { min: 0,    nama: 'Warga Baru',           desc: 'Perjalanan sadar pajakmu baru dimulai.' },
  { min: 1600, nama: 'Wajib Pajak Pemula',   desc: 'Kamu mulai paham hak & kewajibanmu.' },
  { min: 3000, nama: 'Wajib Pajak Tertib',   desc: 'Lapor tepat waktu, hitung dengan benar!' },
  { min: 4400, nama: 'Pahlawan Pajak',       desc: 'Kontribusimu nyata membangun kota.' },
  { min: 5600, nama: 'Duta Pajak Digital',   desc: 'Teladan kepatuhan! Ajak warga lain sadar pajak.' },
];
function getRank(score) {
  let r = RANKS[0];
  for (const x of RANKS) if (score >= x.min) r = x;
  return r;
}

// ====== KOMUNITAS (BOT) ======
const BOT_TEAMS = [
  { nama: 'Kel. Maju Jaya',    base: 1350 },
  { nama: 'Desa Sumber Rejeki',base: 1180 },
  { nama: 'Kec. Harapan Baru', base: 990 },
  { nama: 'RW 05 Mekarsari',   base: 870 },
  { nama: 'Kampung Digital',   base: 1260 },
];

Object.assign(window, {
  TAX, hitungProgresif, rupiah, rnd, pick, BULAN,
  ROLES, EVENTS, QUIZ, SORT_BUCKETS, SORT_ITEMS,
  BUILDINGS, EQUIV, RANKS, getRank, BOT_TEAMS, TIPS, DECOR,
});
