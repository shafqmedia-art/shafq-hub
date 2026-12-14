"""Run from shafq-app with Python Playwright and Chromium. No production network."""
from playwright.sync_api import sync_playwright
from pathlib import Path
import os
stub = """
const month=new Date().toISOString().slice(0,7)
const post={id:'post1',kind:'post',client_id:'c',name:'المشكوك',type:'ريل',date:month+'-15',time:'20:00',status:'تحضير'}
const client={id:'c',name:'SK',value:675,kind:'project'}
const u={role:ROLE,id:'u',title:'مونتير',contract:80,name:'Test',client_id:'c'}
const db={users:[u,{id:'editor',title:'مونتير',name:'Editor',role:'member'}],settings:{},items:[post],clients:[client],rates:{},tasks:[],debts:[],moves:[{dir:'out',user_id:'u',usd:90,date:month+'-01'}]}
const data={crew_projects_list:[{id:'p',client_name:'SK',client_id:'c',name:'Project',drive_folder:'https://drive.google.com/drive/folders/old'}],
crew_files_list:Array.from({length:46},(_,i)=>({id:String(i),kind:'raw',name:'Group'+String.fromCharCode(65+i%9)+' '+(i+1)+'.mov',url:'https://drive.google.com/file/d/exampleFile'+i+'/view'})),
shafq_portal_v1:{client,posts:[post],payments:[{usd:675,date:month+'-01'}]},private_content_plan:{calendar:{month}},crew_client_outputs:[{name:'Delivered',url:'https://drive.google.com/file/d/exampleFile1/view'}]}
Object.assign(window,{db,post,month,data});window.SHAFQ_SERVER={enabled:true,uid:()=>u.id,hasSession:()=>true,pull:async()=>db,rpc:async (k,a)=>{
 if(k==='shafq_assign_v1'){
  post.deliveryOwner=a.p_person; post.deliveryTaskId='t'; db.tasks.push({id:'t',due:a.p_due,user_id:a.p_person,client_id:a.p_client});return 't'
 }
 if(k==='shafq_submit_v1'){window.sent=a;return a.p_post}
 if(k==='shafq_decide_v1'){window.decided=a;post.status='مجدول';return}

 if(k==='crew_files_list' && !window.retried){window.retried=true;throw Error('offline')}
 return data[k]||[]
},idle:async()=>{},push:async()=>{},itemsMissing:()=>false}
"""
def handle(route):
    url=route.request.url.split('?')[0]
    if url.endswith('/index.html'):
        return route.fulfill(content_type='text/html',body=Path('index.html').read_text())
    for name in ['13-app.js','styles.css','14-documents.js']:
        if url.endswith('/'+name):return route.fulfill(path=name)
    route.abort()
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROME_BIN'),args=['--no-sandbox'])
 for width in [390,1366]:
  for role in ['client','member','manager']:
   p=b.new_page(viewport={'width':width,'height':844},service_workers='block')
   p.set_default_timeout(3000)
   errors=[]
   p.on('pageerror',lambda e: errors.append(str(e)))
   p.route('**/*',handle)
   p.add_init_script(stub.replace('ROLE',repr(role)))
   def visit(path):
    p.goto('https://test.invalid/shafq-app/index.html#/'+path)
    p.wait_for_function('path=>document.querySelector("#app").getAttribute("data-r")==="#/"+path',arg=path)
   def click(a):p.locator('[data-act="'+a+'"]:visible').first.click()
   def check(t):p.get_by_text(t,exact=False).first.wait_for()
   try:
    if role=='client':
     visit('content')
     check('Delivered')
     click('postDetails')
     assert '20:00' in p.locator('#modal').inner_text()
     p.keyboard.press('Escape')
     assert p.locator('#modal').is_hidden()
     click('msgAdmin')
     assert p.locator('#m_amount').is_hidden()
     assert p.locator('#m_text').get_attribute('maxlength')=='280'
     for _ in range(10):
      p.keyboard.press('Tab')
      assert p.evaluate('!!document.activeElement.closest("#modal")')
     p.keyboard.press('Escape')
     for i in range(20):
      p.locator('[data-act=portalMonth]').nth(i%2).click()
     assert 'المشكوك' in p.locator('body').inner_text()
     visit('account');check('675')
     visit('plan');check('جدول النشر الحالي')
     assert 'الأصلي' in p.evaluate("async()=> (await SHAFQ.privatePlanForFrame('own')).calendar.title")
    elif role=='member':
     visit('clients');check('SK')
     p.locator('a[href^="#/mc/"]').first.click();check('Project')
     p.locator('a[href="#/crew/p"]').first.click()
     click('reloadFiles')
     check('ملفات GroupA')
     assert 'folders/old' not in p.locator('#app').inner_html()
     groups=p.locator('.rawgrp')
     assert groups.count()==9
     for i in range(9):
      links=groups.nth(i).locator('a').evaluate_all('(es)=>es.map(e=>e.href)')
      assert links==['https://drive.google.com/file/d/exampleFile%d/view'%j for j in range(i,46,9)]
     p.evaluate("SHAFQ.db().tasks.push({user_id:'u',id:'t',title:'Assigned',client_id:'c',due:month+'-12'})")
     click('cutAdd')
     assert p.evaluate('!!document.activeElement.closest("#modal")')
     p.keyboard.press('Escape')
     visit('tasks');check('مشاريع العميل')
     visit('money');check('يتجاوز');p.locator('[data-kind=pay]:visible').first.click()
     amt=p.locator('#m_amount')
     amt.fill('999999999999');assert not amt.evaluate('e=>e.validity.valid')
     p.locator('#m_kind').select_option('note')
     assert amt.is_hidden() and not amt.input_value()
    else:
     visit('client/c/plan');check('منشورات بلا تكليف مرتبط')
     p.get_by_text('منشورات بلا تكليف مرتبط',exact=False).click()
     click('assignPost')
     p.locator('#m_person').select_option('editor')
     p.locator('#m_due').fill(p.evaluate("month+'-20'"))
     p.locator('#modal [type=submit]').click()
     check('لا يتجاوز')
     p.locator('#m_due').fill(p.evaluate("month+'-12'"))
     p.locator('#modal [type=submit]').click()
     p.locator('#modal').wait_for(state='hidden')
     assert p.evaluate("db.tasks.length===1 && db.tasks[0].id===post.deliveryTaskId && post.deliveryOwner==='editor' && post.date===month+'-15'")
     click('editPost')
     assert p.locator('#modal').is_visible()
     p.keyboard.press('Escape')
     p.evaluate("data.crew_files_list.push({id:'cut1',name:'GroupA',status:'pending',kind:'cut',url:'https://example.org/cut'});location.hash='#/crew/p'")
     click('reloadFiles')
     click('cutOk');p.locator('#m_cap').fill('Caption')
     p.locator('#modal [type=submit]').click()
     p.locator('#m_post').select_option('post1')
     p.locator('#modal [type=submit]').click()
     p.wait_for_function('window.sent && sent.p_post===post.id && sent.p_date===post.date && sent.p_caption==="Caption"')
    if role=='client':
     p.evaluate("post.status='موافقة العميل';post.revision='abc';location.hash='#/'")
     click('reviewEdit')
     p.locator('#m_note').fill('Adjust')
     p.locator('#modal [type=submit]').click()
     p.wait_for_function("window.decided && !decided.p_ok && decided.p_revision==='abc'")
     p.evaluate("window.SHAFQ_SERVER.uid=()=> 'editor';db.users[0].id='u'; location.hash='#/money'")
     check('حسابك مع شفق')
     assert 'Delivered' not in p.locator('#app').inner_text()
     p.evaluate("window.SHAFQ_SERVER.uid=()=> 'u';window.SHAFQ_SERVER.rpc=async k=>k==='shafq_portal_v1'?{client:{name:'Second'},posts:[]}:[];location.hash='#/content'")
     check('خطة النشر الشهرية')
     assert 'Delivered' not in p.locator('#app').inner_text()
    assert not errors,errors
    print(width,role,'PASS')
   except Exception:
    print(errors,p.locator('body').inner_text()[:250])
    raise
   p.close()
 b.close()
