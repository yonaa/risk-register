/** Work instruction drawer steps: [page, EN, ID]. Complete mode: 14 steps (WORK_INSTRUCTIONS); Simple mode: 6 (SIMPLE_WORK_INSTRUCTIONS). */
export const WORK_INSTRUCTIONS: [string, string, string][] = [
  [
    'dashboard',
    'Data: a fictional food distributor, 2026, reporting period November. 20 risks in 10 units. My tasks on the Dashboard shows what is due.',
    'Data: distributor pangan fiktif, 2026, periode laporan November. 20 risiko di 10 unit. Tugas saya di Dashboard berisi yang perlu dikerjakan.',
  ],
  [
    'org',
    'Organisation: set up company → directorate → department → section.',
    'Organisasi: atur perusahaan → direktorat → departemen → seksi.',
  ],
  [
    'criteria',
    'Risk criteria: probability % ranges, the 7 impact dimensions, the 5×5 matrix and levels, and the categories with their appetite.',
    'Kriteria risiko: rentang % probabilitas, 7 dimensi dampak, matriks 5×5 dan level, serta kategori beserta selera risikonya.',
  ],
  [
    'btr',
    'Risk tolerance (BTR): operating revenue × BTR % (Rp 1.8 T × 4% = Rp 72 B) and the USD rate. Impact levels I1–I5 are fractions of BTR; the per-risk worksheet shows each risk\'s gross impact items against its BTR tier.',
    'Batas toleransi (BTR): pendapatan usaha × % BTR (Rp 1,8 T × 4% = Rp 72 M) dan kurs USD. Level dampak I1–I5 adalah pecahan BTR; lembar kerja per risiko menampilkan rincian dampak bruto tiap risiko terhadap tier BTR-nya.',
  ],
  [
    'register',
    'Click Register risk. An empty form opens as a page with 8 steps on the left; Automatic result shows score and level as you type.',
    'Klik Daftarkan risiko. Form kosong terbuka sebagai halaman dengan 8 langkah di kiri; Hasil otomatis menampilkan skor dan level saat Anda mengisi.',
  ],
  [
    'register',
    '1 · Risk identification: unit, measurable objective (with a number), risk event, qualitative impact, category. Lists grow with + Add cause (root causes), + Add indicator (KRI with RA, RT and breach direction) and + Add control (existing control, type, effectiveness). A hint appears if the event reads as the objective negated; you can dismiss it.',
    '1 · Identifikasi risiko: unit, sasaran terukur (memuat angka), kejadian risiko, dampak kualitatif, kategori. Daftar bertambah dengan + Tambah penyebab (akar penyebab), + Tambah indikator (KRI dengan RA, RT dan arah pelanggaran) dan + Tambah kontrol (kontrol existing, jenis, efektivitas). Muncul petunjuk bila kejadian terbaca sebagai negasi sasaran; boleh diabaikan.',
  ],
  [
    'register',
    '2 · Risk analysis · inherent: type probability %, P follows. I = highest dimension level; the financial dimension comes from the gross items (+ Add item, IDR or USD) against BTR. Initial status (P, I before this period) is optional and feeds Rating changes.',
    '2 · Analisis risiko · inheren: isi % probabilitas, P mengikuti. I = level dimensi tertinggi; dimensi finansial berasal dari rincian bruto (+ Tambah rincian, IDR atau USD) terhadap BTR. Status awal (P, I sebelum periode ini) opsional dan dipakai di Perubahan peringkat.',
  ],
  [
    'register',
    '3 · Risk owner (name, position, phone, e-mail) · 4 · Evaluation & treatment plan: appetite target, decision, strategy, + Add action (PIC, cost, start/end month, realised cost) · 5 · Residual: residual % and items; residual I never drops below its BTR tier · 6 · Review: assessor, dates, revision, comments.',
    '3 · Pemilik risiko (nama, jabatan, HP, e-mail) · 4 · Evaluasi & rencana penanganan: target selera, keputusan, strategi, + Tambah aksi (PIC, biaya, bulan mulai/selesai, realisasi biaya) · 5 · Residual: % dan rincian residual; I residual tidak pernah di bawah tier BTR-nya · 6 · Kajian: pengkaji, tanggal, revisi, komentar.',
  ],
  [
    'register',
    'Save as draft keeps it. Submit for approval requires objective (with a number), risk event, root cause and owner, a valid owner e-mail if filled, and at least one action when the risk is above appetite. Cancel on a new risk asks, then deletes the draft. Edit from the risk page or My tasks opens the same form.',
    'Simpan sebagai draf menyimpannya. Ajukan persetujuan mewajibkan sasaran (memuat angka), kejadian risiko, akar penyebab dan pemilik, e-mail pemilik yang valid bila diisi, serta minimal satu aksi bila risiko di atas selera. Batal pada risiko baru bertanya dulu, lalu menghapus draf. Ubah dari halaman risiko atau Tugas saya membuka form yang sama.',
  ],
  [
    'approval',
    'Approvals: switch Acting as to Maya Suryandari · Risk Manager (central) to review, approve or return.',
    'Persetujuan: ganti Bertindak sebagai ke Maya Suryandari · Manajer Risiko (pusat) untuk meninjau, menyetujui atau mengembalikan.',
  ],
  [
    'treatment',
    'Treatment: click a month to mark plan, click again for realised; red outline = planned but not realised. KRI & monitoring: enter monthly values; status follows RA/RT and a breach needs an escalation action.',
    'Penanganan: klik bulan untuk menandai rencana, klik lagi untuk realisasi; garis merah = direncanakan tapi belum terealisasi. KRI & pemantauan: isi nilai bulanan; status mengikuti RA/RT dan pelanggaran butuh aksi eskalasi.',
  ],
  [
    'profile',
    'Heat maps (Dashboard, Risk profile, Residual risk, Consolidation) show the number of risks per cell; the darker the cell, the more risks compared with the fullest cell (key above each map, exact share on hover). Click a number to list its risks below the map; click again or Clear filter to reset. A risk page shows Inherent → Residual markers with an arrow; dashed cells = within appetite.',
    'Peta panas (Dashboard, Profil risiko, Risiko residual, Konsolidasi) menampilkan jumlah risiko per kotak; makin pekat kotaknya, makin banyak risikonya dibanding kotak terpadat (keterangan di atas tiap peta, persentase pada hover). Klik angka untuk menampilkan daftar risikonya di bawah peta; klik lagi atau Hapus filter untuk mengembalikan. Halaman risiko menampilkan penanda Inheren → Residual dengan panah; sel bergaris putus = dalam selera.',
  ],
  [
    'appetite',
    'Risk appetite: inherent, residual and target per risk.',
    'Selera risiko: inheren, residual dan target per risiko.',
  ],
  [
    'reports',
    'Reports: report sheets built from the data, e.g. Register update, Rating changes, Treatment changes, Monitoring report, Top risk events, Treatment plan attachment, Risk appetite report. Copy for Excel copies the table.',
    'Laporan: lembar laporan yang dibentuk dari data, mis. Lap. update risk register, Perubahan peringkat, Perubahan penanganan, Laporan pemantauan, Top risk events, Lamp. rencana penanganan, Risk appetite report. Salin untuk Excel menyalin tabelnya.',
  ],
]

