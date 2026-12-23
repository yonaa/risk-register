// Headless smoke check (system Chrome via playwright-core).
// Usage: npm run build:single && npm run check
// Opens dist-single/index.html, visits every page as Risk Manager, Champion and Viewer, fails on any page error,
// then runs the full popup (new risk starts empty), the 17 Dec features (lists, BTR, deep link,
// consolidation by unit) and the previous register-popup flow. The harness forces Complete mode (localStorage 'risk-register-ux')
// unless the URL has ?ux; the Simple mode checks run on a ?ux page at the end.
import { chromium } from 'playwright-core'
import { resolve } from 'node:path'

const CHROME = process.env.CHROME ?? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
const URL = 'file://' + resolve('dist-single/index.html')
const PAGES = ['dashboard', 'register', 'input', 'treatment', 'kri', 'toprisk', 'approval', 'holding', 'profile', 'residual', 'appetite', 'reports', 'org', 'criteria', 'btr', 'controls', 'library', 'users', 'audit', 'io', 'tasks', 'detail/WH-01', 'detail/SA-01']
let fail = 0
const ok = (c, m) => { console.log(c ? 'ok  ' : 'FAIL', m); if (!c) fail++ }

const b = await chromium.launch({ executablePath: CHROME })
const pg = await b.newPage({ viewport: { width: 1440, height: 900 } })
const errs = []
pg.on('pageerror', (e) => errs.push(e.message))
pg.on('console', (m) => { if (m.type() === 'error' && !/fonts\.g|ERR_|Failed to load resource/.test(m.text())) errs.push(m.text()) })
await pg.addInitScript(() => { if (!location.search.includes('ux')) localStorage.setItem('risk-register-ux', 'complete') })
await pg.goto(URL + '#/dashboard'); await pg.waitForSelector('main h1')
const mainText = () => pg.locator('main').innerText()

// --- demo register
ok((await pg.locator('aside .ent').innerText()).includes('Kalandra Food Distribution'), 'sidebar entity is Kalandra Food Distribution · FY 2026')
ok((await pg.evaluate(() => JSON.parse(localStorage.getItem('risk-register-v1')).risks.length)) === 20, 'seed: 20 risks')
const actAs = async (r) => { const v = await pg.$$eval('#actas option', (o, r) => (o.find((x) => x.textContent.includes(r)) || o[0]).value, r); await pg.selectOption('#actas', v) }

