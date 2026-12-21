# MiSaaS design system

## Direction
A monthly financial statement, not a wall of tiles. A central floating navigation pill sits between the brand and account control. One uninterrupted indigo surface pairs the largest figure with its daily history. Below it, spending composition and the latest entries share open space. Keep account lists, budgets and goals in their own views. No square motifs, background grids or KPI tiles.

## Color
Use the Índigo choice from Finanzas v2. Base #3f47c4; deep surface 44% base with black, hover 72%, focus 88% with white, dark ink 62%, soft tint 13%. Light canvas #f3f4f3 and ink #111a1b; dark canvas #0d1112 and ink #e8eeee. Use green for income, neutral ink for ordinary expenses and red for action-required conditions. Never communicate status by color alone.

## Typography
Manrope with tabular figures. Desktop total 56px / 800, page 32px / 800, headings 20px / 800, controls 14px / 700. Use rem units and reduce the display scale at narrow widths. Keep ARS amounts exact.

## Interaction
Use a 200ms ease-out for controls; respect reduced motion. Daily balances respond to pointer, touch and arrow keys. Keep amounts visible immediately. Actual data uses solid marks; never extend an estimate as an observed balance.

## Implementation
Global tokens in src/app/globals.css, component styles in src/modules/finance/dashboard.module.css. Share the same dashboard between the public sample and private ledger. On small screens move navigation to its own line and stack balance and history.
