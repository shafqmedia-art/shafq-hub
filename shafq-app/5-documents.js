/* Private document renderer. Source art in doc-assets has no data. */
(function () {
  'use strict';
  function image(file) { return new Promise(function (ok, no) { var i = new Image(); i.onload = function () { ok(i); }; i.onerror = no; i.src = file === 'doc-assets/RCV.png' ? '15-RCV.png' : file; }); }
  function font() { return Promise.all([document.fonts.load('400 26px Cairo'), document.fonts.load('700 26px Cairo')]); }
  function canvas(i) { var c = document.createElement('canvas'); c.width = i.width; c.height = i.height; c.getContext('2d').drawImage(i,0,0); return c; }
  function txt(ctx,t,x,y,w,size,weight,dir,align,min) {
    if (!t) return; t = String(t); ctx.fillStyle='#262622'; ctx.direction=dir||'rtl';ctx.textAlign=align||'right';ctx.textBaseline='alphabetic';
    do { ctx.font=(weight||400)+' '+size+'px Cairo,sans-serif'; if(ctx.measureText(t).width<=w) { ctx.fillText(t,x,y); return; } } while(--size>=(min||14));
    throw new Error('نص أطول من المساحة المتاحة في القالب. اختصر النص وجرّب مرة ثانية.');
  }
  function moneyWords(v,cur) {
    var unit=['','واحد','اثنان','ثلاثة','أربعة','خمسة','ستة','سبعة','ثمانية','تسعة'];
    var tens=['','','عشرون','ثلاثون','أربعون','خمسون','ستون','سبعون','ثمانون','تسعون'];
    var hundreds=['','مئة','مئتان','ثلاثمئة','أربعمئة','خمسمئة','ستمئة','سبعمئة','ثمانمئة','تسعمئة'];
    function segment(n){ var h=hundreds[Math.floor(n/100)],m=n%100,u=m%10; var y=m<10?unit[m]:m===10?'عشرة':m===11?'أحد عشر':m===12?'اثنا عشر':m<20?unit[u]+' عشر':[unit[u],tens[Math.floor(m/10)]].filter(Boolean).join(' و');return [h,y].filter(Boolean).join(' و'); }
    function number(n){ var parts=[],g=0,labels=[[],['ألف','ألفان','آلاف'],['مليون','مليونان','ملايين'],['مليار','ملياران','مليارات'],['تريليون','تريليونان','تريليونات']];while(n&&g<labels.length){var k=n%1000;if(k)parts.unshift(g===0?segment(k):k<3?labels[g][k-1]:segment(k)+' '+labels[g][k<11?2:0]);n=Math.floor(n/1000);g++;}return parts.join(' و')||'صفر';}
    var value=Number(v);if(!Number.isFinite(value)||value<=0||value>=1e15) throw new Error('تعذرت كتابة قيمة المبلغ.');
    var [whole,fraction]=value.toLocaleString('en-US',{useGrouping:false,maximumFractionDigits:20}).split('.');
    var full=Number(whole), tail=full%100, usd=cur==='USD';
    var singular=usd?'دولار أمريكي':'ليرة سورية', plural=usd?'دولارات أمريكية':'ليرات سورية', dual=usd?'دولاران أمريكيان':'ليرتان سوريتان';
    if(fraction){
      var digits=['صفر','واحد','اثنان','ثلاثة','أربعة','خمسة','ستة','سبعة','ثمانية','تسعة'];
      return number(full)+' فاصلة '+Array.from(fraction,function(c){return digits[Number(c)];}).join(' ')+' '+singular;
    }
    if(full===1) return singular+(usd?' واحد':' واحدة');
    if(full===2) return dual;
    if(full===200) return (usd?'مئتا دولار أمريكي':'مئتا ليرة سورية');
    if(tail===1&&full>100) return number(full-1)+' و'+singular+(usd?' واحد':' واحدة');
    if(tail===2&&full>100) return number(full-2)+' و'+dual;
    var spoken=number(full);
    if(!usd&&tail>=3&&tail<=19){
      var feminine={3:'ثلاث',4:'أربع',5:'خمس',6:'ست',7:'سبع',8:'ثماني',9:'تسع',10:'عشر',11:'إحدى عشرة',12:'اثنتا عشرة'};
      var f=tail<13?feminine[tail]:feminine[tail%10]+' عشرة';
      spoken=(full>tail?number(full-tail)+' و':'')+f;
    }
    return spoken+' '+(tail>=3&&tail<=10?plural:singular);

  }
  function receipt(r) { return Promise.all([font(),image('doc-assets/RCV.png')]).then(function(a){
    var c=canvas(a[1]),q=c.getContext('2d');q.save();q.scale(c.width/1431,c.height/803);
    var put=function(t,x,y,w,s,dir,align){txt(q,t,x,y,w,s,700,dir,align);};
    q.fillStyle='#fff';q.fillRect(363,37,104,45);q.fillRect(345,94,180,39);q.fillStyle='#f8f8f6';q.fillRect(22,66,232,36);
    txt(q,r.no,365,69,104,26,700,'ltr','left',10);put(r.no,25,92,228,25,'ltr','left');put(r.date,348,123,177,23,'ltr','left');
    put(r.party,1122,208,762,25);put(r.company,1186,267,363,23);put(r.phone,622,267,263,21,'ltr','right');
    q.fillStyle='#121211';q.font='900 27px Cairo';q.direction='rtl';q.textAlign='right';q.fillText('وذلك عن',1388,330);
    q.strokeStyle='#9f9f94';q.setLineDash([2,3]);q.beginPath();q.moveTo(352,361);q.lineTo(1250,361);q.stroke();q.setLineDash([]);
    put(r.purpose,1248,350,888,24); put(r.installment,1187,434,390,22);
    if(r.method==='cash'||r.method==='transfer'){q.fillStyle='#181815';q.beginPath();q.arc(r.method==='cash'?535:435,428,6,0,Math.PI*2);q.fill();}
    var money=String(Number(r.amount).toLocaleString('en-US',{maximumFractionDigits:6}))+(r.cur==='USD'?' USD':' SYP');
    put(money,1365,544,326,29,'ltr','right');put(moneyWords(r.amount,r.cur),939,544,551,22);
    put(r.date,274,168,245,19,'ltr','right');put(r.party,277,239,247,20);put(r.purpose,277,309,248,19);put(r.installment,277,379,247,19);put(money,277,452,247,20,'ltr','right');
    put(r.recipient,277,558,246,23);put(r.recipient,1328,665,370,24);q.restore();return c;
  }); }
  function wrap(ctx,t,w){var lines=[],line='';t.split(/\s+/).forEach(function(word){var next=line?line+' '+word:word;if(line&&ctx.measureText(next).width>w){lines.push(line);line=word;}else line=next;});if(line)lines.push(line);return lines;}
  function contract(kind,data,template) {
    if(!template||!Array.isArray(template.layout)||template.layout.length!==2||!Array.isArray(template.pages)||template.pages.length!==2)return Promise.reject(new Error('قالب العقد غير متاح.'));
    function page(encoded){return new Promise(function(ok,no){
      if(typeof encoded!=='string'||!(/^[A-Za-z0-9+/]+={0,2}$/).test(encoded))return no(new Error('تعذر تحميل صفحة العقد.'));
      var bytes=Uint8Array.from(atob(encoded),function(c){return c.charCodeAt(0);});
      var url=URL.createObjectURL(new Blob([bytes],{type:'image/png'})), i=new Image();
      i.onload=function(){URL.revokeObjectURL(url);ok(i);}; i.onerror=function(){URL.revokeObjectURL(url);no(new Error('تعذر تحميل صفحة العقد.'));};i.src=url;
    });}
    return Promise.all([font(),page(template.pages[0]),page(template.pages[1])]).then(function (parts){return parts.slice(1).map(function(im,i){
      var c=canvas(im),q=c.getContext('2d');q.direction='rtl';q.textAlign='right';q.textBaseline='alphabetic';
      template.layout[i].forEach(function(r){
        var t=r.lines.join(' ').replace(/([\u0621-\u064a]) ([\u064b-\u065f])/g,'$1$2').replace(/\{([a-z_]+)\}/g,function(_,k){var v=String(data[k]||'');return (/^[\d%+./-]+$/.test(v)?'\u2066'+v+'\u2069':v);});
        var inCard=i===0&&r.y0>350&&r.y0<650, right=r.x1, left=inCard?112:82;
        var h=r.y1-r.y0, y=r.y0, s=26, lines, w=right-left;
        do{q.font='400 '+s+'px Cairo,sans-serif';lines=wrap(q,t,w);if(lines.length<=1+(h>42?1:0)&&lines.every(function(l){return q.measureText(l).width<=w;}))break;}while(--s>=17);
        if(s<17) throw new Error('نص طويل في العقد. اختصر الحقل وجرّب مرة ثانية.');
        // Preserve the rest of each source page and every non-variable clause.
        var bg=inCard?q.getImageData(100,Math.round(y+10),1,1).data:null;
        q.fillStyle=bg?'rgb('+bg[0]+','+bg[1]+','+bg[2]+')':'#fff'; q.fillRect(left-11,y-10,right-left+23,h+23);
        q.fillStyle='#444441';lines.forEach(function(l,j){q.fillText(l,right,y+25+j*(h>42?46:27));});
      });
      if(!i){q.fillStyle='#fff';q.fillRect(80,99,270,54);q.fillRect(952,154,238,42);txt(q,data.date,84,141,260,24,400,'ltr','left');txt(q,data.reference,1184,183,232,25,700,'ltr','right');}
      return c;
    });});
  }
  function pdf(canvases,w,h) { if(Array.isArray(w)){var sizes=w;} else {var sizes=canvases.map(function(){return [w,h];});}
    return Promise.all(canvases.map(function(c){return new Promise(function(ok,no){c.toBlob(function(b){if(!b)return no(new Error('تعذّر إنشاء PDF'));b.arrayBuffer().then(ok,no);},'image/jpeg',0.91);});})).then(function(bytes){
      var enc=new TextEncoder(),parts=[],offsets=[0],len=0;function add(s){var u=typeof s==='string'?enc.encode(s):new Uint8Array(s);parts.push(u);len+=u.length;}
      function obj(n,s){offsets[n]=len;add(n+' 0 obj\n'+s);} add('%PDF-1.4\n');obj(1,'<< /Type /Catalog /Pages 2 0 R >>\nendobj\n');obj(2,'<< /Type /Pages /Count '+canvases.length+' /Kids ['+canvases.map(function(_,i){return (3+i*3)+' 0 R';}).join(' ')+'] >>\nendobj\n');
      canvases.forEach(function(c,i){var w=sizes[i][0],h=sizes[i][1],n=3+3*i, dw=Math.min(w,h*c.width/c.height),dh=dw*c.height/c.width,x=(w-dw)/2,y=(h-dh)/2;obj(n,'<< /Type /Page /Parent 2 0 R /MediaBox [0 0 '+w+' '+h+'] /Resources << /XObject << /I '+(n+1)+' 0 R >> >> /Contents '+(n+2)+' 0 R >>\nendobj\n');obj(n+1,'<< /Type /XObject /Subtype /Image /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Width '+c.width+' /Height '+c.height+' /Length '+bytes[i].byteLength+' >>\nstream\n');add(bytes[i]);add('\nendstream\nendobj\n');var cm='q '+dw+' 0 0 '+dh+' '+x+' '+y+' cm /I Do Q';obj(n+2,'<< /Length '+cm.length+' >>\nstream\n'+cm+'\nendstream\nendobj\n');});
      var end=len;add('xref\n0 '+offsets.length+'\n0000000000 65535 f \n');offsets.slice(1).forEach(function(o){add(String(o).padStart(10,'0')+' 00000 n \n');}); add('trailer\n<< /Root 1 0 R /Size '+offsets.length+' >>\nstartxref\n'+end+'\n%%EOF\n');return new Blob(parts,{type:'application/pdf'});
    });
  }

  /* Outgoing payment voucher (PAY). Two approved variants: recipient 210x105mm and internal A5 with stub. */
  function voucher(r) {
    var W=2480, INK='#171715', GRAY='#8b8b84', RULE='#b9b9ae', LIME='#e6fdb1', LIME_D='#a3d228', STUB='#f8f8f6', M=120;
    var logoB = new Promise(function (ok,no) { var i = new Image(); i.onload = function () { ok(i); }; i.onerror = function () { no(new Error('تعذّر تحميل شعار شفق.')); }; i.src = 'icons/logo-black.png'; });
    function mk(h) { var c = document.createElement('canvas'); c.width = W; c.height = h; var q = c.getContext('2d'); q.fillStyle = '#fff'; q.fillRect(0, 0, W, h); return [c, q]; }
    function T(q,t,x,y,size,col,dir,align,middle){ q.font='700 '+size+'px Cairo,sans-serif'; q.fillStyle=col; q.direction=dir||'rtl'; q.textAlign=align||'right'; q.textBaseline=middle?'middle':'alphabetic'; q.fillText(t,x,y); }
    function fit(q,t,x,y,w,size,col,dir,align){ t=String(t||''); q.direction=dir||'rtl'; q.textAlign=align||'right'; q.textBaseline='alphabetic'; do { q.font='700 '+size+'px Cairo,sans-serif'; if(q.measureText(t).width<=w){ q.fillStyle=col; q.fillText(t,x,y); return; } } while(--size>=16); throw new Error('نص أطول من المساحة المتاحة في القالب. اختصر النص وجرّب مرة ثانية.'); }
    function dots(q,x0,x1,y){ q.strokeStyle=RULE; q.lineWidth=3; for(var x=x0;x<x1;x+=11){ q.beginPath(); q.moveTo(x,y); q.lineTo(Math.min(x+5,x1),y); q.stroke(); } }
    function vdots(q,x,y0,y1){ q.strokeStyle=RULE; q.lineWidth=3; for(var y=y0;y<y1;y+=11){ q.beginPath(); q.moveTo(x,y); q.lineTo(x,Math.min(y+5,y1)); q.stroke(); } }
    function rr(q,x0,y0,x1,y1,rad,fill,stroke){ q.beginPath(); if(q.roundRect) q.roundRect(x0,y0,x1-x0,y1-y0,rad); else q.rect(x0,y0,x1-x0,y1-y0); if(fill){ q.fillStyle=fill; q.fill(); } if(stroke){ q.strokeStyle=stroke; q.lineWidth=3; q.stroke(); } }
    function lw(q,label,size){ q.font='700 '+size+'px Cairo,sans-serif'; q.direction='rtl'; return q.measureText(label).width; }
    function iso(t){ return '\u2066'+t+'\u2069'; }
    function greg(ds){ var p=String(ds||'').split('-'); return p.length===3 ? p[2]+'/'+p[1]+'/'+p[0] : String(ds||''); }
    function dates(r){
      var stamp=new Date(r.date+'T12:00:00Z');
      if(!/^\d{4}-\d{2}-\d{2}$/.test(r.date)||!Number.isFinite(stamp.getTime())||stamp.toISOString().slice(0,10)!==r.date) throw new Error('تاريخ الحركة غير صالح.');
      var f=new Intl.DateTimeFormat('en-GB-u-ca-islamic-umalqura-nu-latn',{day:'2-digit',month:'2-digit',year:'numeric',timeZone:'UTC'});
      if(f.resolvedOptions().calendar!=='islamic-umalqura') throw new Error('تقويم أم القرى غير متاح على الجهاز.');
      var parts={}; f.formatToParts(stamp).forEach(function(p){parts[p.type]=p.value;});
      var g=greg(r.date), hj=[parts.day,parts.month,parts.year].join('/');
      return {line:iso(g)+' م الموافق '+iso(hj)+' هـ',g:iso(g)+' م',h:iso(hj)+' هـ'};
    }
    function moneyNum(r){ var n=Number(r.amount); if(!Number.isFinite(n)||n<=0) throw new Error('مبلغ غير صالح.'); return String(n.toLocaleString('en-US',{maximumFractionDigits:20}))+(r.cur==='USD'?' USD':' SYP'); }
    function snug(q,title,tx,ty,tsize,ssize){ T(q,title,tx,ty,tsize,INK); q.font='700 '+tsize+'px Cairo,sans-serif'; var dd=q.measureText(title).actualBoundingBoxDescent||Math.round(tsize*0.28); q.font='700 '+ssize+'px Cairo,sans-serif'; var asc=q.measureText('PAYMENT VOUCHER').actualBoundingBoxAscent||Math.round(ssize*1.3); T(q,'PAYMENT VOUCHER',tx,ty+dd+10+asc,ssize,GRAY,'ltr','right'); }
    function logoAt(q,img,h,rx,ty){ if(!img) return 0; var w=Math.round(h*img.width/img.height); q.drawImage(img,rx-w,ty,w,h); return w; }
    function sealAt(q,img,h,cx,cy){ if(!img) return; var w=Math.round(h*img.width/img.height); q.drawImage(img,cx-w/2,cy-h/2,w,h); }
    function sigs(q,cx1,cx2,by){ [[cx1,'توقيع المستلم'],[cx2,'توقيع المحاسب']].forEach(function(s){ var cx=s[0],x0=cx-220,x1=cx+220; T(q,s[1],cx,by,34,INK,'rtl','center'); q.strokeStyle=INK; q.lineWidth=3; q.beginPath(); q.moveTo(x0,by+42); q.lineTo(x1,by+42); q.stroke(); T(q,'الاسم',x1,by+78,22,GRAY); dots(q,x0,x1-64,by+94); }); }
    return Promise.all([font(),logoB]).then(function(res){
      var img=res[1], d=dates(r), mny=moneyNum(r), words=moneyWords(r.amount,r.cur);
      /* Recipient variant: 210x105mm, no stub, one amount line, contact footer. */
      var R=mk(1240), q=R[1], H=1240;
      var lw2=logoAt(q,img,90,W-M,140);
      snug(q,'وصل دفع',W-M-lw2-30,200,80,30);
      T(q,'رقم الوصل',M,142,27,INK,'rtl','left');
      rr(q,M,159,M+270,262,16,null,INK);
      fit(q,r.no,M+135,225,238,53,INK,'ltr','center');
      rr(q,M,318,360,330,6,LIME_D); rr(q,360,321,W-M,327,3,INK);
      function rowR(y,label,value){ var w=lw(q,label,40); T(q,label,W-M,y,40,INK); dots(q,M,W-M-w-50,y+32); fit(q,value,W-M-w-66,y+4,W-M-w-66-M-20,34,INK); }
      rowR(392,'دُفع إلى',r.party); rowR(480,'الصفة',r.role||''); rowR(568,'وذلك عن',r.purpose); rowR(656,'التاريخ',d.line);
      rr(q,M,707,W-M,872,26,LIME);
      T(q,'المبلغ',W-M-44,802,40,INK);
      var x=W-M-44-lw(q,'المبلغ',40)-60;
      q.font='700 42px Cairo,sans-serif'; q.direction='ltr'; var mnyw=q.measureText(mny).width;
      T(q,mny,x,802,42,INK,'ltr','right'); x-=mnyw+54;
      q.strokeStyle='#8aa74d'; q.lineWidth=2; q.beginPath(); q.moveTo(x+23,767); q.lineTo(x+23,814); q.stroke();
      fit(q,words,x,802,x-M-30,38,INK);
      sigs(q,690,1790,946); sealAt(q,img,100,1240,990);
      q.fillStyle=INK; q.fillRect(0,H-170,W,170);
      [[M+165,'@shafq.media'],[810,'shafqmedia.com'],[1495,'+966563079286'],[W-M-170,'0943548795']].forEach(function(c){ T(q,c[1],c[0],H-85,29,'#fff','ltr','center',true); });
      q.strokeStyle='#688145'; q.lineWidth=2; [550,1130,1840].forEach(function(x){ q.beginPath(); q.moveTo(x,H-105); q.lineTo(x,H-65); q.stroke(); });
      /* Internal variant: A5 landscape with left stub and attachment footer. */
      var I=mk(1748), q=I[1], H=1748;
      q.fillStyle=STUB; q.fillRect(0,0,660,H); vdots(q,660,M,H-200);
      T(q,'كعب الوصل',M,185,44,INK,'rtl','left');
      var lgw0=logoAt(q,img,78,610,150);
      T(q,String(r.no||''),M,255,40,INK,'ltr','left');
      var stubRows=[['التاريخ',[d.g,d.h]],['اسم المستلم',[r.party]],['الصفة',[r.role||'']],['وذلك عن',[r.purpose]],['المبلغ',[mny]],['المحاسب',['']]];
      var y=400;
      stubRows.forEach(function(rw){ T(q,rw[0],610,y,24,GRAY); var yy=y+42; rw[1].forEach(function(v,vi){ if(v&&vi<2){ fit(q,v,610,yy,490,28,INK,rw[0]==='المبلغ'?'ltr':'rtl'); } yy+=40; }); dots(q,M,610,Math.max(yy,y+86)+18); y=Math.max(yy,y+86)+92; });
      var lw3=logoAt(q,img,118,W-M,150);
      snug(q,'وصل دفع',W-M-lw3-30,225,92,34);
      rr(q,720,150,1090,258,16,null,INK);
      T(q,'رقم الوصل',1060,193,28,GRAY); fit(q,r.no,905,237,310,42,INK,'ltr','center');
      rr(q,720,392,960,404,6,LIME_D); rr(q,960,395,W-M,401,3,INK);
      function rowI(y,label,value){ var w=lw(q,label,40); T(q,label,W-M,y,40,INK); dots(q,720,W-M-w-50,y+32); fit(q,value,W-M-w-66,y+4,W-M-w-66-740,34,INK); }
      rowI(500,'دُفع إلى',r.party); rowI(645,'الصفة',r.role||''); rowI(790,'وذلك عن',r.purpose); rowI(935,'التاريخ',d.line);
      rr(q,720,1060,1495,1250,26,'#fff','#d9d9d4');
      T(q,'المبلغ كتابةً',1451,1110,40,INK); fit(q,words,1451,1172,1451-768,34,INK); dots(q,748,1451,1216);
      rr(q,1585,1060,W-M,1250,26,LIME);
      T(q,'المبلغ رقماً',W-M-44,1110,40,INK); fit(q,mny,W-M-44,1172,W-M-44-1633,34,INK,'ltr','right'); dots(q,1613,W-M-44,1216);
      sigs(q,1075,1985,1370); sealAt(q,img,120,1530,1385);
      q.fillStyle=INK; q.fillRect(0,H-192,W,192);
      T(q,'يُرفق مع عقد الفريلانس أو وصل استلام المواد',W-M,H-136,26,'#fff'); T(q,'@shafq.media',M,H-136,26,'#fff','ltr','left');
      return [R[0],I[0]];
    });
  }
  window.SHAFQ_DOCS={voucher:voucher,receipt:receipt,contract:contract,pdf:pdf};
})();
