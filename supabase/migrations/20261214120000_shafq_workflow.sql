-- Additive API for Shafq. No backfill and no replacement of the legacy RPCs.
create function public.shafq_assign_v1(p_post uuid,p_task uuid,p_person uuid,p_due date,p_client uuid,p_date date)
returns uuid language plpgsql security definer set search_path = '' as $$
declare i public.items%rowtype; t public.tasks%rowtype; cname text;
begin
  if public.is_manager() is not true then raise exception 'manager required'; end if;
  select * into i from public.items where id=p_post and kind='post' for update;
  if not found or i.status='منشور' or p_client is null or (i.data->>'client_id') is distinct from p_client::text
    or p_date is null or (i.data->>'date')::date is distinct from p_date then raise exception 'post changed'; end if;
  if exists(select 1 from public.tasks where id::text=i.data->>'deliveryTaskId') then raise exception 'already assigned'; end if;
  select name into strict cname from public.clients where id=p_client;
  if not exists(select 1 from public.profiles where id=p_person and role in ('member','manager') and active is true)
    or p_due is null or p_due>p_date then raise exception 'check owner and due date'; end if;
  if p_task is null then
    if nullif(btrim(i.data->>'name'),'') is null then raise exception 'missing name'; end if;
    insert into public.tasks(id,client_id,client_name,user_id,title,due,done)
      values(gen_random_uuid(),p_client,cname,p_person,i.data->>'name',p_due,false) returning * into t;
  else
    select * into t from public.tasks where id=p_task and user_id=p_person and client_id=p_client and due=p_due and not done for update;
    if not found then raise exception 'task changed'; end if;
    if exists(select 1 from public.items where kind='post' and data->>'deliveryTaskId'=t.id::text) then raise exception 'task already linked'; end if;
  end if;
  update public.items set data=data || jsonb_build_object('deliveryTaskId',t.id,'deliveryOwner',p_person) where id=i.id;
  return t.id;
end $$;

-- A repeated registration after network loss returns the same record.
create function public.shafq_register_v1(p_project uuid,p_name text,p_kind text,p_url text,p_note text)
returns uuid language plpgsql security definer set search_path = '' as $$
declare existing uuid;
begin
  if public.crew_can(p_project) is not true or auth.uid() is null or p_url is null then raise exception 'project required'; end if;
  perform 1 from public.crew_projects where id=p_project for update;
  select id into existing from public.crew_files where project_id=p_project and uploader=auth.uid()
    and url=p_url and kind=p_kind and name=left(btrim(p_name),160) limit 1;
  if found then return existing; end if;
  return public.crew_file_add(p_project,p_name,p_kind,p_url,p_note);
end $$;

create function public.shafq_submit_v1(p_cut uuid,p_post uuid,p_caption text,p_date text)
returns uuid language plpgsql security definer set search_path = '' as $$
declare f public.crew_files%rowtype; i public.items%rowtype; cid uuid; revision uuid:=gen_random_uuid();
begin
  if public.is_manager() is not true then raise exception 'manager required'; end if;
  select * into i from public.items where id=p_post and kind='post' for update;
  if not found or i.status in ('موافقة العميل','منشور','مجدول') or (i.data->>'date') is distinct from p_date
    or nullif(p_date,'') is null then raise exception 'post changed'; end if;
  select * into f from public.crew_files where id=p_cut and kind='cut' and status='pending' for update;
  if not found or nullif(f.url,'') is null then raise exception 'cut changed'; end if;
  select client_id into cid from public.crew_projects where id=f.project_id for share;
  if cid is null or (i.data->>'client_id') is distinct from cid::text then raise exception 'different client'; end if;
  if length(p_caption)>2000 then raise exception 'caption too long'; end if;
  update public.crew_files set status='approved',review_note=null,reviewed_at=now() where id=f.id;
  update public.items set status='موافقة العميل',data=(data - 'preview') || jsonb_build_object(
    'video',f.url,'caption',coalesce(p_caption,''),'sourceCut',f.id,'reviewRevision',revision,
    'review_note','','sent_at',to_char(now() at time zone 'Asia/Damascus','YYYY-MM-DD'),
    'reviewHistory',coalesce(data->'reviewHistory','[]'::jsonb) || jsonb_build_array(jsonb_build_object(
      'event','submitted','cut',f.id,'revision',revision,'at',now(),'by',auth.uid(),'caption',p_caption)))
    where id=i.id;
  return i.id;
