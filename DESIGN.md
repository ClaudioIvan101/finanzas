# Finanstly design system

## Direction
A calm, crisp monthly financial statement built around the real Finanstly emerald mark (`#078568`). Equal left and right content edges (`max-width: 1140px`), central floating navigation pill between brand and account control, one compact focal balance statement on the overview paired with a quiet daily history sparkline, and balanced cards below. Accounts, budgets, and goals share one consistent 3-column card grid.

## Color
Brand primary `#078568` (white text contrast ≥4.5:1), hover `#066f57`, deep forest `#054a3a`, soft tint `#eaf5f2`. Light canvas `#f6f8f7`, card `#ffffff`, foreground `#0f1f1b`, muted `#52635f`, border `#e2e8e6`. Dark canvas `#0b1210`, card `#111b18`, ink `#3cc9a5`, foreground `#ecf4f1`, border `#1f2f2a`. Use brand green with explicit `+` sign for income, neutral ink for ordinary expenses, and `#c93636` / `#f08080` for over-budget or destructive states. Never use violet/indigo or communicate status by color alone.

## Typography
Manrope with tabular figures (`tabular-nums`). Balance focal figure ~38px / 800, page title ~26px / 800, card headings ~16px / 700, controls ~13–14px / 600. Keep ARS amounts exact.

## Interaction
Use 200ms `cubic-bezier(0.22, 1, 0.36, 1)` transitions; respect `prefers-reduced-motion`. Interactive cards lift 2px on hover, buttons step on hover and press subtly (`scale(0.98)`). Daily balance sparkline responds to pointer, touch, and arrow keys.

## Implementation
Global tokens live in `src/app/globals.css`. Layout styles live in `src/modules/finance/dashboard.module.css` and Tailwind semantic tokens across view components. Display `public/logo.png` natively without color filters.
