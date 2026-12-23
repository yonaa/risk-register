// Starting data: a fictional food distributor, built from data/demo-register.ts.
import { DEMO_RISKS, EXCHANGE_RATE, OBJECTIVES, OWNERS, REVENUE, TOLERANCE_PERCENT } from './data/demo-register'
import { bilingual } from './bilingual'
import { normalizeRisk } from './risk-lists'

/** Dataset id of this starting data. */
export const DATASET_ID = 'kalandra-1'

/** Reporting period of the demo: November (0-based month index). */
const REPORTING_MONTH = 10

const copy = (value: any) => JSON.parse(JSON.stringify(value))

const category = (id: string, name: string, app: number) => ({ id, n: bilingual(name), sub: '', app })

/** Category sets: running business (core) or a project. */
export const CATEGORY_SETS: Record<string, any[]> = {
  core: [
    category('str', 'Market & growth|Pasar & pertumbuhan', 10),
    category('fin', 'Cash & prices|Kas & harga', 8),
    category('ops', 'Supply & delivery|Pasokan & pengiriman', 9),
    category('haz', 'Food safety & people|Keamanan pangan & pekerja', 5),
  ],
  project: [
    category('sco', 'Scope & schedule|Lingkup & jadwal', 10),
    category('bud', 'Budget|Anggaran', 8),
    category('ops', 'Partners & suppliers|Mitra & pemasok', 9),
    category('haz', 'Site safety|Keselamatan lokasi', 5),
  ],
}

const unit = (id: string, p: string | null, t: string, name: string, extra: Record<string, string> = {}) => ({ id, p, t, n: bilingual(name), ...extra })

const criterion = (id: string, name: string, levels: string[] | null) => ({ id, n: bilingual(name), c: levels && levels.map(bilingual) })

/** One register entry per distinct control name: C1, C2, ... */
const controlNames = [...new Set(DEMO_RISKS.flatMap((risk) => risk.ctrls.map(([name]) => name)))]
const controlId = (name: string) => 'C' + (controlNames.indexOf(name) + 1)

const seedControls = () => controlNames.map((name) => {
  const [, type, effectiveness] = DEMO_RISKS.flatMap((risk) => risk.ctrls).find(([controlName]) => controlName === name)!

  return { id: controlId(name), n: bilingual(name), t: type, e: effectiveness }
})