end $$;

create function public.shafq_portal_v1()
returns jsonb language sql stable security definer set search_path = '' as $$
  with portal as materialized (select public.client_portal()::jsonb as d)
  select jsonb_set(d,'{posts}',coalesce((
    select jsonb_agg(case when p->>'status'='موافقة العميل' then
      p || jsonb_build_object('revision',i.data->>'reviewRevision') else p end order by n)
    from jsonb_array_elements(d->'posts') with ordinality as x(p,n)
    left join public.items i on i.id=(p->>'id')::uuid and i.kind='post'
  ),'[]'::jsonb)) from portal
$$;

create function public.shafq_decide_v1(p_id uuid,p_ok boolean,p_note text,p_revision text,p_video text,p_caption text,p_preview text)
returns void language plpgsql security definer set search_path = '' as $$
declare i public.items%rowtype; cid uuid;
begin
  select client_id into cid from public.profiles where id=auth.uid() and role='client' and active is true;
  if cid is null or p_ok is null or length(p_note)>500 then raise exception 'invalid decision'; end if;
  select * into i from public.items where id=p_id and kind='post' and status='موافقة العميل'
    and data->>'client_id'=cid::text for update;
  if not found or (i.data->>'reviewRevision') is distinct from p_revision or
    (i.data->>'video') is distinct from p_video or (i.data->>'caption') is distinct from p_caption or
    (i.data->>'preview') is distinct from p_preview then raise exception 'version changed'; end if;
  perform public.client_review(p_id,p_ok,p_note);
  update public.items set data=data || jsonb_build_object('reviewHistory',
    coalesce(data->'reviewHistory','[]'::jsonb) || jsonb_build_array(jsonb_build_object(
    'event',case when p_ok then 'accepted' else 'changes' end,'revision',p_revision,'at',now(),'by',auth.uid(),'note',p_note)))
    where id=p_id;
  if i.data->>'sourceCut' is not null then
    if not p_ok then
      update public.crew_files f set status='changes',review_note=btrim(p_note),reviewed_at=now()
      from public.crew_projects cp where f.id::text=i.data->>'sourceCut' and f.project_id=cp.id
        and cp.client_id=cid and f.kind='cut' and f.url=p_video;
    end if;
    update public.tasks set done=p_ok,done_at=case when p_ok then (now() at time zone 'Asia/Damascus')::date else null end
      where id::text=i.data->>'deliveryTaskId' and client_id=cid and user_id::text=i.data->>'deliveryOwner';
  end if;
end $$;
revoke all on function public.shafq_assign_v1(uuid,uuid,uuid,date,uuid,date) from public, anon;
grant execute on function public.shafq_assign_v1(uuid,uuid,uuid,date,uuid,date) to authenticated;
revoke all on function public.shafq_register_v1(uuid,text,text,text,text) from public, anon;
grant execute on function public.shafq_register_v1(uuid,text,text,text,text) to authenticated;
revoke all on function public.shafq_submit_v1(uuid,uuid,text,text) from public, anon;
grant execute on function public.shafq_submit_v1(uuid,uuid,text,text) to authenticated;
revoke all on function public.shafq_portal_v1() from public, anon;
grant execute on function public.shafq_portal_v1() to authenticated;
revoke all on function public.shafq_decide_v1(uuid,boolean,text,text,text,text,text) from public, anon;
grant execute on function public.shafq_decide_v1(uuid,boolean,text,text,text,text,text) to authenticated;
