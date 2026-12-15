(function () {
  'use strict';
  const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
  const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
  const services={
    social:['Social media management','Content planning, publishing and monthly reports.','We plan your content each month, design and publish posts, manage comments and messages, and report on how the content performed.'],
    video:['Video production and editing','Reels, ads, YouTube episodes and podcasts.','We film and edit videos to suit your brand and audience, including short-form videos, ads, YouTube episodes and podcasts.'],
    aerial:['Drone filming','Aerial footage of projects and events.','We capture high-resolution aerial footage for projects, properties and events.'],
    events:['Conference and exhibition coverage','Photography, video and ready-to-publish content.','We cover conferences and exhibitions with photos and video, and prepare content to publish within days.'],
    wedding:['Weddings and occasions','Photography and video for your special day.','We capture your wedding or special occasion in photos and video.'],
    digital:['Digital solutions','Websites, apps, management systems and chatbots.','We build websites, mobile apps, management tools and automated reply bots to suit your business.']
  };
  const nav=$('#nav'), burger=$('#burger'), menu=$('#mmenu');
  const closeMenu=()=>{menu.classList.remove('open');burger.setAttribute('aria-expanded','false');};
  burger.setAttribute('aria-controls','mmenu');
  burger.addEventListener('click',()=>burger.setAttribute('aria-expanded',String(menu.classList.toggle('open'))));
  $$('#mmenu a').forEach(a=>a.addEventListener('click',closeMenu));
  function scrollNav(){nav.classList.toggle('s',scrollY>20);} addEventListener('scroll',scrollNav,{passive:true});scrollNav();
  const about=$('.about-toggle');
  about.addEventListener('click',()=>{const on=about.getAttribute('aria-expanded')!=='true';about.setAttribute('aria-expanded',String(on));$('#about-detail').classList.toggle('expanded',on);$('span',about).textContent=on?'Read less':'Read more';});
  $$('.rule-toggle').forEach((b,i)=>{const detail=b.closest('.card').querySelector('.d');detail.id='rule-en-'+(i+1);b.setAttribute('aria-controls',detail.id);b.addEventListener('click',()=>b.setAttribute('aria-expanded',String(b.closest('.card').classList.toggle('expanded'))));});
  $('#yr').textContent=new Date().getFullYear();
  const icons={social:'<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/>',video:'<rect x="3" y="6" width="13" height="12" rx="2"/><path d="M16 10l5-3v10l-5-3"/>',aerial:'<circle cx="6" cy="6" r="2.5"/><circle cx="18" cy="6" r="2.5"/><circle cx="6" cy="18" r="2.5"/><circle cx="18" cy="18" r="2.5"/><rect x="9" y="9" width="6" height="6" rx="1.5"/>',events:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',wedding:'<circle cx="9" cy="14" r="5"/><circle cx="15" cy="14" r="5"/><path d="M10 4l2 3 2-3"/>',digital:'<path d="M8 8l-5 4 5 4M16 8l5 4-5 4M14 5l-4 14"/>'};
  $('#svc').innerHTML=Object.entries(services).map(([id,[name,desc]])=>`<button class="card hov rv in" type="button" data-svc="${id}"><div class="ico"><svg viewBox="0 0 24 24" aria-hidden="true">${icons[id]}</svg></div><div class="t">${esc(name)}</div><div class="d">${esc(desc)}</div><span class="more">Details →</span></button>`).join('');
  const modal=$('#modal'), light=$('#lb'), lightBody=$('#lbin');let serviceFocus,mediaFocus;
  const mediaPath=p=>/^(?:media|assets)\/[\w./-]+$/.test(p||'')&&!p.includes('..')?'/'+p:'';
  const driveId=id=>/^[\w-]{10,80}$/.test(id||'')?id:'';
  const thumb=(id,w)=>`https://drive.google.com/thumbnail?id=${id}&sz=w${w}`;
  let works=[];
  function mediaCard(w){const title=esc(w.title), preview=w.drive?thumb(w.drive,900):w.image;return `<button class="witem en-media" data-work-id="${w.index}" type="button" aria-label="${title||'View project'}">${preview?`<img src="${preview}" alt="" loading="lazy" referrerpolicy="no-referrer">`:`<video src="${w.video}#t=0.5" muted playsinline preload="metadata" aria-hidden="true"></video>`}${w.kind==='video'?'<span class="play" aria-hidden="true">▶</span>':''}${title?`<span class="cap" dir="auto">${title}</span>`:''}</button>`;}
  function drawWorks(cat=''){$('#wgrid').innerHTML=works.filter(w=>!cat||w.service===cat).map(mediaCard).join('');}
  function readyWorks(){if(!works.length)return;works.forEach((w,i)=>w.index=i);$('#work').hidden=false;$$('[data-work-link]').forEach(a=>a.hidden=false);const cta=$('[data-alt-work]');cta.href='#work';cta.textContent='See our work';
    const cats=[...new Set(works.map(w=>w.service).filter(c=>Object.hasOwn(services,c)))];$('#filters').innerHTML=[['','All work'],...cats.map(c=>[c,services[c][0]])].map(([k,n],i)=>`<button type="button" data-cat="${k}" aria-pressed="${!i}" class="${i?'':'on'}">${esc(n)}</button>`).join('');drawWorks();}
  $('#filters').addEventListener('click',e=>{const b=e.target.closest('button[data-cat]');if(!b)return;$$('#filters button').forEach(x=>{x.classList.toggle('on',x===b);x.setAttribute('aria-pressed',String(x===b));});drawWorks(b.dataset.cat);});
  fetch('/content.json',{cache:'no-cache'}).then(r=>r.ok?r.json():{}).then(async d=>{
    for(const v of Array.isArray(d?.works)?d.works:[]){if(!v)continue;const image=mediaPath(v.image),video=mediaPath(v.video);if(image||video)works.push({title:String(v.title||'').slice(0,80),service:v.service,image,video,kind:video?'video':'image'});}
    if(typeof d?.drive==='string'&&/^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/.test(d.drive)){
      try{const r=await fetch(d.drive); const j=r.ok?await r.json():{};for(const v of Array.isArray(j.works)?j.works:[]){if(!v)continue;const drive=driveId(v.id);if(drive&&Object.hasOwn(services,v.service)&&['image','video'].includes(v.kind))works.push({title:String(v.title||'').slice(0,80),service:v.service,drive,kind:v.kind});}}catch(_){}
    }
  }).catch(()=>{}).finally(readyWorks);
  function hideMedia(){light.classList.remove('open');lightBody.replaceChildren();if(!modal.classList.contains('open'))document.body.style.overflow='';mediaFocus?.focus();}
  function showMedia(w){if(!w)return;mediaFocus=document.activeElement;const title=w.title||'Shafq Media project';let el;
    if(w.kind==='video'&&w.drive){el=document.createElement('iframe');el.className='dv';el.src=`https://drive.google.com/file/d/${w.drive}/preview`;el.title=title;el.allow='autoplay; fullscreen';el.allowFullscreen=true;}
    else if(w.video){el=document.createElement('video');el.src=w.video;el.controls=true;el.playsInline=true;}
    else {el=document.createElement('img');el.src=w.drive?thumb(w.drive,2000):w.image;el.alt=title;el.referrerPolicy='no-referrer';}
    lightBody.replaceChildren(el);light.classList.add('open');document.body.style.overflow='hidden';$('#lbclose').focus();}
  function hideService(){modal.classList.remove('open');document.body.style.overflow='';serviceFocus?.focus();}
  $('#svc').addEventListener('click',e=>{const b=e.target.closest('button[data-svc]');if(!b)return;serviceFocus=b;const k=b.dataset.svc;const [title,,desc]=services[k];$('#mtitle').textContent=title;$('#mdesc').textContent=desc;
    const mine=works.filter(w=>w.service===k);$('#mgal').innerHTML=mine.length?`<div class="gal">${mine.map(mediaCard).join('')}</div>`:'<p class="empty">Contact us if you’d like to see examples.</p>';
    $('#mwa').href='#contact';modal.classList.add('open');document.body.style.overflow='hidden';$('#mclose').focus();});
  document.addEventListener('click',e=>{const b=e.target.closest('[data-work-id]');if(b)showMedia(works[Number(b.dataset.workId)]);});
  $('#mclose').addEventListener('click',hideService); $('#mwa').addEventListener('click',hideService);$('#lbclose').addEventListener('click',hideMedia);
  modal.addEventListener('click',e=>{if(e.target===modal)hideService();});light.addEventListener('click',e=>{if(e.target===light)hideMedia();});
  document.addEventListener('keydown',e=>{if(e.key==='Escape'){if(light.classList.contains('open'))hideMedia();else if(modal.classList.contains('open'))hideService();else closeMenu();}});
  const names={1:'Monthly',3:'3 months',6:'6 months',12:'Annual'};
  const plans=[['starter','Starter','For brands getting started.',['Manage one account','4 reels per month','8 posts per month','Monthly performance report']],['growth','Growth','For brands ready to grow.',['8 reels per month','12 posts per month','4 carousel posts per month','4 Friday posts','Monthly content plan','Monthly performance report']],['full','Full service','For brands that want ongoing coverage.',['Everything in Growth','Monthly aerial filming','Event and exhibition coverage','Paid ad management','Monthly performance review meeting']]];
  const shared=window.SHAFQ_PUBLIC_PLANS;let term=shared.terms[0];
  const money=n=>new Intl.NumberFormat('en-US',{style:'currency',currency:'USD',maximumFractionDigits:0}).format(n);
  function drawPlans(){
    $('#toggle').innerHTML=shared.terms.map(t=>`<button type="button" role="tab" data-term="${t.id}" class="${t===term?'on':''}" aria-selected="${t===term}" aria-controls="plans">${names[t.id]}${t.off?`<small>−${t.off}%</small>`:''}</button>`).join('');
    $('#plans').innerHTML=plans.map(([key,name,desc,items])=>{const monthly=Math.floor(shared.prices[key]*(100-term.off)/100);return `<article class="card hov plan ${key==='growth'?'feat':''}">${key==='growth'?'<span class="badge">Most popular</span>':''}<h3 class="t">${esc(name)}</h3><p class="d">${esc(desc)}</p><div class="pr"><b>${money(monthly)}</b><i> per month</i></div><p class="tot">${term.id===1?'Billed monthly':`${money(monthly*term.id)} total for ${term.id} months`}</p><ul>${items.map(i=>`<li><span aria-hidden="true">✓</span><span>${esc(i)}</span></li>`).join('')}</ul><a class="btn ${key==='growth'?'btn-p':'btn-o'}" href="#contact">Ask about this plan</a></article>`;}).join('');
  }
  $('#toggle').addEventListener('click',e=>{const b=e.target.closest('[data-term]');if(!b)return;const id=Number(b.dataset.term);term=shared.terms.find(t=>t.id===id)||term;drawPlans();$(`[data-term="${id}"]`).focus();});drawPlans();
})();