export const createSeedState = () => ({
  v: 1, ds: DATASET_ID, lang: 'en', mode: 'dark', std: 'iso', gloss: 'treatment', period: REPORTING_MONTH, actas: 'u1', hint: {},
  revenue: REVENUE, btrPct: TOLERANCE_PERCENT, fx: EXCHANGE_RATE,
  org: [
    unit('kfd', null, 'company', 'Kalandra Food Distribution', { sec: 'food' }),
    unit('OPS', 'kfd', 'directorate', 'Operations|Operasi'),
    unit('WH', 'OPS', 'department', 'Warehousing|Pergudangan', { fn: 'ops' }),
    unit('CD', 'OPS', 'department', 'Cold-chain Delivery|Pengiriman Rantai Dingin', { fn: 'ops' }),
    unit('QF', 'OPS', 'department', 'Food Safety|Keamanan Pangan', { fn: 'hse' }),
    unit('COM', 'kfd', 'directorate', 'Commercial|Komersial'),
    unit('SA', 'COM', 'department', 'Sales|Penjualan', { fn: 'com' }),
    unit('PL', 'COM', 'department', 'Planning|Perencanaan', { fn: 'plan' }),
    unit('COR', 'kfd', 'directorate', 'Corporate Services|Layanan Korporat'),
    unit('FN', 'COR', 'department', 'Finance|Keuangan', { fn: 'fin' }),
    unit('IT', 'COR', 'department', 'IT|TI', { fn: 'it' }),
    unit('HR', 'COR', 'department', 'People|SDM', { fn: 'hr' }),
    unit('PR', 'COR', 'department', 'Procurement|Pengadaan', { fn: 'prc' }),
    unit('LG', 'COR', 'department', 'Legal|Hukum', { fn: 'lgl' }),
  ] as any[],
  objs: Object.entries(OBJECTIVES).map(([id, [unitId, , name]]) => ({ id, u: unitId, n: bilingual(name) })) as any[],
  cats: copy(CATEGORY_SETS.core), catSet: 'core',
  pc: [
    ['Rare|Jarang sekali', 'Has not happened to us before|Belum pernah terjadi pada kita'],
    ['Unlikely|Kecil', 'Happened once in the last 5 years|Pernah sekali dalam 5 tahun terakhir'],
    ['Possible|Mungkin', 'Happens about every second year|Terjadi sekitar dua tahun sekali'],
    ['Likely|Besar', 'Expected this year|Diperkirakan terjadi tahun ini'],
    ['Almost certain|Hampir pasti', 'Happens several times a year|Terjadi beberapa kali setahun'],
  ].map(([name, description]) => ({ n: bilingual(name), d: bilingual(description) })),
  dims: [
    criterion('fin', 'Money lost|Kerugian uang', null),
    criterion('svc', 'Service to stores|Layanan ke toko', ['A few late orders|Beberapa pesanan terlambat', 'One route late for a day|Satu rute terlambat sehari', 'One city short for several days|Satu kota kekurangan beberapa hari', 'One site closed for days|Satu lokasi tutup beberapa hari', 'All sites stop delivering|Semua lokasi berhenti mengirim']),
    criterion('str', 'Company goals|Tujuan perusahaan', ['No visible effect|Tidak terasa', 'One target slips a month|Satu target mundur sebulan', 'One target missed this year|Satu target tahun ini meleset', 'Several targets missed|Beberapa target meleset', 'The yearly plan must be rewritten|Rencana tahunan harus disusun ulang']),
    criterion('rep', 'Trust of customers|Kepercayaan pelanggan', ['A single complaint|Satu keluhan', 'Complaints from several stores|Keluhan beberapa toko', 'Talked about in one city|Ramai dibicarakan di satu kota', 'Key customers ask for an explanation|Pelanggan utama meminta penjelasan', 'Key customers leave|Pelanggan utama pergi']),
    criterion('ppl', 'Staff|Pekerja', ['One person unhappy|Satu orang tidak puas', 'One team unhappy|Satu tim tidak puas', 'More people leave than usual|Lebih banyak yang keluar dari biasanya', 'A site cannot fill its shifts|Satu lokasi kekurangan pekerja', 'Work stops at a site|Pekerjaan berhenti di satu lokasi']),
    criterion('hs', 'Health & safety|Kesehatan & keselamatan', ['No injury|Tidak ada cedera', 'First aid only|Cukup pertolongan pertama', 'Medical treatment needed|Perlu perawatan medis', 'Hospital stay or several people ill|Rawat inap atau beberapa orang sakit', 'Loss of life or many people ill|Korban jiwa atau banyak orang sakit']),
    criterion('env', 'Environment|Lingkungan', ['Cleaned up the same day|Bersih di hari yang sama', 'Cleaned up within a week|Bersih dalam seminggu', 'Outside help needed|Perlu bantuan luar', 'Neighbours are affected|Warga sekitar terdampak', 'Lasting damage|Kerusakan menetap']),
  ],
  ctrls: seedControls() as any[],
  users: [
    { id: 'u1', n: 'Maya Suryandari', r: 'rm', s: 'kfd' },
    { id: 'u2', n: 'Dion Saputra', r: 'champ', s: 'OPS' },
    { id: 'u3', n: 'Ratih Pambudi', r: 'champ', s: 'COM' },
    { id: 'u4', n: 'Farel Nugraha', r: 'champ', s: 'COR' },
    { id: 'u5', n: 'Intan Kusumo', r: 'owner', s: 'CD' },
    { id: 'u6', n: 'Yoga Pranata', r: 'owner', s: 'IT' },
    { id: 'u7', n: 'Lukman Hidayat', r: 'admin', s: 'kfd' },
    { id: 'u8', n: 'Board of Directors', r: 'view', s: 'kfd' },
  ],
  risks: [] as any[], audit: [] as any[],
})

