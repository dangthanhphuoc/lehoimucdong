/* Shared helpers, site header/footer, page pager and the floating bilingual chatbot. */
{
const MD = window.MD;
const PAGES = [
  ['index.html', 'Trang chủ'],
  ['nguon-goc.html', 'Nguồn gốc'],
  ['nghi-le.html', 'Nghi lễ'],
  ['phan-hoi.html', 'Phần hội'],
  ['ban-do.html', 'Bản đồ'],
  ['thu-vien.html', 'Thư viện'],
  ['thu-tai.html', 'Thử tài'],
  ['tu-dien.html', 'Từ điển'],
  ['goc-hoc-tap.html', 'Góc học tập'],
  ['nguon.html', 'Nguồn'],
  ['ve-du-an.html', 'Về dự án']
];
const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const refs = a => a.map(n => `<a href="${MD.S[n - 1][1]}" target="_blank" rel="noopener" title="${esc(MD.S[n - 1][0])}">[${n}]</a>`).join('');
const fold = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').toLowerCase();
let store = {};
try { store = JSON.parse(localStorage.getItem('mucdong') || '{}'); } catch (e) { /* storage unavailable */ }
const save = () => { try { localStorage.setItem('mucdong', JSON.stringify(store)); } catch (e) { /* ignore */ } };
const viVoice = () => { try { return speechSynthesis.getVoices().find(v => /^vi/i.test(v.lang)); } catch (e) { return null; } };
function speak(text, msgEl, lang) {
  try {
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = lang || 'vi-VN';
    const v = lang ? null : viVoice();
    if (v) u.voice = v;
    else if (!lang && msgEl) msgEl.textContent = 'Máy này chưa có giọng đọc tiếng Việt nên có thể đọc sai dấu. Hãy thu âm giọng của nhóm.';
    speechSynthesis.speak(u);
  } catch (e) { if (msgEl) msgEl.textContent = 'Trình duyệt không hỗ trợ đọc tự động.'; }
}
const pad = n => String(n).padStart(2, '0');
const today = () => { const d = new Date(); return pad(d.getDate()) + '/' + pad(d.getMonth() + 1) + '/' + d.getFullYear(); };

/* ---------- header, footer, pager ---------- */
const here = (location.pathname.split('/').pop() || 'index.html');
const logo = '<svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="19" fill="#f2c94c"/><line x1="13" y1="8" x2="13" y2="33" stroke="#4a3426" stroke-width="2.6"/><path d="M13 8 H30 L26 13.5 L30 19 H13Z" fill="#c8102e"/><path d="M8 30 Q20 24 32 30" stroke="#2f6b3a" stroke-width="3" fill="none"/></svg>';
const header = document.createElement('header');
header.className = 'top';
header.innerHTML = `<div class="bar"><a class="brand" href="index.html">${logo}<span>Mục đồng Phong Lệ<small>Di sản lễ hội · Đà Nẵng</small></span></a>
<button class="burger" type="button" aria-expanded="false" aria-controls="menu">Mục lục</button>
<nav class="menu" id="menu" aria-label="Các trang">${PAGES.slice(1).map(p => `<a href="${p[0]}"${p[0] === here ? ' aria-current="page"' : ''}>${p[1]}</a>`).join('')}</nav></div>`;
document.body.prepend(header);
header.querySelector('.burger').onclick = e => {
  const open = $('menu').classList.toggle('open');
  e.currentTarget.setAttribute('aria-expanded', open);
  e.currentTarget.textContent = open ? 'Đóng' : 'Mục lục';
};

const idx = PAGES.findIndex(p => p[0] === here);
const pagerHost = document.querySelector('[data-pager]');
if (pagerHost && idx >= 0) {
  const prev = PAGES[idx - 1], next = PAGES[idx + 1];
  pagerHost.innerHTML = `<nav class="pager" aria-label="Chuyển trang">${prev ? `<a href="${prev[0]}"><small>‹ Trang trước</small><span>${prev[1]}</span></a>` : '<span></span>'}${next ? `<a class="nx" href="${next[0]}"><small>Trang tiếp ›</small><span>${next[1]}</span></a>` : ''}</nav>`;
}
const footer = document.createElement('footer');
const col = (t, list) => `<div><h4>${t}</h4><ul>${list.map(p => `<li><a href="${p[0]}">${p[1]}</a></li>`).join('')}</ul></div>`;
footer.innerHTML = `<div class="fgrid">
<div><div class="fbrand">${logo}<span>Lễ hội Mục đồng<br>làng Phong Lệ</span></div><p style="margin:0 0 12px;max-width:44ch">Website tư liệu số về lễ hội dân gian của trẻ chăn trâu làng Phong Lệ, phường Hòa Xuân, Đà Nẵng. Sản phẩm dự thi của học sinh; mọi thông tin đều ghi nguồn, chỗ các nguồn còn khác nhau được đánh dấu “Cần kiểm chứng”.</p><p style="margin:0;font-size:13.5px;color:#a9a390">Tranh minh họa do AI vẽ, không phải ảnh tư liệu.</p></div>
${col('Tìm hiểu', PAGES.slice(0, 6))}${col('Trải nghiệm', PAGES.slice(6, 9))}${col('Tư liệu', PAGES.slice(9).concat([['nguon.html#kiem-chung', 'Điểm cần kiểm chứng']]))}
</div><div class="fbottom"><span>© ${new Date().getFullYear()} Nhóm thực hiện dự án · Thông tin nhóm tại trang <a href="ve-du-an.html">Về dự án</a></span><span>${MD.S.length} nguồn tham khảo · Cập nhật 24/12/2026</span></div>`;
document.body.append(footer);

/* ---------- polish: reading progress, header shadow, back-to-top, in-page nav, reveal ---------- */
const bar = document.createElement('div'); bar.className = 'progress'; bar.setAttribute('aria-hidden', 'true');
const up = document.createElement('button'); up.className = 'totop'; up.type = 'button'; up.setAttribute('aria-label', 'Lên đầu trang'); up.textContent = '↑';
up.onclick = () => scrollTo({ top: 0 });
document.body.append(bar, up);
const onScroll = () => {
  const h = document.documentElement, max = h.scrollHeight - h.clientHeight;
  bar.style.width = (max > 0 ? h.scrollTop / max * 100 : 0) + '%';
  header.classList.toggle('scrolled', h.scrollTop > 8);
  up.classList.toggle('show', h.scrollTop > 700);
  const t = document.querySelector('.toc');
  if (t && h.scrollTop < 200) { t.querySelectorAll('a.on').forEach(a => a.classList.remove('on')); t.firstChild.scrollLeft = 0; }
};
addEventListener('scroll', onScroll, { passive: true }); onScroll();
const setTop = () => document.documentElement.style.setProperty('--toph', header.offsetHeight + 'px');
setTop(); addEventListener('resize', setTop);

const slug = t => fold(t).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const heads = [...document.querySelectorAll('main .band h2')].filter(h => !h.closest('.cta-band'));
const hero = document.querySelector('.phero');
if (heads.length >= 3 && hero && here !== 'index.html') {
  heads.forEach(h => { if (!h.id) h.id = slug(h.textContent); });
  const toc = document.createElement('nav');
  toc.className = 'toc'; toc.setAttribute('aria-label', 'Trên trang này');
  toc.innerHTML = `<div class="wrap"><b>Trên trang này</b>${heads.map(h => `<a href="#${h.id}">${esc(h.textContent)}</a>`).join('')}</div>`;
  hero.after(toc);
  if ('IntersectionObserver' in window) {
    const links = [...toc.querySelectorAll('a')];
    const io = new IntersectionObserver(es => es.forEach(e => {
      if (!e.isIntersecting) return;
      links.forEach(a => a.classList.toggle('on', a.hash === '#' + e.target.id));
      const on = toc.querySelector('a.on'), w = toc.firstChild; if (on) w.scrollLeft = on.offsetLeft - w.clientWidth / 2 + on.offsetWidth / 2;
    }), { rootMargin: '-30% 0px -60% 0px' });
    heads.forEach(h => io.observe(h));
  }
}
if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const els = document.querySelectorAll('main .band .wrap > *:not([data-pager]), .stats');
  const ro = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); ro.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
  els.forEach(el => { if (el.getBoundingClientRect().top > innerHeight) { el.classList.add('rv'); ro.observe(el); } });
}

