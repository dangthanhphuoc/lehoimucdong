// Dùng chung cho Mục 1, Mục 2 và trang giáo viên: lưu bài làm trên máy học sinh, tạo và đọc mã nộp bài.
const PHAN = [
  ['a', 'Mục 1 · Kéo thả tên tỉnh, thành phố', ['Thanh Hoá','Nghệ An','Hà Tĩnh','Quảng Trị','Thành phố Huế']],
  ['b', 'Mục 1 · Xác định các phía tiếp giáp', ['Trung du và miền núi phía Bắc','Đồng bằng sông Hồng','Lào','Duyên hải Nam Trung Bộ và Tây Nguyên','Vịnh Bắc Bộ, Biển Đông']],
  ['c', 'Mục 1 · Trắc nghiệm vị trí địa lí', ['Số tỉnh, thành phố','Vị trí của Lào','Cửa khẩu của Hà Tĩnh','Tỉnh có đảo Cồn Cỏ','Ranh giới phía nam','Ý nghĩa vị trí']],
  ['d', 'Mục 2 · Tìm vị trí trên mô hình 3D', ['Đảo Cồn Cỏ','Sắt Thạch Khê','Phong Nha – Kẻ Bàng','Tam Giang – Cầu Hai','Crôm Cổ Định','Hồ Kẻ Gỗ','Sầm Sơn','Thiếc Quỳ Hợp','Hòn Mê','Bạch Mã']],
  ['e', 'Mục 2 · Xếp hoạt động kinh tế', ['Trồng rừng','Trồng lúa','Đánh bắt hải sản','Chè, cà phê, hồ tiêu','Lạc, vừng','Cảng nước sâu','Thuỷ điện','Nuôi thuỷ sản đầm phá','Gia súc lớn','Du lịch tắm biển']],
  ['f', 'Mục 2 · Trắc nghiệm tự nhiên', ['Thứ tự địa hình','Đất đồi núi','Sông và thuỷ điện','Mỏ sắt','Rừng ven biển','Nước khoáng Thanh Tân','Khí hậu','Kinh tế biển']]
];
const LUAN = [['v','Ý nghĩa của vị trí địa lí'],['tl0','Đặc điểm phân hoá tự nhiên'],['tl1','Ảnh hưởng của tự nhiên đến cơ cấu kinh tế']];
const TONGCAU = PHAN.reduce((s, p) => s + p[2].length, 0);
const Bai = (() => {
  let nho = {};
  const lay = (k, d) => { try { return JSON.parse(localStorage.getItem('btb2-' + k)) ?? d } catch { return nho[k] ?? d } };
  const dat = (k, v) => { nho[k] = v; try { localStorage.setItem('btb2-' + k, JSON.stringify(v)) } catch {} };
  const kq = () => lay('kq', {});
  const b64 = s => btoa(String.fromCharCode(...new TextEncoder().encode(s))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  const un64 = s => new TextDecoder('utf-8', { fatal: true }).decode(Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0)));
  const kt = s => { let h = 7; for (const c of s) h = (h * 31 + c.charCodeAt(0)) % 46656; return h.toString(36).padStart(3, '0') };
  const chuoi = (k, a, n) => Array.from({ length: n }, (_, i) => a?.[i] === 1 ? '1' : a?.[i] === 0 ? '0' : '-').join('');
  /* ---- tự gửi bài tới bảng của giáo viên ---- */
  const TU = typeof GUI_URL === 'string' && /^https?:\/\//.test(GUI_URL);
  const goi = async o => { const c = new AbortController(), h = setTimeout(() => c.abort(), 40000); try { const r = await fetch(GUI_URL, { method: 'POST', body: JSON.stringify(o), signal: c.signal }); return await r.json() } finally { clearTimeout(h) } };
  const id = () => { let i = lay('id', ''); if (!i) { i = Array.from(crypto.getRandomValues(new Uint8Array(12)), x => (x % 36).toString(36)).join(''); dat('id', i) } return i };
  const coten = () => lay('ten', '').trim() && lay('lop', '').trim();
  let hen = 0, dang = false;
  const bao = (t, xong) => document.dispatchEvent(new CustomEvent('trangthai', { detail: [t, xong] }));
  const sua = () => { dat('dau', (lay('dau', 0) || 0) + 1); if (TU) henGui(6000 + Math.random() * 5000) };
  const henGui = ms => { clearTimeout(hen); hen = setTimeout(gui, ms) };
  async function gui() {
    if (!TU || !coten()) return; if (dang) { henGui(3000); return }
    const v = lay('dau', 0); if (v === lay('gui', -1)) return;
    dang = true; bao('Đang gửi bài cho cô…');
    try { const r = await goi({ id: id(), ma: Bai.ma() }); if (!r.ok) throw new Error(r.loi); dat('gui', v); bao('Cô đã nhận bài lúc ' + new Date().toLocaleTimeString('vi', { hour: '2-digit', minute: '2-digit' }) + '.', 1); if (lay('dau', 0) !== v) henGui(6000) }
    catch { bao('Chưa gửi được, có thể do mạng. Trang sẽ tự gửi lại.'); henGui(15000 + Math.random() * 10000) }
    dang = false
  }
  if (TU) { addEventListener('online', () => henGui(500)); document.addEventListener('visibilitychange', () => { if (document.hidden && coten() && lay('dau', 0) !== lay('gui', -1)) navigator.sendBeacon?.(GUI_URL, JSON.stringify({ id: id(), ma: Bai.ma() })) }) }
  return {
    TU, goi, sua, gui, lay, dat, kq,
    hoiTen() { // hỏi tên, lớp khi vào bài
      if (!TU) return; if (lay('dau', 0) !== lay('gui', -1)) henGui(1500);
      let bo; try { bo = sessionStorage.getItem('btb2-xem') } catch {} if (coten() || bo) return;
      const e = document.createElement('div'); e.id = 'hoiten';
      e.innerHTML = `<form><h2>Em nhập tên để vào bài</h2><p>Làm tới đâu, bài tự gửi cho cô tới đó.</p><label class="o">Họ và tên<input id="ht-ten" required maxlength="80" autocomplete="off"></label><label class="o">Lớp<input id="ht-lop" required maxlength="30" autocomplete="off" placeholder="9/1"></label><button class="chinh">Vào bài</button><button type="button" class="phu" id="ht-bo">Chỉ xem, không nộp bài</button><p class="nho">Tên, lớp và câu trả lời của em được gửi vào bảng riêng của cô.</p></form>`;
      document.body.append(e); const t = e.querySelector('#ht-ten'); t.value = lay('ten', ''); t.focus();
      e.querySelector('form').onsubmit = x => { x.preventDefault(); const a = t.value.trim(), b = e.querySelector('#ht-lop').value.trim(); if (!a || !b) return; dat('ten', a); dat('lop', b); for (const [i, v] of [['hs-ten', a], ['hs-lop', b]]) { const q = document.getElementById(i); if (q) q.value = v } e.remove(); sua(); henGui(300) };
      e.querySelector('#ht-bo').onclick = () => { try { sessionStorage.setItem('btb2-xem', 1) } catch {} e.remove() }
    },
    ghi(phan, i, dung) { const k = kq(); (k[phan] ??= [])[i] = dung ? 1 : 0; dat('kq', k); document.dispatchEvent(new Event('baidoi')) },
    xoa(phan) { const k = kq(); delete k[phan]; dat('kq', k); document.dispatchEvent(new Event('baidoi')) },
    dem(a) { return (a || []).filter(x => x === 1).length },
    tong() { const k = kq(); return PHAN.reduce((s, [p]) => s + this.dem(k[p]), 0) },
    ma() {
      const k = kq(), o = [lay('ten', '').trim(), lay('lop', '').trim(), Math.floor(Date.now() / 6e4), PHAN.map(([p, , c]) => chuoi(p, k[p], c.length)), LUAN.map(([i]) => (lay(i, '') || '').trim().slice(0, 900))];
      const s = b64(JSON.stringify(o)); return 'BTB1.' + s + '.' + kt(s) + '.'
    },
    doc(vb) { // tìm mọi mã trong đoạn dán vào; trả về [bài đọc được, số mã hỏng]
      const ra = []; let hong = 0;
      const sach = vb.replace(/[\u200b-\u200d\u2060\ufeff]/g, '');
      for (const m of sach.matchAll(/BTB1\.([\w-]+)(?:\.([0-9a-z]{3})\.)?/g)) {
        try { if (kt(m[1]) !== m[2]) throw 0; const [ten, lop, t, p, l] = JSON.parse(un64(m[1]));
          if (typeof ten !== 'string' || typeof lop !== 'string' || !Array.isArray(p) || p.length !== PHAN.length || p.some((x, i) => typeof x !== 'string' || x.length !== PHAN[i][2].length || /[^01-]/.test(x))) throw 0;
          ra.push({ ten: ten.slice(0, 80), lop: lop.slice(0, 30), t: +t * 6e4, p, l: LUAN.map((_, i) => String(l?.[i] ?? '')) }) } catch { hong++ }
      }
      return [ra, hong]
    },
    veNop(e) { // khung "Nộp bài"
      const h = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
      const ve = () => {
        const k = kq(), t = this.tong();
        e.querySelector('.kqtong').innerHTML = `<b>${t}/${TONGCAU}</b><span>câu đúng ở cả hai mục</span>`;
        e.querySelector('.kqphan').innerHTML = PHAN.map(([p, ten, c]) => { const n = this.dem(k[p]), l = (k[p] || []).filter(x => x != null).length; return `<div class="kqd"><span>${ten}</span><b>${l ? n + '/' + c.length : 'Chưa làm'}</b><i><u style="width:${n / c.length * 100}%"></u></i></div>` }).join('')
          + LUAN.map(([i, ten]) => `<div class="kqd"><span>Tự luận · ${ten}</span><b>${(lay(i, '') || '').trim() ? 'Đã viết' : 'Chưa viết'}</b></div>`).join('')
      };
      e.innerHTML = `<h2>Tổng hợp bài làm của em</h2><div class="kqtong"></div><div class="kqphan"></div>
        <h2>Nộp bài cho cô</h2><label class="o">Họ và tên<input id="hs-ten" autocomplete="off" maxlength="80" value="${h(lay('ten', ''))}"></label><label class="o">Lớp<input id="hs-lop" autocomplete="off" maxlength="30" value="${h(lay('lop', ''))}"></label>
        ${TU ? `<button class="chinh" id="hs-gui">Nộp bài ngay</button><p class="ket" id="hs-tt" aria-live="polite">${!coten() ? 'Em điền họ tên và lớp để bài được gửi cho cô.' : lay('dau', 0) === lay('gui', -1) ? 'Cô đã nhận bài của em.' : 'Bài tự gửi cho cô sau mỗi phần em làm.'}</p><details><summary>Không có mạng? Gửi bài qua Zalo</summary>` : ''}<button class="${TU ? 'phu' : 'chinh'}" id="hs-nop">Sao chép bài nộp</button><p class="ket" id="hs-tb" aria-live="polite">Bấm nút trên, rồi dán vào tin nhắn Zalo gửi cô. Nhớ gửi nguyên cả đoạn mã.</p><textarea id="hs-ma" readonly hidden aria-label="Bài nộp"></textarea>${TU ? '</details>' : ''}
        <button class="phu" id="hs-xoa">Xoá bài, làm lại từ đầu</button><p class="nho">${TU ? 'Tên, lớp và câu trả lời được gửi vào bảng riêng của cô.' : 'Bài làm chỉ lưu trên máy này.'} Dùng chung máy thì xoá bài trước khi bạn khác làm.</p>`;
      const q = s => e.querySelector(s); q('#hs-ten').oninput = x => { dat('ten', x.target.value); sua() }; q('#hs-lop').oninput = x => { dat('lop', x.target.value); sua() };
      if (TU) { q('#hs-gui').onclick = () => { if (!coten()) { q('#hs-tt').textContent = 'Em điền họ tên và lớp trước đã.'; q(lay('ten', '').trim() ? '#hs-lop' : '#hs-ten').focus(); return } dat('gui', -1); gui() }; document.addEventListener('trangthai', x => q('#hs-tt').textContent = x.detail[0]) }
      q('#hs-nop').onclick = async () => {
        if (!lay('ten', '').trim() || !lay('lop', '').trim()) { q('#hs-tb').textContent = 'Em điền họ tên và lớp trước đã.'; q(lay('ten', '').trim() ? '#hs-lop' : '#hs-ten').focus(); return }
        const vb = `Bài 14 Bắc Trung Bộ. ${lay('ten')}, lớp ${lay('lop')}. Đúng ${this.tong()}/${TONGCAU} câu.\n${this.ma()}`, o = q('#hs-ma'); o.value = vb; o.hidden = false;
        let ok = false; try { await navigator.clipboard.writeText(vb); ok = true } catch { o.focus(); o.select(); try { ok = document.execCommand('copy') } catch {} }
        q('#hs-tb').textContent = ok ? 'Đã sao chép. Em mở Zalo, dán và gửi cho cô.' : 'Máy không cho sao chép tự động. Em giữ vào ô dưới, chọn tất cả rồi sao chép.'
      };
      let cho = 0; q('#hs-xoa').onclick = x => { if (!cho) { cho = 1; x.target.textContent = 'Bấm lần nữa để xoá hết'; setTimeout(() => { cho = 0; x.target.textContent = 'Xoá bài, làm lại từ đầu' }, 4000); return } dat('id', ''); dat('dau', 0); dat('gui', 0); try { sessionStorage.removeItem('btb2-xem') } catch {} for (const k of ['kq', 'ten', 'lop', ...LUAN.map(l => l[0])]) dat(k, k === 'kq' ? {} : ''); location.reload() };
      ve(); document.addEventListener('baidoi', () => { ve(); sua() })
    }
  }
})();
