-- Run once in the demo project's SQL editor.
-- Demo data only: never put real patient information in this project.

create table if not exists public.requisitions (
  id bigint generated always as identity (start with 321500) primary key,
  order_no text generated always as ('GTB-' || lpad(id::text, 7, '0')) stored unique,
  -- Not unique: the demo re-uploads the same sample PDFs, so one specimen ID can be on several orders.
  accession text,
  status text not null default 'Missing info',
  pdf_path text,
  file_name text,
  first_name text,
  last_name text,
  dob date,
  gender text,
  phone text,
  address text,
  physician_name text,
  physician_npi text,
  facility text,
  requisition_type text not null default 'Core',
  test_type text,
  tests text,
  diagnoses text,
  specimen_type text,
  collection_date date,
  collection_time time,
  ins_type text,
  insurance_provider text,
  policy_number text,
  added_by text,
  added_at timestamptz not null default now(),
  accessioned_by text,
  accessioned_at timestamptz,
  checked_in_at timestamptz
);

-- No policies: only the server (service role key) reads or writes.
alter table public.requisitions enable row level security;

insert into storage.buckets (id, name, public)
values ('requisitions', 'requisitions', false)
on conflict (id) do nothing;

-- For a database created before accession stopped being unique (2026-12-15):
alter table requisitions drop constraint if exists requisitions_accession_key;
