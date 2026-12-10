/* Interactive festival map: points, image hotspots, narration, recording and QR codes. */
{
const {S,P,HS,Q,B,D}=window.MD;const {$,esc,refs,fold,store,save,speak,today,pad}=window.MDU;
/* ---------- map ---------- */


let audio={},rec=null;const seen=new Set();
$('strip').innerHTML=P.map((p,i)=>`<button class="chip" type="button" data-i="${i}">${i+1}. ${p.n}</button>`).join('');
$('strip').onclick=e=>{const b=e.target.closest('.chip');if(b)show(+b.dataset.i)};
$('pts').innerHTML=P.map((p,i)=>`<g class="pt" data-i="${i}" tabindex="0" role="button" aria-label="${p.n}" transform="translate(${p.x} ${p.y})"><circle class="ring" r="24" fill="none" stroke="#c8102e" stroke-width="3"/><circle r="30" fill="#fff" opacity=".55"/><circle class="dot" r="20" fill="#2f6b3a" stroke="#fff" stroke-width="3"/><text y="7" text-anchor="middle" font-size="20" font-weight="800" fill="#fff">${i+1}</text><rect x="-${p.n.length*4.6+10}" y="30" width="${p.n.length*9.2+20}" height="28" rx="14" fill="#fff"/><text y="50" text-anchor="middle" font-size="16" font-weight="700" fill="#1b241c">${p.n}</text></g>`).join('');
function setAudio(id,url){audio[id]=url;$('aud').innerHTML=`<audio controls src="${url}" style="width:100%"></audio>`}
function show(i){
  const p=P[i];try{speechSynthesis.cancel()}catch(e){}
  seen.add(i);
  document.querySelectorAll('.pt').forEach(g=>{g.classList.toggle('on',+g.dataset.i===i);g.classList.toggle('seen',seen.has(+g.dataset.i)&&+g.dataset.i!==i)});
  document.querySelectorAll('#strip .chip').forEach(b=>b.classList.toggle('on',+b.dataset.i===i));
  $('seen').textContent=`Đã khám phá ${seen.size}/${P.length} điểm`+(seen.size===P.length?'. Giỏi lắm, em đã đi hết hành trình!':'');
  const hs=HS[p.id]||[];
  $('panel').innerHTML=`${p.img?`<figure class="pic" id="pic"><div class="inner"><img src="${p.img}" alt="Tranh minh họa ${p.n}" loading="lazy">${hs.map((h,k)=>`<button class="hs" type="button" data-k="${k}" style="left:${h[0]}%;top:${h[1]}%" aria-label="Chi tiết ${k+1}">${k+1}</button>`).join('')}</div><figcaption>Tranh minh họa do AI vẽ</figcaption></figure><div class="hint" style="display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap;margin:-6px 0 10px"><span>Bấm các nút số trên tranh để xem chi tiết.</span><button class="chip" type="button" id="wide">Xem rộng, kéo ngang</button></div><div id="hsn"></div>`:''}<div style="font-weight:700;color:var(--mut);font-size:14px">Điểm ${i+1}/${P.length}</div><h3>${p.n}</h3><p>${p.t}</p><div class="src">Nguồn: ${refs(p.r)}</div>
  <div class="row"><button class="btn" id="speak">Nghe thuyết minh</button><button class="btn ghost" id="stop">Dừng</button><button class="btn ghost" id="mic">Thu âm</button><label class="btn ghost" for="af" style="font-weight:600">Gắn file<input id="af" type="file" accept="audio/*" class="sr"></label></div>
  <div id="aud">${audio[p.id]?`<audio controls src="${audio[p.id]}" style="width:100%"></audio>`:''}</div><p class="hint" id="vmsg"></p>
  <div class="qr"><div id="qrc"></div><div style="flex:1 1 200px"><label for="qu">Địa chỉ trang web</label><input id="qu"><p class="hint">Mã QR mở thẳng điểm này: <code id="qrurl"></code>. Chụp màn hình mã để in dán tại thực địa.</p></div></div>
  <div class="row"><button class="btn ghost" id="prev">‹ Điểm trước</button><button class="btn ghost" id="next">Điểm sau ›</button></div>`;
  if(p.img){$('pic').onclick=e=>{const b=e.target.closest('.hs');if(!b)return;const h=hs[+b.dataset.k];document.querySelectorAll('.hs').forEach(x=>x.classList.toggle('on',x===b));$('hsn').innerHTML=`<div class="hsnote">${h[2]} <span class="src">${refs(h[3])}</span></div>`};
    $('wide').onclick=()=>{const w=$('pic').classList.toggle('wide');$('wide').textContent=w?'Thu gọn tranh':'Xem rộng, kéo ngang';if(w)$('pic').scrollLeft=($('pic').scrollWidth-$('pic').clientWidth)/2}}
  $('speak').onclick=()=>speak(p.n+'. '+p.t,$('vmsg'));
  $('stop').onclick=()=>{try{speechSynthesis.cancel()}catch(e){}if(rec&&rec.state==='recording')rec.stop()};
  $('mic').onclick=async()=>{
    if(rec&&rec.state==='recording'){rec.stop();return}
    try{const st=await navigator.mediaDevices.getUserMedia({audio:true});const ch=[];rec=new MediaRecorder(st);
      rec.ondataavailable=e=>ch.push(e.data);rec.onstop=()=>{st.getTracks().forEach(t=>t.stop());setAudio(p.id,URL.createObjectURL(new Blob(ch,{type:rec.mimeType})));$('mic').textContent='Thu âm';$('vmsg').textContent='Đã thu xong, bấm nút phát để nghe lại (chỉ lưu trong lần mở trang này).'};
      rec.start();$('mic').textContent='Dừng thu';$('vmsg').textContent='Đang thu âm… bấm “Dừng thu” khi đọc xong.'}
    catch(e){$('vmsg').textContent='Trình duyệt không cho dùng micro ở đây. Hãy thu bằng điện thoại rồi bấm “Gắn file”.'}};
  $('af').onchange=e=>{const f=e.target.files[0];if(!f)return;setAudio(p.id,URL.createObjectURL(f));$('vmsg').textContent='Đã gắn “'+f.name+'” cho điểm này (chỉ trong lần mở trang hiện tại).'};
  $('prev').onclick=()=>show((i+P.length-1)%P.length);$('next').onclick=()=>show((i+1)%P.length);
  const here=location.href.split('#')[0].replace(/[^/]*$/,'');const base=store.root||(/^https?:/.test(here)?here:'https://dangthanhphuoc.github.io/lehoimucdong/');$('qu').value=base;
  const draw=()=>{let r=$('qu').value.trim().split('#')[0];if(!r.endsWith('/'))r=r.replace(/[^/]*$/,'');const u=r+'ban-do.html#diem-'+p.id;$('qrc').innerHTML='';$('qrurl').textContent=u;try{new QRCode($('qrc'),{text:u,width:116,height:116,correctLevel:QRCode.CorrectLevel.M})}catch(e){$('qrc').textContent='Không tạo được QR'}};
  $('qu').oninput=()=>{store.root=$('qu').value.trim();save();draw()};draw();
}
document.querySelectorAll('.pt').forEach(g=>{g.onclick=()=>show(+g.dataset.i);g.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();show(+g.dataset.i)}}});
const fromHash=()=>{const m=location.hash.match(/^#diem-(\w+)/);if(m){const i=P.findIndex(p=>p.id===m[1]);if(i>=0){show(i);$('ban-do').scrollIntoView()}}};
show(0);fromHash();addEventListener('hashchange',fromHash);

}