for (const who of ['Risk Manager', 'Risk Champion', 'Viewer']) {
  await actAs(who)
  for (const p of PAGES) {
    const n = errs.length
    await pg.goto(URL + '#/' + p); await pg.waitForTimeout(120)
    const h1 = await pg.$('main h1, main .mut')
    const shown = await pg.evaluate(() => document.body.innerText + [...document.querySelectorAll('input,textarea')].map((e) => e.value).join(' '))
    ok(!/\[object|"en":|undefined|NaN/.test(shown), `${who} · ${p}: no raw data in the text`)
    ok(h1 && errs.length === n, `${who} · ${p}${errs.length > n ? ' — ' + errs.slice(n).join(' | ') : ''}`)
  }
}
await actAs('Viewer'); await pg.goto(URL + '#/register'); await pg.waitForTimeout(100)
ok(!(await pg.$('button:has-text("Register risk")')), 'viewer: no Register risk button')
await pg.goto(URL + '#/input'); await pg.waitForTimeout(100)
ok(pg.url().endsWith('#/register'), 'viewer: Assess redirects to register')

// --- detail page: numbered lists, Inherent → Residual markers + arrow, appetite outline, BTR items, review card
await actAs('Risk Manager'); await pg.goto(URL + '#/detail/WH-01'); await pg.waitForTimeout(200)
ok(await pg.locator('main .mkI').count() === 1 && await pg.locator('main .mkR').count() === 1, 'detail: Inherent and Residual markers')
ok(await pg.locator('main svg.ar line').count() === 1, 'detail: dashed treatment arrow')
ok(await pg.locator('main .c.tg').count() > 0, 'detail: cells within appetite outlined')
ok(await pg.locator('main ol.nl').count() >= 2, 'detail: numbered lists (causes / controls / items)')
const detailText = await mainText()
ok(detailText.includes('× BTR') && detailText.includes('Follow-up & review'), 'detail: BTR impact rows and follow-up card')
ok(await pg.locator('main abbr.ab').count() >= 2, 'detail: RA / RT abbreviation tooltips')

// --- heat map deep link + click filter
await pg.goto(URL + '#/dashboard?hm=i35'); await pg.waitForTimeout(200)
ok(await pg.locator('main .hml').count() === 1 || (await pg.locator('main button.c[aria-pressed=true]').count()) === 1, 'heat map deep link ?hm=i35 selects a cell')
await pg.goto(URL + '#/dashboard'); await pg.waitForTimeout(100)
const fullCell = pg.locator('main button.c').filter({ hasText: /\d/ }).first()
await fullCell.click(); await pg.waitForTimeout(100)
ok(/hm=[ir]\d\d/.test(pg.url()) && await pg.locator('main .hml').count() === 1, 'heat map click lists risks and writes ?hm to the URL')

// --- BTR page: exchange rate, ratio, per-risk worksheet
await pg.goto(URL + '#/btr'); await pg.waitForTimeout(100)
ok(await pg.locator('main input[type=number]').count() === 3, 'BTR: revenue, BTR % and USD rate inputs')
ok(await pg.locator('main details.card').count() === 20, 'BTR: per-risk worksheet for every risk')

// --- reports: 10 Excel sheets, rating changes from the initial status
await pg.goto(URL + '#/reports'); await pg.waitForTimeout(100)
ok(await pg.locator('main .tabs button').count() === 10, 'reports: 10 sheets')
await pg.locator('main .tabs button', { hasText: 'Rating changes' }).click(); await pg.waitForTimeout(100)
ok((await mainText()).includes('Initial status'), 'reports: rating changes vs initial status')

// --- consolidation by unit, category set switch
await pg.goto(URL + '#/holding'); await pg.waitForTimeout(100)
ok(/Consolidation/.test(await mainText()) && (await pg.locator('main select option').count()) >= 5, 'consolidation dashboard by unit')
await pg.goto(URL + '#/criteria'); await pg.waitForTimeout(100)
await pg.locator('main .tabs button').nth(3).click(); await pg.waitForTimeout(100)
await pg.selectOption('main select:has(option[value=project])', 'project'); await pg.waitForTimeout(100)
const projectCategories = await pg.locator('main tbody tr').count()
await pg.selectOption('main select:has(option[value=project])', 'core'); await pg.waitForTimeout(100)
ok(projectCategories > 0 && (await pg.locator('main tbody tr').count()) === 4, 'category set switch core / project')

// --- form page (default layout): a new risk starts empty, leaving keeps or removes the draft
await actAs('Risk Champion'); await pg.goto(URL + '#/register'); await pg.waitForTimeout(100)
const nRisk = () => pg.evaluate(() => JSON.parse(localStorage.getItem('risk-register-v1')).risks.length)
const f0 = await nRisk()
const reg = async () => { await pg.goto(URL + '#/register'); await pg.waitForTimeout(100); await pg.click('main button:has-text("Register risk")'); await pg.waitForTimeout(250) }
const nextStep = async () => { await pg.locator('.foot .btn').last().click(); await pg.waitForTimeout(80) }
const m = pg.locator('main'), fill = async (l, v) => { await m.getByLabel(l).first().fill(v); await m.getByLabel(l).first().press('Tab') }
await reg()
ok(pg.url().endsWith('#/input') && await pg.locator('.steps button').count() === 8 && !(await pg.locator('[role=dialog]').count()), 'form page: 8 steps, no popup')
ok(await m.locator('[data-fmh]').count() === 1 && !(await m.locator('.res .big').count()), 'form page: empty matrix with a hint, no score yet')
await pg.goto(URL + '#/register'); await pg.waitForTimeout(200)
ok(await nRisk() === f0, 'form page: leaving an untouched new risk removes it')
await reg(); await fill('Objective — rename', 'Orders shipped 95% in 2026')
await fill('Owner e-mail', 'bad'); await m.getByLabel('Owner phone').fill('0812-0000-2222'); await m.getByLabel('Owner phone').press('Tab')
await nextStep(); await fill('Risk event', 'Label printer stops'); await fill('Root cause 1', 'Old print heads')
await m.locator('button:has-text("Save as draft")').click(); await pg.waitForTimeout(150)
ok(await m.locator('.alert.e').first().isVisible() && await nRisk() === f0 + 1, 'form page: bad e-mail and missing owner block save')
await pg.locator('.steps button').nth(4).click(); await pg.waitForTimeout(100)
ok((await mainText()).includes('Label printer stops') && await m.locator('.wzs').count() === 1, 'form page: step 5 sums up steps 1-4')
await pg.goto(URL + '#/register'); await pg.waitForTimeout(200)
ok(await nRisk() === f0 + 1, 'form page: leaving keeps a draft with content')
await reg(); await m.locator('.foot button:has-text("Cancel")').click(); await pg.waitForTimeout(80)
await m.locator('button:has-text("Discard")').click(); await pg.waitForTimeout(250)
ok(await nRisk() === f0 + 1 && pg.url().endsWith('#/register'), 'form page: cancel asks, then removes the new risk')
await reg(); await fill('Objective — rename', 'Ship 96% on time in 2026'); await m.getByLabel('Risk owner', { exact: true }).fill('VP Warehousing'); await m.getByLabel('Risk owner', { exact: true }).press('Tab')
await nextStep(); await fill('Risk event', 'Dock doors jam'); await fill('Root cause 1', 'No service plan')
await m.locator('button:has-text("Save as draft")').click(); await pg.waitForTimeout(250)
ok(/#\/detail\//.test(pg.url()), 'form page: save opens the risk page')
await pg.click('main button:has-text("Edit risk")'); await pg.waitForTimeout(250)
ok(pg.url().endsWith('#/input') && (await mainText()).includes('Dock doors jam'), 'form page: Edit risk opens the same risk')
for (let i = 0; i < 8 && await pg.locator('.steps button.on').innerText().then((t) => !t.startsWith('8')); i++) await pg.locator('.steps button').nth(7).click()
await m.locator('.foot button:has-text("Submit")').click(); await pg.waitForTimeout(250)
if (pg.url().endsWith('#/input')) { // above appetite: one treatment action first
  await pg.locator('.steps button').nth(6).click(); await m.locator('button:has-text("+ Add action")').first().click(); await pg.waitForTimeout(50)
  await m.locator('td textarea').last().fill('Yearly service'); await m.locator('td textarea').last().press('Tab')
  await pg.locator('.steps button').nth(7).click(); await m.locator('.foot button:has-text("Submit")').click(); await pg.waitForTimeout(250)
}
ok(/#\/detail\//.test(pg.url()) && /Submitted/.test(await mainText()), 'form page: submit')
await pg.setViewportSize({ width: 390, height: 844 }); await pg.goto(URL + '#/input'); await pg.waitForTimeout(150)
for (let i = 0; i < 8; i++) { await pg.locator('.steps button').nth(i).click(); await pg.waitForTimeout(60); const over = await pg.evaluate(() => document.documentElement.scrollWidth - innerWidth); ok(over <= 0, `form page: step ${i + 1} fits a phone (${over})`) }
await pg.setViewportSize({ width: 1440, height: 900 })

// --- one-popup layout via the switch
await pg.goto(URL + '#/criteria'); await pg.waitForTimeout(100)
await pg.click('main details summary'); await pg.selectOption('select[data-form]', 'excel'); await pg.waitForTimeout(100)
await pg.goto(URL + '#/register'); await pg.waitForTimeout(100)
const x0 = await nRisk()
ok(!(await pg.$('aside a[href="#/input"]')), 'excel layout: wizard nav hidden')
await pg.click('main button:has-text("Register risk")'); await pg.waitForTimeout(150)
const xl = pg.locator('.modal.xl')
ok(await xl.isVisible(), 'excel popup opens')
ok((await xl.locator('.xs>h3').count()) === 6, 'excel popup: 6 sections')
ok((await xl.locator('.lv button').count()) >= 15, 'excel popup: P + residual level buttons')
ok(!(await xl.getByLabel('Risk event').inputValue()) && !(await xl.getByLabel('Root cause 1').inputValue()), 'new risk starts empty (no library prefill)')
ok(await xl.locator('[data-fmh]').count() === 1, 'form matrix empty with a hint until P and I are picked')
await xl.getByLabel('Objective — rename').fill('Orders shipped 95% in 2026'); await xl.getByLabel('Objective — rename').press('Tab')
await xl.getByLabel('Risk event').fill('Conveyor stops during the peak'); await xl.getByLabel('Risk event').press('Tab')
await xl.getByLabel('Root cause 1').fill('Worn belts'); await xl.getByLabel('Root cause 1').press('Tab')
await xl.locator('button:has-text("+ Add cause")').click()
await xl.getByLabel('Root cause 2').fill('Spare parts lead time'); await xl.getByLabel('Root cause 2').press('Tab')
await xl.locator('button:has-text("+ Add control")').click(); await pg.waitForTimeout(50)
await xl.getByLabel('Risk owner', { exact: true }).fill('VP Warehousing'); await xl.getByLabel('Risk owner', { exact: true }).press('Tab')
await xl.locator('.xlb').evaluate((e) => { e.scrollTop = 900 })
await xl.locator('input[type=tel]').fill('0812-0000-1111'); await xl.locator('input[type=tel]').press('Tab'); await pg.waitForTimeout(100)
ok((await xl.locator('.xlb').evaluate((e) => e.scrollTop)) > 500, 'excel popup keeps scroll after an edit')
await xl.locator('input[type=email]').fill('bad'); await xl.locator('input[type=email]').press('Tab')
await xl.locator('button:has-text("Save as draft")').click(); await pg.waitForTimeout(100)
ok(await xl.locator('.alert.e').isVisible(), 'invalid e-mail blocks save')
await xl.locator('input[type=email]').fill('owner@kalandra.example'); await xl.locator('input[type=email]').press('Tab')
await xl.locator('button:has-text("Save as draft")').click(); await pg.waitForTimeout(300)
ok(/#\/detail\//.test(pg.url()) && !(await xl.count()), 'save draft opens detail: ' + pg.url().split('#')[1])
await pg.click('main button:has-text("Edit risk")'); await pg.waitForTimeout(150)
ok((await xl.locator('input[type=tel]').inputValue()) === '0812-0000-1111', 'edit reopens popup with saved phone')
await xl.locator('button:has-text("Submit")').click(); await pg.waitForTimeout(300)
if (await xl.count()) { // above appetite: add one treatment action, then submit
  await xl.locator('button:has-text("+ Add action")').first().click(); await pg.waitForTimeout(50)
  await xl.locator('td textarea').last().fill('Replace belts'); await xl.locator('td textarea').last().press('Tab')
  await xl.locator('button:has-text("Submit")').click(); await pg.waitForTimeout(300)
}
const submittedText = await mainText()
ok(/Submitted|Diajukan/.test(submittedText), 'submit from popup')
ok(submittedText.includes('Worn belts') && submittedText.includes('Spare parts lead time'), 'detail lists both causes')
await pg.goto(URL + '#/register'); await pg.waitForTimeout(100)
await pg.click('main button:has-text("Register risk")'); await pg.waitForTimeout(150)
await pg.keyboard.press('Escape'); await pg.waitForTimeout(100)
ok(await xl.locator('button:has-text("Discard")').isVisible(), 'Esc on new risk asks first')
await xl.locator('button:has-text("Discard")').click(); await pg.waitForTimeout(100)
ok((await nRisk()) === x0 + 1, 'discard removes the new draft')

// --- Organisation consolidation tab (one company, units with risk counts)
await pg.goto(URL + '#/org'); await pg.waitForTimeout(100)
await pg.click('main button:has-text("Consolidation view")'); await pg.waitForTimeout(150)
const ot = await mainText()
ok(ot.includes('Kalandra Food Distribution') && ot.includes('Warehousing'), 'org consolidation tab lists the company and its units')
await pg.locator('main button:has-text("Consolidation dashboard")').first().click(); await pg.waitForTimeout(150)
ok(pg.url().endsWith('#/holding'), 'consolidation dashboard link')

// --- quick register popup, then the form page, via the same switch
await pg.goto(URL + '#/criteria'); await pg.waitForTimeout(100)
await pg.click('main details summary'); await pg.selectOption('select[data-form]', 'wizard'); await pg.waitForTimeout(100)
ok(await pg.$('aside a[href="#/input"]'), 'wizard layout: Risk input nav back')
await pg.goto(URL + '#/register'); await pg.waitForTimeout(100)
const n0 = await nRisk()
await pg.click('main button:has-text("Register risk")')
const dlg = pg.locator('[role=dialog]')
ok(await dlg.isVisible(), 'popup opens')
const inputs = await dlg.locator('input:not([type=checkbox]), textarea').evaluateAll((e) => e.map((x) => x.value))
ok(inputs.filter(Boolean).length >= 4, 'popup prefilled: ' + inputs.slice(0, 2).join(' / '))
await pg.keyboard.press('Escape'); await pg.waitForTimeout(100)
ok(!(await dlg.count()), 'Esc closes untouched prefill')
await pg.click('main button:has-text("Register risk")')
await dlg.locator('textarea').first().fill('Gagal mencapai target pendapatan')
await pg.keyboard.press('Escape'); await pg.waitForTimeout(100)
ok(await dlg.locator('button:has-text("Keep editing")').isVisible(), 'Esc with changes asks before discarding')
await dlg.locator('button:has-text("Keep editing")').click()
ok(await dlg.locator('[role=note]').isVisible(), 'negated event shows a soft hint (does not block)')
await dlg.locator('textarea').first().fill('Cold room failure stops deliveries to the main customer')
await dlg.locator('button:has-text("Save as draft")').click(); await pg.waitForTimeout(300)
ok(/#\/detail\//.test(pg.url()), 'save opens detail: ' + pg.url().split('#')[1])
await pg.click('main button:has-text("Assess risk")'); await pg.waitForTimeout(200)
ok(/#\/input/.test(pg.url()) && (await pg.locator('.steps button.on').innerText()).includes('3'), 'Assess opens at step 3')
await pg.goto(URL + '#/register'); await pg.waitForTimeout(100)
ok((await nRisk()) === n0 + 1, 'new risk saved')

// --- Simple mode (default when nothing is stored): ?ux page skips the Complete override
const sp = await b.newPage({ viewport: { width: 1440, height: 900 } })
sp.on('pageerror', (e) => errs.push('simple: ' + e.message))
await sp.goto(URL + '?ux#/dashboard'); await sp.evaluate(() => { localStorage.removeItem('risk-register-ux'); localStorage.removeItem('risk-register-v1') })
await sp.reload(); await sp.waitForSelector('main h1')
ok(await sp.locator('select[aria-label="Interface mode"]').inputValue() === 'simple', 'Simple mode is the default')
ok(/need attention|perlu perhatian/.test(await sp.locator('main h1').innerText()), 'simple dashboard headline')
ok(await sp.locator('aside nav a').count() >= 4 && await sp.locator('aside details.navx').count() === 1, 'simple nav + Advanced group')
await sp.goto(URL + '?ux#/register'); await sp.waitForTimeout(100)
ok(await sp.locator('main thead th').count() === 5, 'simple register: 5 columns')
await sp.goto(URL + '?ux#/detail/WH-01'); await sp.waitForTimeout(100)
ok(await sp.locator('main details[data-full]').count() === 1, 'simple detail: full detail folded')
await sp.goto(URL + '?ux#/tasks'); await sp.waitForTimeout(100)
ok(/My tasks|Tugas saya/.test(await sp.locator('main h1').innerText()), 'My tasks page')
const simpleCount = await sp.evaluate(() => JSON.parse(localStorage.getItem('risk-register-v1')).risks.length)
await sp.goto(URL + '?ux#/register'); await sp.waitForTimeout(100)
await sp.click('main button:has-text("Register risk")'); await sp.waitForTimeout(200)
const sm = sp.locator('main')
ok(await sm.locator('.steps button').count() === 4 && !(await sp.locator('[role=dialog]').count()) && !(await sp.locator('aside details.navx').evaluate((e) => e.open)), 'simple form: 4 steps')
await sm.locator('[data-field=objective]').fill('Ship 97% of orders on time in 2026'); await sm.locator('[data-field=objective]').press('Tab')
await sm.locator('[data-field=event]').fill('Key customer cuts its orders'); await sm.locator('[data-field=event]').press('Tab')
await sm.locator('[data-field=cause]').first().fill('Lower store traffic'); await sm.locator('[data-field=cause]').first().press('Tab')
await sm.locator('.foot .btn').last().click(); await sp.waitForTimeout(100)
await sm.locator('.lv').first().locator('button').nth(2).click()
await sm.locator('.lv').nth(1).locator('button').nth(1).click(); await sp.waitForTimeout(100)
ok(await sm.locator('.mkI').count() === 1, 'simple form: live matrix fills after P and I')
await sm.locator('.foot .btn').last().click(); await sp.waitForTimeout(100)
await sm.locator('[data-field=owner]').fill('Head of Sales'); await sm.locator('[data-field=owner]').press('Tab')
await sm.locator('.foot .btn').last().click(); await sp.waitForTimeout(100)
ok((await sm.innerText()).includes('Lower store traffic'), 'simple form: summary lists the cause')
await sm.locator('button:has-text("Save as draft")').click(); await sp.waitForTimeout(300)
ok(/#\/detail\//.test(sp.url()) && (await sp.evaluate(() => JSON.parse(localStorage.getItem('risk-register-v1')).risks.length)) === simpleCount + 1, 'simple form saves a draft')
await sp.selectOption('select[aria-label="Interface mode"]', 'complete'); await sp.waitForTimeout(100)
ok(await sp.evaluate(() => localStorage.getItem('risk-register-ux')) === 'complete' && await sp.locator('aside details.navx').count() === 0, 'switch to Complete persists')
ok(!errs.length, 'no page errors' + (errs.length ? ': ' + errs.join(' | ') : ''))
await b.close()
process.exit(fail ? 1 : 0)
