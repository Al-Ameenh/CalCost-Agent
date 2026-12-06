# CalCost — AI-powered food & money management agent (MVP)

A single-page React application that plans, tracks, and adjusts your food
spending and nutrition — automatically. It is deliberately **not a chatbot**:
the agent runs calculations (BMR/TDEE targets, budget vs spend, inventory
stock, price drift) and makes concrete decisions (regenerate meal plans, suggest
affordable substitutions, flag over-budget days) with written reasons.

## Features

1. **Profile** — age, weight, height, gender, activity level, calorie/protein
   goals, daily & monthly food budget. Targets estimated with Mifflin-St Jeor
   (clearly labelled as estimates).
2. **Food tracker** — log food, quantity, calories, protein and cost per day.
3. **Budget manager** — monthly spend vs budget, remaining budget, daily
   average, 14-day spend trend, expense list.
4. **Meal planner** — budget- and inventory-aware daily meal plans with per-item
   reasons (protein per dollar, inventory use, calorie top-up).
5. **Food inventory** — track ingredient quantities; the planner uses what you
   already have at $0 cost and adjusts when you run out.
6. **Agent** — detects budget/nutrition/inventory/price problems, explains why,
   and flags plans that need regenerating when circumstances change.
7. **Dashboard** — today's calories, protein, spending, remaining budget and
   goal progress, plus agent insights.

## Tech

- React + Vite + Tailwind CSS (static site, no server required)
- Supabase for authentication + persistent storage (PostgreSQL with RLS)
- Browser `localStorage` demo mode when Supabase env vars are missing

## Run locally

```bash
cd calcost
npm install
cp .env.example .env   # optional; omit to run in demo mode
npm run dev            # http://localhost:5173
npm run build          # static output -> dist/
npm run preview        # preview the production build
```

## Demo mode (no Supabase)

If `VITE_SUPABASE_URL` / `VITE_SUPABASE_ANON_KEY` are not set, the app runs
entirely in the browser: data persists in `localStorage` under a fixed demo
user, and an amber banner notifies you. No sign-up required.

## Supabase setup (optional, for sync across devices)

1. Create a free project at https://supabase.com.
2. Copy `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` from
   Settings -> API into `.env`.
3. Open the SQL editor in Supabase and run `supabase/schema.sql` (creates
   tables, row-level security policies, and seeds estimate foods).
4. Restart the dev server: `npm run dev`.

## Deploy

The app is a static site. Build it:

```bash
npm run build
```

Deploy the `dist/` folder to any static host:

- **Vercel**: `vercel --prod` (or connect your Git repo; framework preset Vite)
- **Netlify**: build command `npm run build`, publish directory `dist`
- **GitHub Pages**: build `dist` and push it to the `gh-pages` branch
- **Any static host / S3 + CloudFront**: upload `dist/`

No API keys are required to run the demo. Supabase's free tier covers the
synced version; no paid services are needed.

## How the agent works (no LLM required)

On every state change the agent recomputes:
- today's calories/protein vs your profile goals,
- today's and this month's spend vs your budgets,
- which inventory items are out of stock or running low,
- whether prices in your current meal plan have drifted (>5%) and, if so,
  which cheaper same-category foods to substitute.

It then emits prioritised decisions (critical/warning/info) with reasons and
suggested actions, shown on the dashboard and in Agent Insights. The meal
planner is a greedy optimiser that prioritises inventory (free), then best
protein-per-dollar foods, within your remaining daily and monthly budget — and
it is regenerated automatically when you log food, edit inventory, change prices
or exceed your budget.

All nutrition/price figures are estimates and labelled "(est.)"; verify against
packaging labels and receipts.