-- CalCost Supabase schema
-- Run this in your Supabase project's SQL editor, then copy your
-- project URL and anon key into VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY.

create table profiles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users not null unique,
  age int,
  weight numeric,
  height numeric,
  gender text check (gender in ('male','female','other')),
  activity_level text check (activity_level in ('sedentary','light','moderate','active','very_active')),
  daily_calorie_goal int,
  daily_protein_goal int,
  daily_budget numeric default 15,
  monthly_budget numeric default 450,
  currency text default 'USD',
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create table foods (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users, -- null = shared/global food visible to everyone
  name text not null,
  category text not null,
  calories_per_unit numeric not null,
  protein_per_unit numeric not null,
  cost_per_unit numeric not null default 0,
  unit text not null default '100g',
  is_estimate boolean not null default true,
  source text,
  created_at timestamptz default now()
);

create table food_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users not null,
  food_id text not null,
  name text not null,
  quantity numeric not null,
  calories numeric not null,
  protein numeric not null,
  cost numeric not null default 0,
  date date not null,
  created_at timestamptz default now()
);

create table inventory (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users not null,
  food_id text not null,
  name text not null,
  quantity numeric not null default 0,
  unit text not null default '100g',
  updated_at timestamptz default now(),
  unique (user_id, food_id)
);

create table meal_plans (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users not null,
  date date not null,
  meals jsonb not null default '{}',
  totals jsonb not null default '{}',
  reasons jsonb not null default '[]',
  generated_at timestamptz default now(),
  unique (user_id, date)
);

alter table profiles enable row level security;
alter table foods enable row level security;
alter table food_logs enable row level security;
alter table inventory enable row level security;
alter table meal_plans enable row level security;

create policy profiles_select on profiles for select using (auth.uid() = user_id);
create policy profiles_insert on profiles for insert with check (auth.uid() = user_id);
create policy profiles_update on profiles for update using (auth.uid() = user_id);
create policy foods_select on foods for select using (user_id is null or auth.uid() = user_id);
create policy foods_insert on foods for insert with check (auth.uid() = user_id);
create policy foods_update on foods for update using (auth.uid() = user_id);
create policy foods_delete on foods for delete using (auth.uid() = user_id);
create policy logs_select on food_logs for select using (auth.uid() = user_id);
create policy logs_insert on food_logs for insert with check (auth.uid() = user_id);
create policy logs_update on food_logs for update using (auth.uid() = user_id);
create policy logs_delete on food_logs for delete using (auth.uid() = user_id);
create policy inventory_select on inventory for select using (auth.uid() = user_id);
create policy inventory_insert on inventory for insert with check (auth.uid() = user_id);
create policy inventory_update on inventory for update using (auth.uid() = user_id);
create policy inventory_delete on inventory for delete using (auth.uid() = user_id);
create policy plans_select on meal_plans for select using (auth.uid() = user_id);
create policy plans_insert on meal_plans for insert with check (auth.uid() = user_id);
create policy plans_update on meal_plans for update using (auth.uid() = user_id);
create policy plans_delete on meal_plans for delete using (auth.uid() = user_id);

create index food_logs_user_date_idx on food_logs(user_id, date);

-- Optional: seed shared estimate foods so new users have a starter database.
-- Prices and nutrition are illustrative averages, labelled as estimates.
insert into foods (user_id, name, category, calories_per_unit, protein_per_unit, cost_per_unit, unit, is_estimate, source) values
  (null, 'Rice, cooked', 'Grains', 206, 4.3, 0.20, 'cup', true, 'CalCost estimate (USDA-like average)'),
  (null, 'Chicken breast', 'Protein', 165, 31, 1.20, '100g', true, 'CalCost estimate (USDA-like average)'),
  (null, 'Eggs', 'Protein', 78, 6, 0.25, 'piece', true, 'CalCost estimate (USDA-like average)'),
  (null, 'Rolled oats', 'Grains', 389, 17, 0.15, '100g', true, 'CalCost estimate (USDA-like average)'),
  (null, 'Banana', 'Produce', 105, 1.3, 0.20, 'piece', true, 'CalCost estimate (USDA-like average)'),
  (null, 'Bread', 'Grains', 80, 4, 0.15, 'slice', true, 'CalCost estimate (USDA-like average)'),
  (null, 'Milk', 'Dairy', 149, 8, 0.30, 'cup', true, 'CalCost estimate (USDA-like average)'),
  (null, 'Black beans, cooked', 'Protein', 132, 9, 0.25, '100g', true, 'CalCost estimate (USDA-like average)'),
  (null, 'Potato', 'Produce', 161, 4, 0.10, 'piece', true, 'CalCost estimate (USDA-like average)'),
  (null, 'Peanut butter', 'Protein', 94, 4, 0.12, 'tbsp', true, 'CalCost estimate (USDA-like average)'),
  (null, 'Canned tuna', 'Protein', 116, 26, 0.80, '100g', true, 'CalCost estimate (USDA-like average)'),
  (null, 'Broccoli', 'Produce', 55, 3.7, 0.30, '100g', true, 'CalCost estimate (USDA-like average)'),
  (null, 'Apple', 'Produce', 95, 0.5, 0.25, 'piece', true, 'CalCost estimate (USDA-like average)'),
  (null, 'Pasta, dry', 'Grains', 371, 13, 0.15, '100g', true, 'CalCost estimate (USDA-like average)'),
  (null, 'Cheddar cheese', 'Dairy', 113, 7, 0.40, 'slice', true, 'CalCost estimate (USDA-like average)'),
  (null, 'Greek yogurt', 'Dairy', 130, 23, 0.85, 'cup', true, 'CalCost estimate (USDA-like average)'),
  (null, 'Lentils, cooked', 'Protein', 116, 9, 0.18, '100g', true, 'CalCost estimate (USDA-like average)'),
  (null, 'Carrots', 'Produce', 41, 0.9, 0.12, '100g', true, 'CalCost estimate (USDA-like average)')
on conflict do nothing;