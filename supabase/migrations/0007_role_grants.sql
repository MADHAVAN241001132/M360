-- Grant schema usage and table/function privileges to authenticated role (RLS enforces owner_id = auth.uid())
grant usage on schema public to anon, authenticated;
grant select, insert, update, delete on all tables in schema public to authenticated;
grant usage, select on all sequences in schema public to authenticated;
grant execute on all functions in schema public to authenticated;
