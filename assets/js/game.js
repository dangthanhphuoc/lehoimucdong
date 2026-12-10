/* "Thu tai Muc dong" quiz game with badges and a printable certificate. */
{
const {S,P,HS,Q,B,D}=window.MD;const {$,esc,refs,fold,store,save,speak,today,pad}=window.MDU;
/* ---------- game ---------- */

$('qn').textContent=Q.length;

const N=12;let deck=[],qi=0,score=0;
$('pname').value=store.name||'';$('pname').oninput=()=>{store.name=$('pname').value.trim();save()};
const badgeSvg=k=>`<svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="30" fill="#2f6b3a"/><circle cx="32" cy="32" r="24" fill="#f2c94c"/><line x1="24" y1="14" x2="24" y2="50" stroke="#4a3426" stroke-width="3"/><path d="M24 14 H${38+k*3} L${34+k*3} 21 L${38+k*3} 28 H24Z" fill="#c8102e"/><text x="44" y="52" font-size="12" font-weight="800" fill="#4a3426" text-anchor="middle">${'★'.repeat(k+1)}</text></svg>`;
function drawBadges(){const best=store.best||0;$('badges').innerHTML=B.map((b,k)=>`<div class="badge ${best>=b[0]?'got':''}">${badgeSvg(k)}<b>${b[1]}</b><small>${best>=b[0]?'Đã mở khóa':'Cần '+b[0]+' câu đúng'}</small></div>`).join('')}
function startGame(){deck=Q.map((q,i)=>i).sort(()=>Math.random()-.5).slice(0,N);qi=0;score=0;$('cert').style.display='none';moveBuf();ask()}
function moveBuf(){$('buf').style.left=`calc(${score/N} * (100% - 84px))`;$('gs').textContent='Điểm: '+score}
function certify(){const d=new Date(),pad=n=>String(n).padStart(2,'0');const top=B.filter(b=>score>=b[0]).pop();
  $('cert').innerHTML=`<div style="font-weight:700">Giấy chứng nhận</div><h3>Thử tài Mục đồng</h3><div>Chứng nhận bạn</div><div class="nm"></div><div>đã trả lời đúng <b>${score}/${N}</b> câu hỏi về Lễ hội Mục đồng làng Phong Lệ và đạt danh hiệu <b>${top[1]}</b>.</div><p style="margin:10px 0 0">Ngày ${pad(d.getDate())}/${pad(d.getMonth()+1)}/${d.getFullYear()}</p><p style="margin-top:14px"><button class="btn red" id="pr" type="button">In hoặc lưu PDF</button></p><p class="hint" style="color:#6b5a2a">Nếu nút in không chạy, hãy chụp màn hình giấy chứng nhận.</p>`;
  $('cert').querySelector('.nm').textContent=$('pname').value.trim()||'Mục đồng nhỏ';$('cert').style.display='block';
  $('pr').onclick=()=>{try{window.print()}catch(e){}}}
function ask(){
  if(qi>=N){const old=store.best||0;if(score>old){store.best=score;save()}drawBadges();
    const nb=B.filter(b=>score>=b[0]&&old<b[0]).map(b=>b[1]);
    $('gq').textContent='Hoàn thành';$('gbox').innerHTML=`<p class="q">Em trả lời đúng ${score}/${N} câu!</p><p>${nb.length?'Huy hiệu mới: <b>'+nb.join(', ')+'</b>.':'Chơi lại để mở thêm huy hiệu nhé.'}${score>=9?' Em đã được nhận giấy chứng nhận bên dưới.':' Cần đúng từ 9 câu để nhận giấy chứng nhận.'}</p><button class="btn red" id="again">Chơi lại</button>`;$('again').onclick=startGame;if(score>=9)certify();return}
  const q=Q[deck[qi]];const ord=q[1].map((t,i)=>i).sort(()=>Math.random()-.5);
  $('gq').textContent=`Câu ${qi+1}/${N}`;
  $('gbox').innerHTML=`<p class="q">${q[0]}</p><div class="opts">${ord.map(i=>`<button class="opt" data-i="${i}">${q[1][i]}</button>`).join('')}</div><div id="ex"></div>`;
  document.querySelectorAll('.opt').forEach(b=>b.onclick=()=>{
    const ok=+b.dataset.i===q[2];document.querySelectorAll('.opt').forEach(o=>{o.disabled=true;if(+o.dataset.i===q[2])o.classList.add('ok')});if(!ok)b.classList.add('no');
    if(ok){score++;moveBuf()}
    $('ex').innerHTML=`<div class="exp"><b>${ok?'Chính xác!':'Chưa đúng.'}</b> ${q[3]} <span class="src">Nguồn: ${refs(q[4])}</span></div><p><button class="btn" id="nx" style="margin-top:12px">${qi+1<N?'Câu tiếp theo':'Xem kết quả'}</button></p>`;
    $('nx').onclick=()=>{qi++;ask()};$('nx').focus()});
}
drawBadges();startGame();

}
