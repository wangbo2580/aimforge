// Isolated PostgreSQL/PGlite policy test. Does not contact Supabase or production.
// Run: node tests/personal-program-rls.mjs <absolute path to pglite dist/index.js>
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {pathToFileURL} from 'node:url';
const {PGlite}=await import(pathToFileURL(process.argv[2]).href);
const db=new PGlite();
try{
 await db.exec(`create role anon; create role authenticated; create schema auth;
 create table auth.users(id uuid primary key);
 create function auth.uid() returns uuid language sql stable as $$select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid$$;
 grant usage on schema public,auth to authenticated,anon;
 create table public.profiles(id uuid primary key,plan text,plan_expires_at timestamptz);
 grant select on public.profiles to authenticated;
 insert into auth.users values ('00000000-0000-0000-0000-000000000001'),('00000000-0000-0000-0000-000000000002'),('00000000-0000-0000-0000-000000000003');
 insert into public.profiles values ('00000000-0000-0000-0000-000000000001','pro',null),('00000000-0000-0000-0000-000000000002','free',null),('00000000-0000-0000-0000-000000000003','pro',now()-interval '1 day');`);
 await db.exec(await readFile(new URL('../supabase/migrations/20260914064801_personal_training_programs.sql',import.meta.url),'utf8'));
 await db.exec('create table public.training_runs(id uuid primary key);');
 await db.exec(await readFile(new URL('../supabase/migrations/20260914094620_personal_program_continuity.sql',import.meta.url),'utf8'));
 const identity=async(id)=>db.exec(`reset role; set request.jwt.claim.sub='${id}'; set role authenticated;`);
 const one='00000000-0000-0000-0000-000000000001',two='00000000-0000-0000-0000-000000000002',three='00000000-0000-0000-0000-000000000003';
 const insert=(id)=>db.query("insert into public.personal_training_programs(user_id,mode,start_date,seed) values($1,'flicking',current_date,'[{},{},{}]')",[id]);
 await identity(one);await insert(one);
 assert.equal((await db.query('select * from public.personal_training_programs')).rows.length,1);
 await assert.rejects(insert(two));
 await assert.rejects(db.query("update public.personal_training_programs set mode='tracking'"));
 await db.query("update public.personal_training_programs set revision=revision+1,schedule='[\"2026-09-14\",\"2026-09-15\",\"2026-09-16\",\"2026-09-17\",\"2026-09-18\",\"2026-09-19\",\"2026-09-20\"]'");
 await assert.rejects(db.query("update public.personal_training_programs set seed='[{},{},{}]'"));
 await assert.rejects(db.query("update public.personal_training_programs set continuity='{}'"));
 const exp=(id)=>db.query("insert into public.sensitivity_experiments(user_id,baseline,factor_b,hardware) values($1,'{}',0.04,'test mouse') returning id",[id]);
 await exp(one);await assert.rejects(exp(two));
 await db.query("update public.sensitivity_experiments set trials='[{}]',revision=1");
 await assert.rejects(db.query('update public.sensitivity_experiments set factor_b=0.05'));
 await identity(two);assert.equal((await db.query('select * from public.personal_training_programs')).rows.length,0);await assert.rejects(insert(two));
 assert.equal((await db.query('select * from public.sensitivity_experiments')).rows.length,0);await assert.rejects(exp(two));
 assert.equal((await db.query('update public.sensitivity_experiments set revision=99 returning id')).rows.length,0);
 await db.query('delete from public.personal_training_programs');
 await identity(three);await assert.rejects(insert(three));
 await assert.rejects(exp(three));
 await db.exec('reset role;set role anon;');await assert.rejects(db.query('select * from public.personal_training_programs'));
 await assert.rejects(db.query('select * from public.sensitivity_experiments'));
 await identity(one);assert.equal((await db.query('select * from public.personal_training_programs')).rows.length,1);await db.query('delete from public.personal_training_programs');assert.equal((await db.query('select * from public.personal_training_programs')).rows.length,0);
 await db.exec("reset role;update public.profiles set plan_expires_at=now()-interval '1 day' where id='00000000-0000-0000-0000-000000000001';");
 await identity(one);assert.equal((await db.query('update public.sensitivity_experiments set revision=2 returning id')).rows.length,0);
 await db.query('delete from public.sensitivity_experiments');assert.equal((await db.query('select * from public.sensitivity_experiments')).rows.length,0);
 console.log('PASS: both migrations, Pro own schedule/trial updates, immutable seeds/definitions, free/expired/anon denial, cross-user isolation (isolated PostgreSQL).');
} finally {await db.close();}
