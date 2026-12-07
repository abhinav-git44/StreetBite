-- StreetBite — proposed Supabase (PostgreSQL) schema for the pilot.
-- The prototype runs on a local demo store with the same shape (src/lib/store.ts).

create table users (
  id uuid primary key references auth.users on delete cascade,
  display_name text not null check (char_length(display_name) between 2 and 30),
  bio text check (char_length(bio) <= 140),
  phone_verified boolean not null default false,
  created_at timestamptz not null default now()
);

create table vendor_categories (
  id text primary key,            -- 'chaat', 'momos', ...
  label text not null
);

create table localities (
  id text primary key,
  name text not null,
  lat double precision not null,
  lng double precision not null
);

create table vendors (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  category_id text not null references vendor_categories,
  locality_id text not null references localities,
  landmark text not null,
  lat double precision, lng double precision,
  hours text,
  status text not null default 'listed' check (status in ('listed','closed','moved','merged')),
  verified_by uuid references users,   -- team member who checked it on the ground
  created_at timestamptz not null default now()
);

create table vendor_dishes (
  id uuid primary key default gen_random_uuid(),
  vendor_id uuid not null references vendors on delete cascade,
  name text not null,
  price_inr int check (price_inr > 0)
);

create table reviews (
  id uuid primary key default gen_random_uuid(),
  vendor_id uuid not null references vendors on delete cascade,
  user_id uuid not null references users on delete cascade,
  overall smallint not null check (overall between 1 and 5),
  taste smallint check (taste between 1 and 5),
  hygiene smallint check (hygiene between 1 and 5),
  value smallint check (value between 1 and 5),
  portion smallint check (portion between 1 and 5),
  dish_name text,
  body text check (char_length(body) <= 500),
  moderation_status text not null default 'published' check (moderation_status in ('published','flagged','removed')),
  created_at timestamptz not null default now(),
  updated_at timestamptz,
  unique (vendor_id, user_id)            -- one review per person per vendor
);

create table review_images (
  id uuid primary key default gen_random_uuid(),
  review_id uuid not null references reviews on delete cascade,
  storage_path text not null,
  created_at timestamptz not null default now()
);

create table saved_vendors (
  user_id uuid not null references users on delete cascade,
  vendor_id uuid not null references vendors on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, vendor_id)
);

create table vendor_suggestions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references users,
  name text not null, category_id text references vendor_categories,
  locality_id text references localities, address text not null, dish text not null,
  photo_path text,
  status text not null default 'pending' check (status in ('pending','approved','rejected','duplicate')),
  created_at timestamptz not null default now()
);

create table review_reports (
  review_id uuid not null references reviews on delete cascade,
  user_id uuid not null references users on delete cascade,
  reason text not null,
  created_at timestamptz not null default now(),
  primary key (review_id, user_id)
);

create table events (
  id bigserial primary key,
  user_id uuid, anon_id text,
  name text not null,
  props jsonb,
  created_at timestamptz not null default now()
);

-- Ratings are always derived from reviews, never stored on the vendor.
create view vendor_stats as
select v.id as vendor_id,
       count(r.id) as review_count,
       avg(r.overall) as avg_overall,
       (coalesce(sum(r.overall),0) + 3.6 * 4) / (count(r.id) + 4) as rank_score,
       avg(r.taste) as avg_taste, avg(r.hygiene) as avg_hygiene,
       avg(r.value) as avg_value, avg(r.portion) as avg_portion
from vendors v
left join reviews r on r.vendor_id = v.id and r.moderation_status = 'published'
group by v.id;
