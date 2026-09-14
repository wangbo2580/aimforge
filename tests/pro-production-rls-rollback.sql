-- Explicit synthetic database-policy check, NOT a real login/training test.
-- Every fixture is generated in this transaction and rolled back. No emails sent.
begin;
do $$
declare
  pro_id uuid := gen_random_uuid();
  free_id uuid := gen_random_uuid();
  program_id uuid;
  experiment_id uuid;
  n integer;
begin
  insert into auth.users(id,email,raw_user_meta_data) values
    (pro_id,'release-rollback-'||pro_id||'@example.invalid','{}'),
    (free_id,'release-rollback-'||free_id||'@example.invalid','{}');
  update public.profiles set plan='pro',plan_expires_at=now()+interval '1 hour' where id=pro_id;
  perform set_config('request.jwt.claim.sub',pro_id::text,true);
  set local role authenticated;
  insert into public.personal_training_programs(user_id,mode,start_date,seed,rule_version)
    values(pro_id,'flicking',current_date,'[{},{},{}]','personal-v2') returning id into program_id;
  update public.personal_training_programs set revision=1 where id=program_id;
  get diagnostics n=row_count;
  if n<>1 then raise exception 'own program update failed'; end if;
  insert into public.sensitivity_experiments(user_id,baseline,factor_b,hardware)
    values(pro_id,'{}',0.04,'ROLLBACK POLICY FIXTURE') returning id into experiment_id;
  update public.sensitivity_experiments set trials='[{}]',revision=1 where id=experiment_id;
  get diagnostics n=row_count;
  if n<>1 then raise exception 'own experiment update failed'; end if;
  begin
    update public.personal_training_programs set seed='[{},{},{}]' where id=program_id;
    raise exception 'immutable program seed writable';
  exception when insufficient_privilege then null; end;
  begin
    update public.sensitivity_experiments set factor_b=0.05 where id=experiment_id;
    raise exception 'immutable experiment settings writable';
  exception when insufficient_privilege then null; end;
  reset role;
  perform set_config('request.jwt.claim.sub',free_id::text,true);
  set local role authenticated;
  select count(*) into n from public.sensitivity_experiments where id=experiment_id;
  if n<>0 then raise exception 'cross-user read allowed'; end if;
  update public.personal_training_programs set revision=99 where id=program_id;
  get diagnostics n=row_count;
  if n<>0 then raise exception 'cross-user update allowed'; end if;
  begin
    insert into public.sensitivity_experiments(user_id,baseline,factor_b,hardware) values(free_id,'{}',0.04,'ROLLBACK');
    raise exception 'free experiment create allowed';
  exception when insufficient_privilege then null; end;
  begin
    insert into public.personal_training_programs(user_id,mode,start_date,seed) values(free_id,'flicking',current_date,'[{},{},{}]');
    raise exception 'free program create allowed';
  exception when insufficient_privilege then null; end;
  reset role;
  update public.profiles set plan_expires_at=now()-interval '1 day' where id=pro_id;
  perform set_config('request.jwt.claim.sub',pro_id::text,true);
  set local role authenticated;
  update public.sensitivity_experiments set revision=2 where id=experiment_id;
  get diagnostics n=row_count;
  if n<>0 then raise exception 'expired experiment update allowed'; end if;
  update public.personal_training_programs set revision=2 where id=program_id;
  get diagnostics n=row_count;
  if n<>0 then raise exception 'expired program update allowed'; end if;
  delete from public.sensitivity_experiments where id=experiment_id;
  get diagnostics n=row_count;
  if n<>1 then raise exception 'own deletion denied after expiry'; end if;
  delete from public.personal_training_programs where id=program_id;
  get diagnostics n=row_count;
  if n<>1 then raise exception 'own program deletion denied'; end if;
  reset role;
  set local role anon;
  begin
    perform 1 from public.sensitivity_experiments limit 1;
    raise exception 'anonymous select allowed';
  exception when insufficient_privilege then null; end;
  reset role;
end $$;
rollback;
select 'PASS: target database policy checks; all synthetic fixtures rolled back' as result;
