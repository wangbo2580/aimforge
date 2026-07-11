-- Allow an authenticated user to delete only their own synced training history.
drop policy if exists "runs_delete_own" on public.training_runs;
create policy "runs_delete_own" on public.training_runs
  for delete
  to authenticated
  using ((select auth.uid()) = user_id);
