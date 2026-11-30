/* شفق: مشغّل فيديو + عارض أعمال. بدون مكتبات خارجية. */
(function () {
  'use strict';
  var ICON = {
    play: '<svg viewBox="0 0 24 24"><path d="M7 4l13 8-13 8z"/></svg>',
    pause: '<svg viewBox="0 0 24 24"><path d="M6 4h4v16H6zM14 4h4v16h-4z"/></svg>',
    vol: '<svg viewBox="0 0 24 24"><path d="M4 9v6h4l5 4V5L8 9z"/><path d="M16 8a5 5 0 010 8" fill="none" stroke="currentColor" stroke-width="2"/></svg>',
    mute: '<svg viewBox="0 0 24 24"><path d="M4 9v6h4l5 4V5L8 9z"/><path d="M16 9l5 6M21 9l-5 6" fill="none" stroke="currentColor" stroke-width="2"/></svg>',
    full: '<svg viewBox="0 0 24 24"><path d="M4 4h6v2H6v4H4zM14 4h6v6h-2V6h-4zM4 14h2v4h4v2H4zM18 14h2v6h-6v-2h4z"/></svg>',
    x: '<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg>',
    chev: '<svg viewBox="0 0 24 24"><path d="M9 5l7 7-7 7"/></svg>'
  };
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function fmt(t) { if (!isFinite(t)) t = 0; t = Math.floor(t); var m = Math.floor(t / 60), s = t % 60; return m + ':' + (s < 10 ? '0' : '') + s; }

  // ---- المشغّل ----
  function Player(host, o) {
    var self = this, v, idleT;
    host.innerHTML = '<div class="sp" tabindex="0" aria-label="مشغّل الفيديو"><video playsinline preload="metadata"></video>' +
      '<div class="sp-load"></div><button class="sp-big" type="button" aria-label="تشغيل"><span>' + ICON.play + '</span></button>' +
      '<div class="sp-err">تعذّر تشغيل الفيديو هنا.</div>' +
      '<div class="sp-c"><button type="button" class="sp-pp" aria-label="تشغيل / إيقاف">' + ICON.play + '</button><span class="sp-t">0:00 / 0:00</span>' +
      '<div class="sp-bar" role="slider" aria-label="موضع التشغيل"><i class="bb"></i><i class="bf"></i><i class="bk"></i></div>' +
      '<button type="button" class="sp-vbtn" aria-label="الصوت">' + ICON.vol + '</button><button type="button" class="sp-fs" aria-label="ملء الشاشة">' + ICON.full + '</button></div></div>';
    var root = host.firstChild; v = root.querySelector('video');
    var pp = root.querySelector('.sp-pp'), tm = root.querySelector('.sp-t'), bar = root.querySelector('.sp-bar'),
      bf = root.querySelector('.bf'), bb = root.querySelector('.bb'), bk = root.querySelector('.bk'), vb = root.querySelector('.sp-vbtn');
    v.disableRemotePlayback = true; v.setAttribute('controlslist', 'nodownload noremoteplayback');
    if (o.poster) v.poster = o.poster;
    v.src = o.src;
    function toggle() { if (v.paused) { var p = v.play(); if (p && p.catch) p.catch(function () {}); } else v.pause(); }
    function wake() { root.classList.remove('idle'); clearTimeout(idleT); idleT = setTimeout(function () { root.classList.add('idle'); }, 2500); }
    function ui() {
      var d = v.duration || 0, c = v.currentTime || 0, r = d ? c / d : 0;
      bf.style.width = bk.style.insetInlineStart = (r * 100) + '%'; bk.style.width = '3px';
      bf.style.width = (r * 100) + '%'; bk.style.insetInlineStart = (r * 100) + '%';
      if (v.buffered && v.buffered.length && d) bb.style.width = (v.buffered.end(v.buffered.length - 1) / d * 100) + '%';
      tm.textContent = fmt(c) + ' / ' + fmt(d);
      bar.setAttribute('aria-valuenow', Math.round(r * 100));
    }
    v.addEventListener('play', function () { root.classList.add('play'); pp.innerHTML = ICON.pause; wake(); });
    v.addEventListener('pause', function () { root.classList.remove('play'); pp.innerHTML = ICON.play; root.classList.remove('idle'); });
    v.addEventListener('waiting', function () { root.classList.add('wait'); });
    v.addEventListener('playing', function () { root.classList.remove('wait'); });
    v.addEventListener('canplay', function () { root.classList.remove('wait'); });
    v.addEventListener('timeupdate', ui); v.addEventListener('progress', ui); v.addEventListener('loadedmetadata', ui);
    v.addEventListener('volumechange', function () { vb.innerHTML = v.muted || v.volume === 0 ? ICON.mute : ICON.vol; });
    v.addEventListener('error', function () { if (o.onError) o.onError(self); else root.classList.add('err'); });
    root.querySelector('.sp-big').addEventListener('click', toggle);
    v.addEventListener('click', function () { toggle(); wake(); });
    pp.addEventListener('click', toggle);
    vb.addEventListener('click', function () { v.muted = !v.muted; });
    root.querySelector('.sp-fs').addEventListener('click', function () {
      var el = root;
      if (document.fullscreenElement) document.exitFullscreen(); else if (el.requestFullscreen) el.requestFullscreen(); else if (v.webkitEnterFullscreen) v.webkitEnterFullscreen();
    });
    function seekAt(x) {
      var b = bar.getBoundingClientRect(), r = (x - b.left) / b.width;
      if (getComputedStyle(root).direction === 'rtl') r = 1 - r;
      r = Math.max(0, Math.min(1, r)); if (v.duration) v.currentTime = r * v.duration;
    }
    var drag = false;
    bar.addEventListener('pointerdown', function (e) { drag = true; bar.setPointerCapture(e.pointerId); seekAt(e.clientX); });
    bar.addEventListener('pointermove', function (e) { if (drag) seekAt(e.clientX); });
    bar.addEventListener('pointerup', function () { drag = false; });
    root.addEventListener('mousemove', wake); root.addEventListener('touchstart', wake, { passive: true });
    root.addEventListener('keydown', function (e) {
      if (e.key === ' ' || e.key === 'k') { e.preventDefault(); toggle(); }
      else if (e.key === 'm') v.muted = !v.muted;
      else if (e.key === 'f') root.querySelector('.sp-fs').click();
      else if (e.key === 'ArrowLeft') { e.stopPropagation(); v.currentTime = Math.max(0, v.currentTime - 5); }
      else if (e.key === 'ArrowRight') { e.stopPropagation(); v.currentTime = Math.min(v.duration || 0, v.currentTime + 5); }
      else return;
      wake();
    });
    this.video = v; this.root = root;
    this.destroy = function () { try { v.pause(); v.removeAttribute('src'); v.load(); } catch (e) {} clearTimeout(idleT); host.innerHTML = ''; };
    this.focus = function () { root.focus({ preventScroll: true }); };
  }

  // ---- العارض ----
  var prevOv = '', box, stage, strip, title, cur = null, items = [], idx = 0, opts = {}, lastFocus = null;
  function build() {
    if (box) return;
    box = document.createElement('div'); box.className = 'sg'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); box.setAttribute('aria-label', 'عرض العمل');
    box.innerHTML = '<div class="sg-head"><b></b><button type="button" class="sg-x" aria-label="إغلاق">' + ICON.x + '</button></div>' +
      '<div class="sg-stage"><button type="button" class="sg-nav p" aria-label="السابق">' + ICON.chev + '</button><div class="sg-media" style="position:absolute;inset:0"></div><button type="button" class="sg-nav n" aria-label="التالي">' + ICON.chev + '</button></div><div class="sg-strip"></div>';
    document.body.appendChild(box);
    stage = box.querySelector('.sg-media'); strip = box.querySelector('.sg-strip'); title = box.querySelector('.sg-head b');
    box.querySelector('.sg-x').addEventListener('click', close);
    box.addEventListener('click', function (e) { if (e.target === box) close(); });
    // في RTL: السابق على اليمين، لذلك السهم الأول يُقلب بصرياً
    box.querySelector('.sg-nav.n').style.transform = 'translateY(-50%) scaleX(-1)';
    box.querySelector('.sg-nav.p').addEventListener('click', function () { go(idx - 1); });
    box.querySelector('.sg-nav.n').addEventListener('click', function () { go(idx + 1); });
    strip.addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) go(+b.getAttribute('data-i')); });
    document.addEventListener('keydown', function (e) {
      if (!box.classList.contains('open')) return;
      if (e.key === 'Escape') { e.stopImmediatePropagation(); close(); }
      else if (e.key === 'ArrowLeft') go(idx + 1); else if (e.key === 'ArrowRight') go(idx - 1);
    }, true);
    var sx = null;
    stage.addEventListener('touchstart', function (e) { sx = e.touches.length === 1 ? e.touches[0].clientX : null; }, { passive: true });
    stage.addEventListener('touchend', function (e) {
      if (sx == null) return; var dx = e.changedTouches[0].clientX - sx; sx = null;
      if (Math.abs(dx) > 70 && !e.target.closest('.sp-bar')) go(dx < 0 ? idx + 1 : idx - 1);
    });
  }
  function video(it) {
    var src = opts.videoSrc ? opts.videoSrc(it) : (it.video || '');
    return src;
  }
  function fallbackFrame(it) {
    if (!it.preview) { stage.innerHTML = '<div style="color:#ccc;padding:20px;text-align:center">تعذّر تشغيل الفيديو.</div>'; return; }
    stage.innerHTML = '<iframe src="' + esc(it.preview) + '" allow="autoplay; fullscreen" allowfullscreen title="' + esc(it.title) + '"></iframe>';
  }
  function show() {
    var it = items[idx]; if (!it) return;
    if (cur) { cur.destroy(); cur = null; }
    title.textContent = it.title || '';
    box.querySelector('.sg-nav.p').hidden = idx <= 0; box.querySelector('.sg-nav.n').hidden = idx >= items.length - 1;
    if (it.kind === 'video' && video(it)) {
      cur = new Player(stage, { src: video(it), poster: it.thumb, onError: function (p) { p.destroy(); cur = null; fallbackFrame(it); } });
      cur.video.muted = false; var pr = cur.video.play(); if (pr && pr.catch) pr.catch(function () {});
    } else if (it.kind === 'video') fallbackFrame(it);
    else stage.innerHTML = '<img src="' + esc(it.full || it.thumb) + '" alt="' + esc(it.title) + '" referrerpolicy="no-referrer">';
    Array.prototype.forEach.call(strip.children, function (b, i) { b.classList.toggle('on', i === idx); if (i === idx && b.scrollIntoView) b.scrollIntoView({ block: 'nearest', inline: 'center' }); });
  }
  function go(i) { if (i < 0 || i >= items.length) return; idx = i; show(); }
  function open(list, i, o) {
    build(); items = list; idx = i || 0; opts = o || {}; lastFocus = document.activeElement;
    strip.innerHTML = items.length > 1 ? items.map(function (it, k) {
      return '<button type="button" data-i="' + k + '" aria-label="' + esc(it.title || ('عمل ' + (k + 1))) + '"><img src="' + esc(it.thumb || '') + '" alt="" loading="lazy" referrerpolicy="no-referrer">' + (it.kind === 'video' ? '<i>' + ICON.play + '</i>' : '') + '</button>';
    }).join('') : '';
    strip.style.display = items.length > 1 ? '' : 'none';
    if (!box.classList.contains('open')) prevOv = document.body.style.overflow;
    box.classList.add('open'); document.body.style.overflow = 'hidden'; show();
  }
  function close() {
    if (!box) return;
    if (cur) { cur.destroy(); cur = null; }
    stage.innerHTML = ''; box.classList.remove('open'); document.body.style.overflow = prevOv;
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }
  window.ShafqGallery = { open: open, close: close, Player: Player, isOpen: function () { return !!box && box.classList.contains('open'); } };
})();
