-- Migration 0011: Owner-scoped RLS policies for private bucket m360-private-docs

drop policy if exists "m360_private_docs_select" on storage.objects;
create policy "m360_private_docs_select" on storage.objects
  for select to authenticated
  using (bucket_id = 'm360-private-docs' and (storage.foldername(name))[1] = auth.uid()::text);

drop policy if exists "m360_private_docs_insert" on storage.objects;
create policy "m360_private_docs_insert" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'm360-private-docs' and (storage.foldername(name))[1] = auth.uid()::text);

drop policy if exists "m360_private_docs_update" on storage.objects;
create policy "m360_private_docs_update" on storage.objects
  for update to authenticated
  using (bucket_id = 'm360-private-docs' and (storage.foldername(name))[1] = auth.uid()::text);

drop policy if exists "m360_private_docs_delete" on storage.objects;
create policy "m360_private_docs_delete" on storage.objects
  for delete to authenticated
  using (bucket_id = 'm360-private-docs' and (storage.foldername(name))[1] = auth.uid()::text);