export const SIMPLE_WORK_INSTRUCTIONS: [string, string, string][] = [
  [
    'dashboard',
    'Home shows what needs attention: risks above appetite, the heat map (darker = more risks; click a number to list them) and My tasks.',
    'Beranda menampilkan yang perlu perhatian: risiko di atas selera, peta panas (makin pekat = makin banyak risiko; klik angka untuk melihat daftarnya) dan Tugas saya.',
  ],
  [
    'register',
    'Register risk opens a page with 4 short steps: 1 What is the risk? 2 How likely & how big? 3 Who owns it & what is done? 4 Summary. Advanced detail in each step holds the full fields.',
    'Daftarkan risiko membuka halaman dengan 4 langkah singkat: 1 Apa risikonya? 2 Seberapa mungkin & seberapa besar? 3 Siapa pemiliknya & apa tindakannya? 4 Ringkasan. Detail lanjutan di tiap langkah berisi isian lengkap.',
  ],
  [
    'register',
    'The live result shows the level and fills the matrix cell as you choose; R marks the level after treatment.',
    'Hasil langsung menampilkan level dan mengisi kotak matriks saat Anda memilih; R menandai level setelah penanganan.',
  ],
  [
    'register',
    'Summary lists what is still missing. Save as draft anytime; Submit for approval when the summary says Ready.',
    'Ringkasan menunjukkan yang masih kurang. Simpan sebagai draf kapan saja; Ajukan persetujuan bila ringkasan menyatakan Siap.',
  ],
  [
    'tasks',
    'My tasks lists what is due for the person in Acting as (e.g. Maya Suryandari · Risk Manager approves).',
    'Tugas saya berisi pekerjaan untuk orang di Bertindak sebagai (mis. Maya Suryandari · Manajer Risiko menyetujui).',
  ],
  [
    'reports',
    'Reports holds the report sheets. Everything else (BTR, criteria, KRI, treatment calendar) is under Advanced, or switch to Complete at the top.',
    'Laporan berisi lembar laporan. Selebihnya (BTR, kriteria, KRI, kalender penanganan) ada di Lanjutan, atau pilih Lengkap di atas.',
  ],
]
