/* Living dictionary with accent-insensitive search and local community contributions. */
{
const {S,P,HS,Q,B,D}=window.MD;const {$,esc,refs,fold,store,save,speak,today,pad}=window.MDU;
/* ---------- dictionary ---------- */

const CATS=['Tất cả',...new Set(D.map(d=>d[1])),'Cần kiểm chứng'];let cat='Tất cả';
$('cats').innerHTML=CATS.map(c=>`<button class="chip ${c===cat?'on':''}" data-c="${c}">${c}</button>`).join('');
const hl=(t,k)=>{if(!k)return t;const f=fold(t),kk=fold(k);let o='',i=0,j;while((j=f.indexOf(kk,i))>=0){o+=t.slice(i,j)+'<mark>'+t.slice(j,j+k.length)+'</mark>';i=j+k.length}return o+t.slice(i)};
function renderD(){const k=$('kw').value.trim();const kk=fold(k);
  const r=D.filter(d=>(cat==='Tất cả'||d[1]===cat||(cat==='Cần kiểm chứng'&&d[4]))&&(!kk||fold(d[0]+' '+d[2]+' '+d[1]).includes(kk)));
  $('cards').innerHTML=r.length?r.map(d=>`<article class="entry"><div class="cat">${d[1]} ${d[4]?'<span class="chk">Cần kiểm chứng</span>':''}</div><h3>${hl(d[0],k)}</h3><p>${hl(d[2],k)}</p><div class="src">Nguồn: ${refs(d[3])}</div></article>`).join(''):`<div class="empty">Chưa có mục nào khớp “${esc(k)}”. Em có thể đóng góp tư liệu ở bên dưới.</div>`;
  document.querySelectorAll('#cats .chip').forEach(b=>b.classList.toggle('on',b.dataset.c===cat))}
$('cats').onclick=e=>{const b=e.target.closest('.chip');if(b){cat=b.dataset.c;renderD()}};$('kw').oninput=renderD;renderD();

/* contributions */

$('cd').value=today();store.c=store.c||[];
function renderC(){$('clist').innerHTML='';store.c.forEach((c,i)=>{const a=document.createElement('article');a.className='entry';const h=document.createElement('h3');h.textContent=c.n;const p=document.createElement('p');p.textContent=c.t;const s=document.createElement('div');s.className='src';s.textContent=(c.w?'Người cung cấp: '+c.w+' · ':'')+'Ghi ngày '+c.d;const x=document.createElement('button');x.className='chip';x.textContent='Xóa';x.style.marginTop='8px';x.onclick=()=>{store.c.splice(i,1);save();renderC()};a.append(h,p,s,x);$('clist').append(a)})}
$('cf').onsubmit=e=>{e.preventDefault();const d=$('cd').value.trim();if(d&&!/^\d{2}\/\d{2}\/\d{4}$/.test(d)){$('cd').setCustomValidity('Nhập ngày theo dạng dd/mm/yyyy');$('cd').reportValidity();return}$('cd').setCustomValidity('');
  store.c.unshift({n:$('cn').value.trim(),w:$('cw').value.trim(),t:$('ct').value.trim(),d:d||today()});save();renderC();$('cf').reset();$('cd').value=today()};
$('cd').oninput=()=>$('cd').setCustomValidity('');
$('ccopy').onclick=async()=>{const txt=store.c.map(c=>`${c.n}\n${c.t}\n${c.w?'Người cung cấp: '+c.w+'\n':''}Ngày ghi: ${c.d}`).join('\n\n');try{await navigator.clipboard.writeText(txt||'(chưa có đóng góp)');$('ccopy').textContent='Đã sao chép'}catch(e){$('ccopy').textContent='Không sao chép được'}setTimeout(()=>$('ccopy').textContent='Sao chép tất cả',1800)};
renderC();

}
