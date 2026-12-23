# Risk Register

Introduction: https://yonaa.github.io/risk-register/

Demo: https://yonaa.github.io/risk-register/demo/

A risk register for a mid-size company: record what could go wrong, score it, agree what to do, and watch the warning signs every month. In English and Indonesian, dark and light.

**Everything in it is made up.** "Kalandra Food Distribution", its people, risks, amounts and readings are fictional.

## What you can do

- **Register a risk** on a page with 4 short steps, or 8 full steps (switch Simple / Complete at the top).
- **See the level** from likelihood and impact on a 5×5 map, before and after action. Money impact is compared with the company's tolerance limit (BTR: 4% of revenue).
- **Plan actions** month by month and mark what is done.
- **Follow warning signs (KRI)** against two limits; crossing the second one asks for an extra action.
- **Approve**: a champion submits, the risk manager reviews, approves or returns. Try each role with *Acting as*.
- **Report**: 10 ready-made tables, plus copy to and paste from a spreadsheet.

Changes stay in your browser. *Reset to demo start* brings the original data back.

## Limits

- No server or login: *Acting as* only shows how the roles differ.
- The risk scores are simple level × level products, not statistics.

## Run it

```bash
bun install
bun run dev            # http://localhost:5190
bun run test           # unit, component and integration tests
bun run build:single && bun run check   # click-through check, needs Google Chrome
bun run build          # dist/
```

Vue 3, Vite, TypeScript and Tailwind, in feature-sliced folders (`app`, `pages`, `features`, `entities`, `shared`). The demo data is in `src/entities/risk/model/data/demo-register.ts`.