/* ---------- chatbot (floating on every page, inline where #chat-inline exists) ---------- */
function buildChat(host, compact) {
  let lang = 'vi';
  host.innerHTML = `${compact ? '<div class="chathead"><b>Hỏi Mục đồng</b><button type="button" class="x" aria-label="Đóng">×</button></div>' : ''}
  <div class="langs" role="group" aria-label="Ngôn ngữ"><button class="chip on" type="button" data-l="vi">Tiếng Việt</button><button class="chip" type="button" data-l="en">English</button></div>
  <div class="log" aria-live="polite"></div><div class="sugg"></div>
  <form><input aria-label="Câu hỏi" autocomplete="off" style="flex:1"><button class="btn red" type="submit">Gửi</button></form>`;
  const log = host.querySelector('.log'), sugg = host.querySelector('.sugg'), input = host.querySelector('input');
  const say = (t, who, r, L) => {
    const m = document.createElement('div');
    m.className = 'msg ' + who;
    m.textContent = t;
    if (r) { const s = document.createElement('span'); s.className = 'src'; s.innerHTML = (L === 'en' ? 'Sources: ' : 'Nguồn: ') + refs(r); m.append(s); }
    log.append(m);
    log.scrollTop = log.scrollHeight;
  };
  const isEn = q => !/[àáạảãâầấậẩẫăằắặẳẵèéẹẻẽêềếệểễìíịỉĩòóọỏõôồốộổỗơờớợởỡùúụủũưừứựửữỳýỵỷỹđ]/i.test(q) && /\b(what|when|where|who|why|how|is|the|festival|tell|about)\b/i.test(q);
  const answer = q => {
    const L = isEn(q) ? 'en' : lang, f = ' ' + fold(q) + ' ';
    let best = null, bs = 0;
    MD.A.forEach(a => { let s = 0; (L === 'en' ? a[2] : a[0]).forEach(k => { if (f.includes(k)) s += k.length; }); if (s > bs) { bs = s; best = a; } });
    if (best) say(L === 'en' ? best[3] : best[1], 'bot', best[4], L); else say(MD.MISS[L], 'bot', null, L);
  };
  const setLang = l => {
    lang = l;
    host.querySelectorAll('.langs .chip').forEach(b => b.classList.toggle('on', b.dataset.l === l));
    sugg.innerHTML = MD.SUG[l].map(s => `<button class="chip" type="button">${s}</button>`).join('');
    input.placeholder = l === 'en' ? 'e.g. How often is the festival held?' : 'Ví dụ: Lễ hội tổ chức mấy năm một lần?';
    say(MD.HELLO[l], 'bot', null, l);
  };
  host.querySelector('.langs').onclick = e => { const b = e.target.closest('.chip'); if (b && b.dataset.l !== lang) setLang(b.dataset.l); };
  sugg.onclick = e => { const b = e.target.closest('.chip'); if (b) { say(b.textContent, 'me'); answer(b.textContent); } };
  host.querySelector('form').onsubmit = e => { e.preventDefault(); const v = input.value.trim(); if (!v) return; say(v, 'me'); answer(v); input.value = ''; };
  setLang('vi');
  return { input };
}
const inline = $('chat-inline');
if (inline) buildChat(inline, false);
else {
  const fab = document.createElement('button');
  fab.className = 'fab'; fab.type = 'button'; fab.setAttribute('aria-expanded', 'false');
  fab.innerHTML = '<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 4h16v12H8l-4 4z" fill="#fff"/></svg><span>Hỏi Mục đồng</span>';
  fab.setAttribute('aria-label', 'Hỏi Mục đồng');
  const pop = document.createElement('div');
  pop.className = 'chat chatpop'; pop.setAttribute('role', 'dialog'); pop.setAttribute('aria-label', 'Hỏi Mục đồng');
  document.body.append(pop, fab);
  let built = null;
  const toggle = open => {
    if (open && !built) { built = buildChat(pop, true); pop.querySelector('.x').onclick = () => toggle(false); }
    pop.classList.toggle('open', open); fab.setAttribute('aria-expanded', open);
    if (open) built.input.focus(); else fab.focus();
  };
  fab.onclick = () => toggle(!pop.classList.contains('open'));
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && pop.classList.contains('open')) toggle(false); });
}

window.MDU = { $, esc, refs, fold, store, save, speak, today, pad };
}
