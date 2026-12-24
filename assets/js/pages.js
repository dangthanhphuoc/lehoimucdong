/* Renders shared content blocks (timeline, roles, chants, history, sources) on pages that contain their hosts. */
{
const { S, T, R, C, H } = window.MD;
const { $, esc, refs, speak } = window.MDU;
if ($('tl')) $('tl').innerHTML = T.map(s => `<div class="step"><div class="when">${s[0]}</div><p>${s[1]}</p><div class="src">Nguồn: ${refs(s[2])}</div></div>`).join('');
if ($('roles')) $('roles').innerHTML = R.map(s => `<div class="step"><div class="when" style="font-size:22px">${s[0]}</div><p>${s[1]}</p><div class="src">Nguồn: ${refs(s[2])}</div></div>`).join('');
if ($('chants')) {
  $('chants').innerHTML = C.map((c, k) => `<div class="chant"><h3>${c[0]}</h3>${c[1].map(l => `<div class="ln"><b>${l[0]}</b><span>${l[1]}</span></div>`).join('')}<p class="hint" style="margin:10px 0">${c[2]}</p><div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap"><span class="src">Nguồn: ${refs(c[3])}</span>${k < 2 ? `<button class="chip" type="button" data-k="${k}">Nghe</button>` : ''}</div></div>`).join('');
  $('chants').onclick = e => { const b = e.target.closest('button[data-k]'); if (b) speak(C[+b.dataset.k][1].map(l => l[1]).join(' ')); };
}
if ($('hist')) $('hist').innerHTML = H.map(h => `<li><span class="y">${h[0]}</span><p>${h[1]} <span class="src">${refs(h[2])}</span></p></li>`).join('');
if ($('srcs')) $('srcs').innerHTML = S.map(s => `<li>${esc(s[0])}. <a href="${s[1]}" target="_blank" rel="noopener">${esc(s[1].replace(/https?:\/\//, ''))}</a></li>`).join('');
}
/* Home page: short version of the history timeline. */
if (window.MDU.$('mini-tl')) {
  const { H } = window.MD, { $, refs } = window.MDU;
  const pick = ['1404', '1838', '1936', '2007', '2024', '2026'];
  $('mini-tl').innerHTML = H.filter(h => pick.includes(h[0])).map(h => `<li><b>${h[0]}</b><p>${h[1].split(/(?<=\.)\s/)[0]} <span class="src">${refs(h[2])}</span></p></li>`).join('');
}
