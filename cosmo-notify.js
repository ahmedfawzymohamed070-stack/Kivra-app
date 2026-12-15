/* cosmo-notify.js — إشعارات جوه التطبيق: صفحة قايمة + صوت وهزّة (شغالة والتطبيق مفتوح) */
(function () {
  'use strict';
  const getME = () => { try { return ME; } catch (e) { return null; } };
  const E = s => { try { return esc(s); } catch (e) { return String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])); } };

  const st = document.createElement('style');
  st.textContent = `
  #bell .bdot{display:none!important}
  #sp-fab{display:none!important}
  .bdot2{position:absolute;top:-4px;right:-4px;background:#c0392b;color:#fff;border-radius:99px;font-size:11px;min-width:18px;padding:0 5px;text-align:center;line-height:18px}
  #ntfp{position:fixed;inset:0;z-index:60;background:var(--bg);overflow:auto;padding-bottom:40px}
  #ntfp .ah{position:sticky;top:0;z-index:2;display:flex;justify-content:space-between;align-items:center;padding:calc(12px + env(safe-area-inset-top)) 16px 12px;background:linear-gradient(135deg,var(--p),var(--p2));color:#fff;font-size:18px}
  #ntfp .ah button{background:rgba(255,255,255,.2);color:#fff;padding:8px 14px}
  #ntfp .ab{max-width:760px;margin:0 auto;padding:16px}
  #ntfp .nbar{display:flex;gap:8px;margin-bottom:12px;flex-wrap:wrap}
  #ntfp .nbar button{padding:9px 12px;font-size:14px}
  #ntfp .nh{display:flex;justify-content:space-between;align-items:center;gap:8px}
  #ntfp .nno{background:var(--soft,#f1f7f6);color:var(--p,#1F6F6B);border-radius:99px;padding:2px 10px;font-size:13px;font-weight:700}
  #ntfp .nu{border-right:4px solid var(--p,#1F6F6B)}
  #ntfp .nm{white-space:pre-wrap;margin:6px 0}`;
  document.head.appendChild(st);

  let uid = '', list = [], ann = null, snap = null, t0 = 0, isOpen = false;
  const K = s => 'kv_ntf_' + s + '_' + uid;

  function sync() {
    const m = getME();
    const id = m ? String(m.id || m.email || 'u') : '';
    if (id === uid) return !!m;
    uid = id; list = []; ann = null; snap = null; t0 = Date.now();
    if (!m) return false;
    try { list = JSON.parse(localStorage.getItem(K('l')) || '[]'); } catch (e) { list = []; }
    try { const a = localStorage.getItem(K('a')); ann = a === null ? null : new Set(JSON.parse(a)); } catch (e) { ann = null; }
    try { const x = localStorage.getItem(K('s')); snap = x ? JSON.parse(x) : null; } catch (e) { snap = null; }
    return true;
  }
  function save() {
    try {
      localStorage.setItem(K('l'), JSON.stringify(list));
      if (ann) localStorage.setItem(K('a'), JSON.stringify([...ann].slice(-200)));
    } catch (e) { }
  }
  const unread = () => list.filter(n => !n.read).length;
  const ago = t => {
    const s = Math.max(0, (Date.now() - new Date(t).getTime()) / 1000);
    if (s < 60) return 'الآن';
    const m = Math.floor(s / 60); if (m < 60) return 'منذ ' + m + ' دقيقة';
    const h = Math.floor(m / 60); if (h < 24) return 'منذ ' + h + ' ساعة';
    return 'منذ ' + Math.floor(h / 24) + ' يوم';
  };

  /* الصوت والهزّة */
  let AC = null;
  const unlock = () => { try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === 'suspended') AC.resume(); } catch (e) { } };
  ['pointerdown', 'touchstart', 'keydown'].forEach(ev => document.addEventListener(ev, unlock, { passive: true }));
  function beep() {
    try {
      if (!AC) return;
      [[880, 0], [1175, 0.18]].forEach(([f, d]) => {
        const o = AC.createOscillator(), gn = AC.createGain(), t = AC.currentTime + d;
        o.type = 'sine'; o.frequency.value = f; o.connect(gn); gn.connect(AC.destination);
        gn.gain.setValueAtTime(0.0001, t);
        gn.gain.exponentialRampToValueAtTime(0.4, t + 0.02);
        gn.gain.exponentialRampToValueAtTime(0.0001, t + 0.3);
        o.start(t); o.stop(t + 0.32);
      });
    } catch (e) { }
  }
  function alertUser(n) {
    beep();
    try { if (navigator.vibrate) navigator.vibrate([200, 100, 200]); } catch (e) { }
    try { toast(n.title + (n.no ? ' #' + n.no : '')); } catch (e) { }
  }

  function add(n, quiet) {
    n.id = Date.now() + '-' + Math.random().toString(36).slice(2, 7);
    n.read = false;
    list.unshift(n); list = list.slice(0, 60); save(); paintBadge();
    if (!quiet) alertUser(n);
    if (isOpen) drawPanel();
  }

  /* الإعلانات والرسائل */
  async function pollAnn() {
    if (!sync()) return;
    const m = getME();
    let r; try { r = await sb.rpc('my_announcements'); } catch (e) { return; }
    if (!r || r.error || !r.data) return;
    const rows = r.data;
    if (ann === null) { ann = new Set(rows.map(a => a.id)); save(); return; }
    rows.slice().reverse().forEach(a => {
      if (ann.has(a.id)) return;
      ann.add(a.id);
      if (m.role !== 'admin') add({ title: '📢 ' + a.title, msg: a.body, at: a.created_at });
    });
    save();
  }

  /* الطلبات: بنقارن حالة كل طلب بآخر مرة */
  const PH = {
    accepted: 'تم قبول طلبك وجاري التجهيز',
    delivered: 'تم شحن طلبك',
    received: 'تم تسليم طلبك',
    rejected: 'تم رفض طلبك',
    cancelled: 'تم إلغاء الطلب'
  };
  const WH = { cancelled: 'تم إلغاء الطلب', received: 'الصيدلية استلمت الطلب' };
  let busyO = false;
  async function tickOrders() {
    if (busyO || !sync()) return;
    const m = getME();
    if (m.role !== 'warehouse' && m.role !== 'pharmacy') return;
    busyO = true;
    try {
      const r = await sb.rpc('my_orders');
      if (!r || r.error || !Array.isArray(r.data)) return;
      const first = snap === null;
      if (first) snap = {};
      r.data.forEach(o => {
        const old = snap[o.id];
        snap[o.id] = o.status;
        if (first) return;
        if (m.role === 'warehouse') {
          if (old === undefined) add({ title: '🛒 طلب جديد', msg: 'وصلك طلب جديد', no: o.order_no, at: new Date().toISOString() });
          else if (old !== o.status && WH[o.status]) add({ title: '📦 تحديث طلب', msg: WH[o.status], no: o.order_no, at: new Date().toISOString() });
        } else if (old !== undefined && old !== o.status && PH[o.status]) {
          add({ title: '📦 تحديث طلب', msg: PH[o.status], no: o.order_no, at: new Date().toISOString() });
        }
      });
      try { localStorage.setItem(K('s'), JSON.stringify(snap)); } catch (e) { }
    } catch (e) { } finally { busyO = false; }
  }

  /* الشارة على الجرس */
  function paintBadge() {
    const b = document.getElementById('bell'); if (!b) return;
    let d = b.q
