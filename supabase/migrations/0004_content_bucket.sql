-- Public, read-only bucket for content packs (extra coloring pages + catalog.json). No kid data ever goes here.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('content', 'content', true, 2097152, array['image/png', 'application/json'])
on conflict (id) do nothing;
-- Reads are public (bucket is public); only the service role (dashboard / CLI) can write: no insert/update/delete policies.
