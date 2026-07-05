-- Run this once in the Supabase project's SQL Editor to set up the database.

create sequence if not exists complaint_id_seq;

create table if not exists complaints (
  id text primary key default ('CMP' || lpad(nextval('complaint_id_seq')::text, 3, '0')),
  citizen_name text not null,
  category text not null,
  location text not null,
  description text not null,
  image text not null default '',
  date date not null default current_date,
  status text not null default 'Pending' check (status in ('Pending', 'In Progress', 'Resolved')),
  created_at timestamptz not null default now()
);

-- Sample data so the dashboards aren't empty on first run (matches the old localStorage demo data).
insert into complaints (citizen_name, category, location, description, date, status) values
  ('Rahul Sharma', 'Road Damage', 'MG Road, Near City Mall', 'Large pothole causing traffic issues and risk to two-wheelers.', current_date - 6, 'Pending'),
  ('Priya Nair', 'Garbage', 'Sector 12, Park Street', 'Garbage not collected for over a week, causing bad odor.', current_date - 5, 'In Progress'),
  ('Amit Verma', 'Street Light', 'Lakeview Colony, Lane 4', 'Street light has been non-functional for 10 days, unsafe at night.', current_date - 4, 'Resolved'),
  ('Sneha Iyer', 'Water Leakage', 'Gandhi Nagar, Main Pipeline', 'Continuous water leakage from the main pipeline, wasting water.', current_date - 2, 'Pending'),
  ('Karan Mehta', 'Drainage Issue', 'Shastri Nagar, Block C', 'Open drainage overflowing after rain, health hazard for residents.', current_date - 1, 'In Progress')
on conflict do nothing;
