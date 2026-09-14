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
 const identity=async(id)=>db.exec(`reset role; set request.jwt.claim.sub='${id}'; set role authenticated;`);
 const one='00000000-0000-0000-0000-000000000001',two='00000000-0000-0000-0000-000000000002',three='00000000-0000-0000-0000-000000000003';
 const insert=(id)=>db.query("insert into public.personal_training_programs(user_id,mode,start_date,seed) values($1,'flicking',current_date,'[{},{},{}]')",[id]);
 await identity(one);await insert(one);
 assert.equal((await db.query('select * from public.personal_training_programs')).rows.length,1);
 await assert.rejects(insert(two));
 await assert.rejects(db.query("update public.personal_training_programs set mode='tracking'"));
 await identity(two);assert.equal((await db.query('select * from public.personal_training_programs')).rows.length,0);await assert.rejects(insert(two));
 await db.query('delete from public.personal_training_programs');
 await identity(three);await assert.rejects(insert(three));
 await db.exec('reset role;set role anon;');await assert.rejects(db.query('select * from public.personal_training_programs'));
 await identity(one);assert.equal((await db.query('select * from public.personal_training_programs')).rows.length,1);await db.query('delete from public.personal_training_programs');assert.equal((await db.query('select * from public.personal_training_programs')).rows.length,0);
 console.log('PASS: migration SQL, Pro own insert/read/delete, free/expired/anon denial, cross-user isolation, immutable updates (isolated PostgreSQL).');
} finally {await db.close();}
