-- Run this once in Supabase → SQL Editor
create table if not exists items(
  id uuid primary key default gen_random_uuid(),
  kind text not null check (kind in ('project','certificate')),
  title text not null, subtitle text, year text, link text, image_url text,
  created_at timestamptz default now());
alter table items enable row level security;
create policy "public read" on items for select using (true);
create policy "owner write" on items for all to authenticated using (true) with check (true);

insert into storage.buckets(id,name,public) values('media','media',true) on conflict do nothing;
create policy "public read media" on storage.objects for select using (bucket_id='media');
create policy "owner upload media" on storage.objects for insert to authenticated with check (bucket_id='media');
create policy "owner delete media" on storage.objects for delete to authenticated using (bucket_id='media');

insert into items(kind,title,subtitle,year,link) values
('project','ISMO','Project Management System · Plan, track, achieve',null,'#'),
('project','Fashion Pattern Generator','AI + Pattern Making · Design to stitch',null,'#'),
('project','FocusLock','Android App · Focus on what matters',null,'#'),
('certificate','Full Stack Web Development','Coursera','2024',null),
('certificate','Python for Data Science','Udemy','2024',null),
('certificate','Machine Learning Basics','Coursera','2023',null),
('certificate','React: The Complete Guide','Udemy','2023',null);