export const createRisk=(code,u,o,tp,cat,ev,ca,qi,kri,ctrl,P,dm,pp,rp,rP,rI,rpp,rrp,prev,st,acts,kv)=>normalizeRisk({code,u,o,tp,cat,ev,ca,qi,kri,ctrl,P,dm,pp,rp,rP,rI,rpp,rrp,prev,st,state:'Active',strat:'MITIGATE',acts,kv,dec:null,note:''});
export const createAction=(n,ow,c,s,e,pl,re)=>({n,ow,c,s,e,pl,re});

function seedAction([name, cost, start, end, late = 0]: any[], owner: string) {
  const plan = Array.from({ length: 12 }, (_, month) => (month + 1 >= start && month + 1 <= end ? 1 : 0))
  const due = plan.map((planned, month) => (planned && month <= REPORTING_MONTH ? month : -1)).filter((month) => month >= 0)
  const doneMonths = due.slice(0, Math.max(0, due.length - late))
  const real = plan.map((_, month) => (doneMonths.includes(month) ? 1 : 0))
  const spent = Math.round(cost * doneMonths.length / (end - start + 1) * (late ? 1.08 : 0.96)) * 1e6

  return { ...createAction(bilingual(name), owner, cost * 1e6, start, end, plan, real), rc: spent }
}

/** Library position of every demo risk: objective index, then event index within it. */
export const libraryPosition = (risk: (typeof DEMO_RISKS)[number]) => ({
  s: 'food',
  o: Object.keys(OBJECTIVES).indexOf(risk.o),
  e: DEMO_RISKS.filter((other) => other.o === risk.o).indexOf(risk),
})

export function seedRisks() {
  const countByUnit: Record<string, number> = {}

  return DEMO_RISKS.map((risk, riskIndex) => {
    countByUnit[risk.u] = (countByUnit[risk.u] || 0) + 1

    const [owner, position] = OWNERS[risk.u]
    const reviewed = risk.st === 'Approved' || risk.st === 'Reviewed'

    return normalizeRisk({
      code: risk.u + '-' + String(countByUnit[risk.u]).padStart(2, '0'),
      u: risk.u, o: risk.o, tp: risk.tp || 'Threat', cat: risk.cat,
      ev: bilingual(risk.ev), ca: risk.ca.map(bilingual), qi: bilingual(risk.qi),
      kris: risk.kris.map(([name, kriUnit, appetite, tolerance, direction]) => ({ n: bilingual(name), u: bilingual(kriUnit), a: appetite, t: tolerance, d: direction })),
      ctrls: risk.ctrls.map(([name]) => controlId(name)),
      dm: { ...risk.dm },
      pp: risk.inh[0], rpp: risk.res[0], rI: risk.rI,
      fi: [{ d: bilingual('Estimated loss|Perkiraan kerugian'), a: risk.inh[1] * 1e9, cu: 'IDR' }],
      rfi: [{ d: bilingual('Estimated loss after action|Perkiraan kerugian setelah tindakan'), a: risk.res[1] * 1e9, cu: 'IDR' }],
      ...(risk.p0 && { p0: [...risk.p0], prev: risk.p0[0] * risk.p0[1] }),
      st: risk.st, state: 'Active', strat: risk.tp ? 'EXPLOIT' : 'MITIGATE',
      acts: risk.acts.map((action) => seedAction(action, owner)),
      kv: [...risk.kv], dec: null, note: '',
      owner, pos: bilingual(position), hp: '0812-0000-' + String(1101 + riskIndex * 7),
      em: owner.toLowerCase().replace(' ', '.') + '@kalandra.example',
      done: '',
      rd: '2026-01-' + String(12 + riskIndex % 9), rev: '1',
      rv: reviewed ? '2026-11-' + String(10 + riskIndex % 12) : '', nrv: reviewed ? '2026-12-' + String(10 + riskIndex % 12) : '',
      lib: libraryPosition(risk),
    })
  })
}
