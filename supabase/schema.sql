-- Create the table
create table bookmarks (
  id uuid not null default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id),
  title text not null,
  url text not null,
  created_at timestamptz not null default now(),
  constraint bookmarks_pkey primary key (id)
);

-- Enable Row Level Security
alter table bookmarks enable row level security;

-- Create policies
create policy "Users can view their own bookmarks"
on bookmarks for select
using ( auth.uid() = user_id );

create policy "Users can insert their own bookmarks"
on bookmarks for insert
with check ( auth.uid() = user_id );

create policy "Users can update their own bookmarks"
on bookmarks for update
using ( auth.uid() = user_id );

create policy "Users can delete their own bookmarks"
on bookmarks for delete
using ( auth.uid() = user_id );

-- Enable realtime for this table
alter publication supabase_realtime add table bookmarks;
