const {PGlite}=require('@electric-sql/pglite'), fs=require('node:fs'),assert=require('node:assert/strict')
;(async()=>{
 const pg=new PGlite(),q=async sql=>(await pg.query(sql)).rows[0]?.v
 const [manager,editor,client,other,cid,pid,post]=Array.from({length:7},(_,i)=>"'00000000-0000-0000-0000-00000000000"+(i+1)+"'")
 const user=async id=>pg.exec("set app.uid="+id)
 await pg.exec(`
 create role anon;create role authenticated;create schema auth;
 create function auth.uid() returns uuid language sql as $$select current_setting('app.uid')::uuid$$;
 create function is_manager() returns boolean language sql as $$select auth.uid()=${manager}$$;
 create function crew_can(uuid) returns boolean language sql as $$select auth.uid()=${editor} and $1=${pid}$$;
 create table clients(id uuid primary key,name text,kind text,value numeric,months int,start_date date);
 create table profiles(id uuid primary key,name text,role text,client_id uuid,active boolean default true,phone text,created_at timestamptz);
 create table items(id uuid primary key,kind text,status text,data jsonb);
 create table tasks(id uuid primary key,title text,user_id uuid,client_name text,client_id uuid,due date,done boolean,done_at date);
 create table crew_projects(id uuid primary key,client_id uuid);
 create table crew_files(id uuid primary key default gen_random_uuid(),project_id uuid,name text,kind text,url text,note text,uploader uuid default auth.uid(),uploader_name text,status text,version int,review_note text,reviewed_at timestamptz);
 create table moves(date date,service text,usd numeric,amount numeric,cur text,receipt text,client_id uuid,dir text,is_void boolean);
 create table plans(client_id uuid,token text,active boolean);
 create table settings(key text,value jsonb);
 insert into clients(id,name) values(${cid},'Test');
 insert into profiles(id,role,client_id) values(${editor},'member',null),(${client},'client',${cid}),(${other},'client',${other});
 insert into crew_projects values(${pid},${cid});
 insert into items values(${post},'post','تحضير',jsonb_build_object('client_id',${cid}::text,'date','2027-01-15','name','Reel','owner',${manager}::text));
 `)
 // Local substitutes for existing RPCs. Never connect this test to production.
 await pg.exec(`
 create function public.crew_file_add(a uuid,b text,c text,d text,e text) returns uuid language sql as $$
 insert into public.crew_files(project_id,name,kind,url,note,status) values(a,b,c,d,e,'pending') returning id $$;
 create function public.client_portal() returns json language sql as $$
 select json_build_object('posts',coalesce(json_agg(jsonb_build_object('id',id,'status',status,'date',data->>'date')), '[]'::json))
 from public.items where data->>'client_id'=(select client_id::text from public.profiles where id=auth.uid()) $$;
 create function public.client_review(a uuid,b boolean,c text) returns void language sql as $$
 update public.items set status=case when b then 'مجدول' else 'تصوير ومونتاج' end
 where id=a and data->>'client_id'=(select client_id::text from public.profiles where id=auth.uid()) $$;
 `)
 await pg.exec(fs.readFileSync(require('node:path').join(__dirname,'../supabase/migrations/20261214120000_shafq_workflow.sql'),'utf8'))
 const assign=`select shafq_assign_v1(${post},null,${editor},'2027-01-12',${cid},'2027-01-15') v`
 await user(manager)
 await assert.rejects(q(assign.replace('01-12','01-20')),/due date/)
 await q(assign);await assert.rejects(q(assign),/already assigned/)
 assert.equal(await q("select data->>'owner' v from items"),manager.slice(1,-1))
 let previous
 for(let n=1;n<=2;n++){
  await user(editor)
  const reg=`select shafq_register_v1(${pid},'Reel','cut','https://example.org/${n}',null) v`
  const cut=await q(reg);assert.equal(cut,await q(reg))
  const send=`select shafq_submit_v1('${cut}',${post},'caption','2027-01-15') v`
  await user(manager);await q(send);await assert.rejects(q(send),/post changed/)
  await user(client)
  const list=await q("select shafq_portal_v1()->'posts' v")
  assert.equal(list.length,1);assert.equal(list[0].date,'2027-01-15')
  const decide=`select shafq_decide_v1(${post},${n===2},'adjust','${list[0].revision}','https://example.org/${n}','caption',null) v`
  if(previous)await assert.rejects(q(previous),/version changed/)
  await user(other);await assert.rejects(q(decide),/version changed/)
  await user(client);await q(decide);await assert.rejects(q(decide),/version changed/)
  assert.equal(await q('select done v from tasks'),n===2)
  assert.equal(await q('select status v from items'),n===2?'مجدول':'تصوير ومونتاج')
  assert.equal(await q("select status v from crew_files where id='"+cut+"'"),n===2?'approved':'changes')
  previous=decide
 }
 assert.equal(await q("select jsonb_array_length(data->'reviewHistory') v from items"),4)
 console.log('PASS assignment, two versions, revision request, approval, task sync, isolation, replay, date, audit')
 await pg.close()
})().catch(e=>{console.error(e.message,e.detail,e.where);process.exit(1)})
