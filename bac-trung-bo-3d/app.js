{
const $=i=>document.getElementById(i),T=THREE,giam=matchMedia('(prefers-reduced-motion:reduce)').matches;
const giai=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
const LON0=106.05,LAT0=18.32,KX=11.1*Math.cos(18.3*Math.PI/180),KZ=11.1;
const px=l=>(l-LON0)*KX,pz=b=>-(b-LAT0)*KZ,Y=m=>m/10000; // 1 đơn vị = 10 km
let ex=14;
/* ---------- dữ liệu lưới ---------- */
const {nx,ny,st,W,BX}=D,bit=(a,i)=>a[i>>3]>>(7-(i&7))&1;
const use=giai(D.use),cell=giai(D.cell),vx=new Uint16Array(giai(D.x).buffer),vy=new Uint16Array(giai(D.y).buffer),vh=new Int16Array(giai(D.h).buffer),vd=giai(D.dc);
const id=new Int32Array(nx*ny).fill(-1);let N=0;for(let i=0;i<nx*ny;i++)if(bit(use,i))id[i]=N++;
const lonv=i=>103+vx[i]/1e4,latv=i=>15+vy[i]/1e4;
const pos=new Float32Array(N*3);for(let i=0;i<N;i++){pos[i*3]=px(lonv(i));pos[i*3+1]=Y(vh[i]);pos[i*3+2]=pz(latv(i))}
const idx=[],canh=new Map(),cw=nx-1;
for(let r=0;r<ny-1;r++)for(let c=0;c<cw;c++)if(bit(cell,r*cw+c)){const a=id[r*nx+c],b=id[r*nx+c+1],d=id[(r+1)*nx+c],e=id[(r+1)*nx+c+1];
  idx.push(a,b,e,a,e,d);const ke=(r,c)=>r>=0&&c>=0&&r<ny-1&&c<cw&&bit(cell,r*cw+c);
  if(!ke(r-1,c))canh.set(canh.size,[a,b]);if(!ke(r+1,c))canh.set(canh.size,[e,d]);if(!ke(r,c+1))canh.set(canh.size,[b,e]);if(!ke(r,c-1))canh.set(canh.size,[d,a])}
const oluoi=(lo,la)=>{const c=Math.floor((lo-W[0])/st),r=Math.floor((la-W[1])/st);return c>=0&&r>=0&&c<cw&&r<ny-1&&bit(cell,r*cw+c)?[r,c,(lo-W[0])/st-c,(la-W[1])/st-r]:null};
const cao=(lo,la)=>{const o=oluoi(lo,la);if(!o)return null;const[r,c,u,v]=o,h=(r,c)=>vh[id[r*nx+c]];return(h(r,c)*(1-u)+h(r,c+1)*u)*(1-v)+(h(r+1,c)*(1-u)+h(r+1,c+1)*u)*v};
const cbien=(lo,la)=>{const o=oluoi(lo,la);return o?vd[id[o[0]*nx+o[1]]]/4:null};
const loaidat=(h,d,la)=>h>=50?0:d<(la>19.2?1.8:3.6)&&h<32?2:1; // 0 feralit, 1 phù sa, 2 cồn cát
/* ---------- cảnh ---------- */
const canhEl=$('canh'),ren=new T.WebGLRenderer({antialias:true,alpha:true,powerPreference:'high-performance'});
ren.setPixelRatio(Math.min(devicePixelRatio,2));ren.outputEncoding=T.sRGBEncoding;ren.toneMapping=T.ACESFilmicToneMapping;ren.toneMappingExposure=1.12;ren.localClippingEnabled=true;
ren.shadowMap.enabled=true;ren.shadowMap.type=T.PCFSoftShadowMap;ren.shadowMap.autoUpdate=false;canhEl.prepend(ren.domElement);
const sc=new T.Scene(),cam=new T.PerspectiveCamera(38,1,.5,400),ctl=new T.OrbitControls(cam,ren.domElement);
ctl.enableDamping=true;ctl.dampingFactor=.08;ctl.maxPolarAngle=1.5;ctl.minDistance=6;ctl.maxDistance=150;ctl.autoRotateSpeed=1.1;ctl.zoomSpeed=.9;
sc.add(new T.HemisphereLight(0xe8f6ff,0x6b5b45,.75));const nang=new T.DirectionalLight(0xfff0d6,1.75);nang.position.set(-46,44,-26);nang.castShadow=true;nang.shadow.mapSize.set(2048,2048);
Object.assign(nang.shadow.camera,{left:-36,right:36,top:36,bottom:-36,near:5,far:130});nang.shadow.bias=-.0006;nang.shadow.normalBias=.06;sc.add(nang);
const phang=new T.Plane(new T.Vector3(0,0,-1),1e4),clip=[phang];
const vl=o=>new T.MeshStandardMaterial({roughness:.95,metalness:0,clippingPlanes:clip,clipShadows:true,...o});
const col=h=>new T.Color(h).convertSRGBToLinear();
/* nền biển */
const x0=px(BX[0]),x1=px(BX[2]),zb=pz(BX[3]),zn=pz(BX[1]),bw=x1-x0,bd=zn-zb,cx=(x0+x1)/2,cz=(zb+zn)/2,DAY=-1.9;
const tx=new T.TextureLoader().load('bien.jpg',()=>{});tx.encoding=T.sRGBEncoding;tx.anisotropy=8;
const bien=new T.Mesh(new T.PlaneGeometry(bw,bd),vl({map:tx,roughness:.42}));bien.rotation.x=-Math.PI/2;bien.position.set(cx,-.03,cz);bien.receiveShadow=true;sc.add(bien);
const hop=(y0,y1,c,p=0)=>{const m=new T.Mesh(new T.BoxGeometry(bw+p,y1-y0,bd+p),vl({color:col(c),side:T.DoubleSide}));m.position.set(cx,(y0+y1)/2,cz);sc.add(m);return m};
hop(DAY,-.05,0x0f5f78);hop(DAY-.5,DAY,0xe9f1ee,1.2);
/* đất liền xung quanh */
for(const g of D.land){const s=new T.Shape(g.map(([a,b])=>new T.Vector2(px(a),-pz(b))));const m=new T.Mesh(new T.ExtrudeGeometry(s,{depth:.05,bevelEnabled:false}),vl({color:col(0x8d9c8f)}));m.rotation.x=-Math.PI/2;m.position.y=-.06;m.receiveShadow=true;sc.add(m)}
/* vùng, nước tiếp giáp: màu nhạt, đúng màu gốc, có bóng núi đổ lên */
const LANG={lao:['Lào','#fbeeb5','Phía tây giáp Lào. Dãy Trường Sơn Bắc chạy dọc biên giới, có nhiều cửa khẩu nối hai nước.'],thai:['Thái Lan','#ece5d6','Không giáp trực tiếp Bắc Trung Bộ, nằm ở phía tây của Lào.'],td:['Trung du và miền núi phía Bắc','#f9cbd2','Phía bắc của Bắc Trung Bộ, giáp Thanh Hoá.'],db:['Đồng bằng sông Hồng','#fbdac2','Phía bắc của Bắc Trung Bộ, giáp Thanh Hoá, ngăn bởi dãy Tam Điệp.'],nam:['Duyên hải Nam Trung Bộ và Tây Nguyên','#f3c6dc','Phía nam của Bắc Trung Bộ, giáp thành phố Huế, ngăn bởi dãy Bạch Mã.']};
const nenL=[];{const kep=r=>{for(const[t,v,d]of[[0,BX[0],1],[0,BX[2],-1],[1,BX[1],1],[1,BX[3],-1]]){const o=[];for(let i=0;i<r.length;i++){const a=r[i],b=r[(i+1)%r.length],ia=(a[t]-v)*d>=0,ib=(b[t]-v)*d>=0;if(ia)o.push(a);if(ia!==ib){const k=(v-a[t])/(b[t]-a[t]);o.push([a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k])}}r=o;if(!r.length)break}return r};
const bong=new T.ShadowMaterial({opacity:.22,clippingPlanes:clip});for(const k in LANG)for(const r0 of VUNG[k]){const r=kep(r0.slice(0,-1));if(r.length<3)continue;const g=new T.ShapeGeometry(new T.Shape(r.map(([a,b])=>new T.Vector2(px(a),-pz(b)))));g.rotateX(-Math.PI/2);
 const m=new T.Mesh(g,new T.MeshBasicMaterial({color:col(LANG[k][1]),toneMapped:false,clippingPlanes:clip}));m.position.y=.004;m.userData.k=k;sc.add(m);nenL.push(m);const s=new T.Mesh(g,bong);s.position.y=.007;s.receiveShadow=true;sc.add(s);
 if(k!=='thai'){const l=new T.LineLoop(new T.BufferGeometry().setFromPoints(r.map(([a,b])=>new T.Vector3(px(a),.02,pz(b)))),new T.LineBasicMaterial({color:col(k==='lao'?0x8a7a45:0xb0305c),toneMapped:false,clippingPlanes:clip}));sc.add(l)}}}
/* địa hình vùng: nhóm co giãn theo độ phóng đại */
const G=new T.Group();sc.add(G);
const geo=new T.BufferGeometry();geo.setAttribute('position',new T.BufferAttribute(pos,3));geo.setIndex(idx);geo.computeVertexNormals();
const mauA=new Float32Array(N*3);geo.setAttribute('color',new T.BufferAttribute(mauA,3));
const dat=new T.Mesh(geo,vl({vertexColors:true}));dat.castShadow=dat.receiveShadow=true;G.add(dat);
{const p=[],c=[],i=[],k=[col(0x8a5a35),col(0x5b3a26)];let n=0;for(const[a,b]of canh.values()){for(const v of[a,b]){p.push(pos[v*3],pos[v*3+1],pos[v*3+2],pos[v*3],-.004,pos[v*3+2]);for(const q of k)c.push(q.r,q.g,q.b)}i.push(n,n+1,n+2,n+1,n+3,n+2);n+=4}
const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.setIndex(i);g.computeVertexNormals();G.add(new T.Mesh(g,vl({vertexColors:true,side:T.DoubleSide})))}
/* tô màu */
const thang=a=>{const k=a.map(([h,c])=>[h,col(c)]),o=new T.Color();return h=>{let i=1;while(i<k.length-1&&h>k[i][0])i++;const[a,p]=k[i-1],[b,q]=k[i];return o.copy(p).lerp(q,Math.min(1,Math.max(0,(h-a)/(b-a))))}};
const MAU={
 tunhien:{ten:'Tự nhiên',f:thang([[0,0xa9c56a],[40,0x9bbf5a],[90,0x7dab49],[300,0x5d9440],[700,0x3f7a37],[1200,0x4d7440],[1700,0x7d7a52],[2300,0xa39678]]),cg:[['#efdcae','Cồn cát'],['#a3c262','Đồng bằng'],['#5d9440','Đồi'],['#3f7a37','Núi, rừng'],['#a39678','Đỉnh cao']]},
 docao:{ten:'Độ cao',f:thang([[0,0x4fa98a],[45,0x58ab80],[60,0x8bbf55],[195,0x9ec65a],[230,0xe3df7c],[490,0xeedd72],[540,0xf0bf45],[980,0xeab03a],[1050,0xd98a2e],[1480,0xcf7a2a],[1550,0xb95a24],[2000,0x9c4320],[2700,0x7f3018]]),cg:[['#53aa85','0–50 m'],['#95c357','50–200'],['#e8de77','200–500'],['#edb740','500–1 000'],['#d4822c','1 000–1 500'],['#b95a24','Trên 1 500']]},
 dat:{ten:'Loại đất',cg:[['#c8623a','Đất feralit (đồi núi)'],['#8c9a45','Đất phù sa (đồng bằng)'],['#f3dfa2','Cồn cát (ven biển)']]}};
const DATM=[col(0xc8623a),col(0x8c9a45),col(0xf3dfa2)],CAT=col(0xefdcae),XAM=col(0x8b9a98);
let mode='tunhien',khu='all';
const nhieu=i=>((Math.sin(i*127.1)*43758.5453)%1+1)%1;
function to(){const m=MAU[mode],o=new T.Color();for(let i=0;i<N;i++){const h=vh[i],l=loaidat(h,vd[i]/4,latv(i));
  if(mode==='dat'){o.copy(DATM[l]);if(l===0)o.multiplyScalar(1-Math.min(.35,h/5000))}else{o.copy(m.f(h));if(mode==='tunhien'&&l===2)o.copy(CAT)}
  o.multiplyScalar(.94+.12*nhieu(i));
  if(khu!=='all'){const z=h>=50?'tay':'giua';if(z!==khu)o.lerp(XAM,.78)}
  mauA[i*3]=o.r;mauA[i*3+1]=o.g;mauA[i*3+2]=o.b}geo.attributes.color.needsUpdate=true;
  bien.material.color.set(khu==='tay'||khu==='giua'?0x8fa3a6:0xffffff);
  $('chugiai').innerHTML='<div class="cg">'+m.cg.map(([c,t])=>`<span><i style="background:${c}"></i>${t}</span>`).join('')+'</div>'}
/* lớp */
const L={};for(const[k]of LOP){L[k]=new T.Group();G.add(L[k])}
const doi=(lo,la)=>{const h=cao(lo,la);return h==null?0:h};
/* sông: dải nước có vệt chảy */
const cv=document.createElement('canvas');cv.width=16;cv.height=128;{const c=cv.getContext('2d');c.fillStyle='#2f9fe0';c.fillRect(0,0,16,128);c.fillStyle='#a9e4ff';for(let i=0;i<6;i++)c.fillRect(2+(i*5)%12,i*21,3,12)}
const ts=new T.CanvasTexture(cv);ts.wrapS=ts.wrapT=T.RepeatWrapping;ts.encoding=T.sRGBEncoding;
const nuocM=new T.MeshBasicMaterial({map:ts,clippingPlanes:clip,toneMapped:false,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4});
for(const r of D.rivers){const p=[],u=[],i=[],n=r.p.length,to=/Mã|Cả/.test(r.n)?.2:.13;let s=0;
  for(let k=0;k<n;k++){const a=r.p[Math.max(0,k-1)],b=r.p[Math.min(n-1,k+1)],x=px(r.p[k][0]),z=pz(r.p[k][1]);let dx=px(b[0])-px(a[0]),dz=pz(b[1])-pz(a[1]);const l=Math.hypot(dx,dz)||1;dx/=l;dz/=l;const w=to*(.55+.6*k/n);
    const y=Y(Math.max(r.z[k],doi(...r.p[k])))+.0022;p.push(x-dz*w,y,z+dx*w,x+dz*w,y,z-dx*w);if(k)s+=Math.hypot(x-px(r.p[k-1][0]),z-pz(r.p[k-1][1]));u.push(0,-s*.35,1,-s*.35);if(k<n-1)i.push(k*2,k*2+1,k*2+2,k*2+1,k*2+3,k*2+2)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(u,2));g.setIndex(i);g.setAttribute('normal',new T.Float32BufferAttribute(p.map((_,k)=>k%3===1?1:0),3));L.song.add(new T.Mesh(g,nuocM))}
for(const h of D.lakes){const g=new T.ShapeGeometry(new T.Shape(h.p.map(([a,b])=>new T.Vector2(px(a),-pz(b)))));g.rotateX(-Math.PI/2);const m=new T.Mesh(g,vl({color:col(/Phá/.test(h.n)?0x4cc3cf:0x2f97c9),roughness:.25,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3}));m.position.y=Y(h.z)+.0012;(/Phá/.test(h.n)?L.bien:L.song).add(m)}
/* rừng */
const goc=new T.Object3D();let cay=[];
{let s=11;const rd=()=>(s=(s*16807)%2147483647)/2147483647;const A=[[],[],[]];let g=0;while(g++<60000&&A[0].length+A[1].length<3400){const i=Math.floor(rd()*N),h=vh[i];if(h>170&&h<2000&&rd()<Math.min(1,.25+h/900))A[h>700?1:0].push([lonv(i)+(rd()-.5)*st,latv(i)+(rd()-.5)*st,.7+rd()*.6])}
g=0;while(g++<60000&&A[2].length<420){const i=Math.floor(rd()*N);if(vd[i]/4<2.6&&vd[i]>2&&vh[i]<30)A[2].push([lonv(i),latv(i),.5+rd()*.3])}
const hinh=[new T.IcosahedronGeometry(.16,0),new T.ConeGeometry(.14,.42,6),new T.ConeGeometry(.09,.36,5)],mu=[0x3f8f35,0x1f5f3a,0x4f9c66];
cay=A.map((a,k)=>{const m=new T.InstancedMesh(hinh[k],vl({color:col(mu[k]),flatShading:true}),a.length);m.castShadow=true;m.userData=a;m.frustumCulled=false;sc.add(m);return m})}
function datcay(){cay.forEach((m,k)=>{m.userData.forEach(([lo,la,s],i)=>{goc.position.set(px(lo),Y(doi(lo,la))*ex+(k?.15:.09)*s,pz(la));goc.scale.setScalar(s);goc.rotation.y=i;goc.updateMatrix();m.setMatrixAt(i,goc.matrix)});m.instanceMatrix.needsUpdate=true})}
/* đảo: hình nón thấp, có viền cát */
const dao=new T.Group();sc.add(dao);for(const[lo,la,r,h]of[[105.92,19.37,.42,.55],[105.96,19.35,.16,.22],[105.83,19.325,.3,.25],[107.34,17.16,.5,.38],[106.5,18.12,.24,.3],[106.55,17.92,.24,.32]]){const a=new T.Mesh(new T.CylinderGeometry(r,r*1.25,.1,14),vl({color:CAT}));a.position.set(px(lo),.02,pz(la));const b=new T.Mesh(new T.ConeGeometry(r*.85,h,8,2),vl({color:col(0x4f9140),flatShading:true}));b.position.set(px(lo),h/2+.05,pz(la));b.castShadow=true;dao.add(a,b)}
/* bãi cá */
const cam2=new T.LineDashedMaterial({color:0xd8fbff,dashSize:.45,gapSize:.3,clippingPlanes:clip,transparent:true,opacity:.85});const ca=new T.Group();sc.add(ca);
for(const[lo,la,a,b]of[[106.5,19.6,2.6,4.2],[106.75,18.55,2.3,4],[107.2,17.5,2.9,3.4],[107.95,16.75,2.6,1.8]]){const p=[];for(let i=0;i<=60;i++){const t=i/60*2*Math.PI;p.push(new T.Vector3(px(lo)+Math.cos(t)*a,.03,pz(la)+Math.sin(t)*b))}const l=new T.Line(new T.BufferGeometry().setFromPoints(p),cam2);l.computeLineDistances();ca.add(l)}
/* ranh giới tỉnh */
const rgM=new T.LineBasicMaterial({color:0xffffff,clippingPlanes:clip});for(const l of D.prov){const p=[];for(let i=0;i<l.length-1;i++)for(let k=0;k<8;k++){const a=l[i][0]+(l[i+1][0]-l[i][0])*k/8,b=l[i][1]+(l[i+1][1]-l[i][1])*k/8;p.push(new T.Vector3(px(a),Y(doi(a,b))+.012,pz(b)))}L.ranh.add(new T.Line(new T.BufferGeometry().setFromPoints(p),rgM))}
/* gió */
const gio=new T.Group();sc.add(gio);const mt=(c)=>{const q=document.createElement('canvas');q.width=128;q.height=4;const k=q.getContext('2d'),g=k.createLinearGradient(0,0,128,0);g.addColorStop(0,c+'20');g.addColorStop(.8,c);g.addColorStop(1,c+'20');k.fillStyle=g;k.fillRect(0,0,128,4);const t=new T.CanvasTexture(q);t.wrapS=T.RepeatWrapping;t.encoding=T.sRGBEncoding;t.repeat.x=3;return t};
const tg=[mt('#ff7a2e'),mt('#7fd4ff')];
for(const[k,ds]of[[0,[[[104.0,17.9,2],[105.0,18.45,5.5],[105.6,18.75,3],[106.1,19.0,1.2]],[[104.9,17.1,2],[105.75,17.65,5.8],[106.35,18.0,3.4],[106.95,18.35,1.2]],[[105.9,16.1,2],[106.65,16.7,5.6],[107.1,17.0,3],[107.7,17.4,1.2]]]],[1,[[[108.3,20.7,3.4],[107.2,20.15,2.8],[106.1,19.6,2]],[[108.4,19.2,3.4],[107.5,18.6,2.8],[106.6,18.05,2.2]],[[108.45,17.9,3.4],[107.9,17.4,2.8],[107.3,16.85,2.2]]]]])for(const d of ds){const c=new T.CatmullRomCurve3(d.map(([a,b,y])=>new T.Vector3(px(a),y,pz(b))));const m=new T.MeshBasicMaterial({map:tg[k],transparent:true,depthWrite:false,clippingPlanes:clip});gio.add(new T.Mesh(new T.TubeGeometry(c,50,.17,8),m));const n=new T.Mesh(new T.ConeGeometry(.5,1.2,14),new T.MeshBasicMaterial({color:col(k?0x7fd4ff:0xff7a2e),clippingPlanes:clip}));n.position.copy(c.getPoint(1));n.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),c.getTangent(1));gio.add(n)}
/* mặt cắt */
const mc=new T.Group();sc.add(mc);let cat=false,vi=18.95;
const daysau=(d)=>-Math.min(1.5,.12+d*.011)/1; // đáy biển minh hoạ
function mauDat(l){return[DATM[0],DATM[1],DATM[2]][l]}
function matcat(){while(mc.children.length){mc.children[0].geometry.dispose();mc.remove(mc.children[0])}phang.constant=cat?pz(vi):1e4;if(!cat)return;const p=[],c=[],i=[];let n=0,xb=null;const z=pz(vi)+.01;
  const tam=(a,b,t0,t1,k0,k1)=>{p.push(a[0],a[1],z,b[0],b[1],z,b[0],t1,z,a[0],t0,z);for(const q of[k0,k0,k1,k1])c.push(q.r,q.g,q.b);i.push(n,n+3,n+1,n+1,n+3,n+2);n+=4};
  const da=col(0x6b4a35),da2=col(0x3e2c24),lo=col(0xe6d79c),nb=col(0x4cc0cf),ns=col(0x0f5f82),cs=col(0xd9c48e);const S=900;let tr=null,cu=null;
  for(let k=0;k<=S;k++){const l=BX[0]+(BX[2]-BX[0])*k/S,h=cao(l,vi),x=px(l);let q;if(h!=null){q={x,y:Y(h)*ex,t:'v',l:loaidat(h,cbien(l,vi),vi)};xb=l}else q={x,y:-.02,t:trongdat(l,vi)?'n':'b',d:xb!=null?(l-xb)*105:5};
    if(cu){if(q.t==='b'||cu.t==='b'){const d0=cu.t==='b'?daysau(cu.d):-.05,d1=q.t==='b'?daysau(q.d):-.05;tam([cu.x,-.02],[q.x,-.02],d0,d1,nb,ns);tam([cu.x,d0],[q.x,d1],DAY,DAY,cs,da2)}
      else if(q.t==='v'&&cu.t==='v'){const m=mauDat(q.l),b0=cu.y-Math.min(.55,.25+cu.y*.2),b1=q.y-Math.min(.55,.25+q.y*.2);tam([cu.x,cu.y],[q.x,q.y],b0,b1,m,m);tam([cu.x,b0],[q.x,b1],DAY,DAY,da,da2)}
      else tam([cu.x,cu.y],[q.x,q.y],DAY,DAY,lo,da2)}cu=q}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.setIndex(i);mc.add(new T.Mesh(g,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,toneMapped:false})))}
function trongdat(x,y){for(const g of D.land){let k=false;for(let i=0,j=g.length-1;i<g.length;j=i++){const[a,b]=g[i],[c,d]=g[j];if((b>y)!==(d>y)&&x<(c-a)*(y-b)/(d-b)+a)k=!k}if(k)return true}return false}
/* ---------- nhãn ---------- */
const P=d=>`<path fill="#fff" d="${d}"/>`;
const HINH={dinh:P('M4 19 12 5l8 14z'),vqg:P('M12 3l5 7h-3l4 6h-5v5h-2v-5H6l4-6H7z'),khoangnuoc:P('M12 4c4 5 6 8 6 10a6 6 0 01-12 0c0-2 2-5 6-10z'),ho:P('M3 10c3-3 6 3 9 0s6 3 9 0v3c-3 3-6-3-9 0s-6-3-9 0zm0 6c3-3 6 3 9 0s6 3 9 0v3c-3 3-6-3-9 0s-6-3-9 0z'),
bt:P('M4 12a8 8 0 0116 0h-7v8h-2v-8z'),dao:P('M3 17h18l-3 3H6zM7 16l5-8 5 8z'),vinh:P('M12 3a2.500 2.500 0 011 4.800V18c3 0 5-2 5-4l2 1c0 4-4 6-8 6s-8-2-8-6l2-1c0 2 2 4 5 4V7.800A2.500 2.500 0 0112 3z'),ca:P('M3 12c4-6 10-6 14-1l4-3v8l-4-3c-4 5-10 5-14-1z'),
rg:P('M12 3l6 8h-3l4 6h-6v4h-2v-4H5l4-6H6z'),cp:P('M12 21C4 18 4 8 12 3c8 5 8 15 0 18zM11 7v11h2V7z'),bo:P('M4 6c2 0 3 1 4 2h8c1-1 2-2 4-2 0 3-1 4-3 5l-1 6-4 3-4-3-1-6C5 10 4 9 4 6z'),td:P('M13 3 5 14h6l-1 7 9-12h-6z'),mo:P('M4 8c5-5 11-5 16 0l-2 1-5-2v13h-2V7L6 9z'),dl:P('M8 6l1-2h6l1 2h4v13H4V6zm4 2.500a4 4 0 100 8 4 4 0 000-8z'),
lu:P('M11 21V9c-3 0-5-2-5-5 3 0 5 1 6 4 1-3 3-4 6-4 0 3-2 5-5 5v3c1-2 3-3 5-3 0 3-2 5-5 5v7z'),lc:P('M9 4c4 0 4 4 6 6s4 3 4 6-3 5-6 4-3-4-5-6-4-2-4-5 2-5 5-5z'),xm:P('M4 20V10l5 3v-3l5 3V4h4l2 16z'),cg:P('M12 3a2.500 2.500 0 011 4.800V18c3 0 5-2 5-4l2 1c0 4-4 6-8 6s-8-2-8-6l2-1c0 2 2 4 5 4V7.800A2.500 2.500 0 0112 3z'),db:P('M11 3h2v3l6 9H5l6-9zM3 16h18l-3 5H6z'),nt:P('M3 12c4-6 10-6 14-1l4-3v8l-4-3c-4 5-10 5-14-1z'),ck:P('M5 3h2v18H5zM8 4h12l-3 4 3 4H8z')};
const CHU={cr:'Cr',dq:'◆',sn:'Sn',au:'Au',dv:'ĐV',mn:'Mn',fe:'Fe',ti:'Ti',cl:'CL'};
const MLOP={nui:'#7a4a2b',song:'#1b7fb5',rung:'#2b7a3a',khoang:'#3b3f55',bien:'#0a8794',khihau:'#c2541b',kinhte:'#d1452b',ranh:'#6a4b93'};
const bt=k=>`<svg viewBox="0 0 24 24" aria-hidden="true">${CHU[k]?`<text x="12" y="16" text-anchor="middle" font-size="11" font-weight="800" fill="#fff">${CHU[k]}</text>`:HINH[k]||''}</svg>`;
const bat=Object.fromEntries(LOP.map(([k,,b])=>[k,!!b]));
const nh=[];const themnhan=(d)=>{const e=document.createElement(d.nuoc?'div':'button');e.className='g '+d.cls;e.style.setProperty('--c',d.c||'');e.innerHTML=d.html;$('nhan').append(e);d.e=e;d.v=new T.Vector3();nh.push(d);return d};
DIEM.forEach((q,i)=>{const[l,k,t,lo,la]=q,chu=['day','ten','tinh'].includes(k);const d=themnhan({l,k,q,lo,la,c:MLOP[l],cls:chu?k:'',chu,ut:k==='tinh'?0:k==='day'?1:l==='kinhte'?2:l==='khoang'?3:k==='dinh'?5:4,html:(chu?'':bt(k))+`<span>${t}</span>`});d.e.setAttribute('aria-label',t);d.e.onclick=()=>chon(d)});
for(const[t,lo,la]of[['VỊNH BẮC BỘ',107.45,19.25],['BIỂN ĐÔNG\nQĐ. Hoàng Sa, QĐ. Trường Sa\n(Việt Nam) ở phía đông',108.0,17.75]])themnhan({nuoc:1,lo,la,l:'',cls:'nuoc',chu:1,ut:9,html:`<span>${t}</span>`});
for(const[t,lo,la,y,c]of[['Gió phơn (đầu mùa hạ)',105.5,17.45,6,'#c2481a'],['Gió mùa Đông Bắc',107.2,18.75,3.3,'#1f6d9e']])themnhan({nuoc:1,lo,la,yy:y,l:'khihau',cls:'nuoc gio',c,chu:1,ut:0,html:`<span>${t}</span>`});
for(const[k,t,lo,la]of[['lao','LÀO',104.35,18.25],['thai','THÁI LAN',104.1,16.95],['td','TRUNG DU VÀ\nMIỀN NÚI PHÍA BẮC',104.95,20.82],['db','ĐỒNG BẰNG\nSÔNG HỒNG',106.1,20.55],['nam','DUYÊN HẢI\nNAM TRUNG BỘ\nVÀ TÂY NGUYÊN',107.72,15.88]]){const d=themnhan({nuoc:1,lo,la,l:'',cls:'nuoc lang',chu:1,ut:k==='thai'?6:-1,html:`<span>${t}</span>`});d.e.onclick=()=>{if(!tim){dong();hienthe(LANG[k][0],LANG[k][2],'Theo Hình 14.1')}}}
let rw=1,rh=1,sel=null,tim=null;
const rong=new Map();
function vename(){const o=[];const cz2=phang.constant;const xs=[...nh].sort((a,b)=>(b===sel)-(a===sel)||a.ut-b.ut);
 for(const d of xs){let hien=(!d.l||bat[d.l]);if(d.q&&khu!=='all'&&d.q[7]&&d.q[7]!==khu)hien=false;if(d===sel)hien=true;const z=pz(d.la);if(z>cz2)hien=false;
  if(hien){const h=cao(d.lo,d.la);d.v.set(px(d.lo),d.yy||(h==null?.25:Y(h)*ex+(d.k==='dinh'?.35:.3)),z).project(cam);if(d.v.z>1||Math.abs(d.v.x)>1.05||Math.abs(d.v.y)>1.05)hien=false}
  if(!hien){if(d.on!==0){d.e.style.display='none';d.on=0}continue}
  if(d.on!==1){d.e.style.display='';d.on=1}
  const x=(d.v.x+1)/2*rw,y=(1-d.v.y)/2*rh;if(!d.w){d.e.classList.remove('gon');d.gon=false;d.w=d.e.offsetWidth;d.hh=d.e.offsetHeight}
  const im=d.chu?0:28,g=d.chu?d.w/2:im/2;const box=[x-g,y-d.hh/2,x-g+d.w,y+d.hh/2],ib=[x-14,y-14,x+14,y+14];
  const va=b=>o.some(q=>b[0]<q[2]+3&&b[2]>q[0]-3&&b[1]<q[3]+1&&b[3]>q[1]-1);
  let gon=false;if(va(box)||box[2]>rw-4&&!d.chu){gon=true}
  if(d.chu){const an=gon&&d!==sel;d.e.style.visibility=an?'hidden':'';if(!an)o.push(box)}
  else{const an=gon&&va([x-9,y-9,x+9,y+9])&&d!==sel&&!tim;d.e.style.visibility=an?'hidden':'';if(!an)o.push(gon?ib:box);if(d.gon!==gon){d.e.classList.toggle('gon',gon);d.gon=gon}}
  d.e.style.transform=`translate(${(x-g).toFixed(1)}px,${(y-d.hh/2).toFixed(1)}px)`}}
/* ---------- camera ---------- */
let bay=null;const sph=new T.Spherical();
function toi(lo,la,xa,az,po,ms=1400,y=0){const hep=Math.min(1,cam.aspect);xa/=Math.pow(hep,cat?.95:.82);const t0=ctl.target.clone(),p0=cam.position.clone().sub(t0);sph.setFromVector3(p0);const s0=[sph.radius,sph.phi,sph.theta];let th=az;while(th-s0[2]>Math.PI)th-=2*Math.PI;while(th-s0[2]<-Math.PI)th+=2*Math.PI;
 return new Promise(r=>{bay={t:performance.now(),ms:giam?1:ms,t0,t1:new T.Vector3(px(lo),y,pz(la)),s0,s1:[xa,po,th],r}})}
const macdinh=(ms)=>toi(106.2,18.15,cam.aspect<1?88:90,-.1,.74,ms);
function chon(d){if(tim){dapan(d);return}sel?.e.classList.remove('chon');sel=d;d.e.classList.add('chon');const[,,t,,,m,n]=d.q;hienthe(t,m,n==='SGK'?'Theo SGK, mục 2 và Hình 14.1':'Kiến thức mở rộng');toi(d.lo,d.la,20,cat?0:sph.setFromVector3(cam.position.clone().sub(ctl.target)).theta,.95,1000)}
function hienthe(t,m,n){$('the').hidden=false;$('the').innerHTML='<button class="x" aria-label="Đóng">×</button><h3></h3><p></p><span class="nguon"></span>';const e=$('the');e.children[1].textContent=t;e.children[2].textContent=m;e.children[3].textContent=n;e.children[0].onclick=dong}
function dong(){$('the').hidden=true;sel?.e.classList.remove('chon');sel=null}
/* chạm vào địa hình */
let dn=null;ren.domElement.addEventListener('pointerdown',e=>{dn=[e.clientX,e.clientY];bay=null;ctl.autoRotate=false;$('xoay').setAttribute('aria-pressed',false)});
ren.domElement.addEventListener('pointerup',e=>{if(!dn||Math.hypot(e.clientX-dn[0],e.clientY-dn[1])>6||tim)return;const b=ren.domElement.getBoundingClientRect(),rc=new T.Raycaster();rc.setFromCamera({x:(e.clientX-b.left)/b.width*2-1,y:1-(e.clientY-b.top)/b.height*2},cam);
 const a=rc.intersectObjects([dat,bien]).filter(q=>q.point.z<phang.constant)[0];if(!a)return;const lo=a.point.x/KX+LON0,la=LAT0-a.point.z/KZ;const h=cao(lo,la);dong();
 if(h!=null){const l=loaidat(h,cbien(lo,la),la);hienthe(h>=50?(h>=500?'Vùng núi phía tây':'Vùng đồi'):l===2?'Cồn cát ven biển':'Đồng bằng chuyển tiếp',`Cao khoảng ${h<50?'dưới 50':Math.round(h/10)*10} m, cách biển khoảng ${Math.round(cbien(lo,la))>=63?'hơn 60':Math.max(1,Math.round(cbien(lo,la)))} km. Loại đất chủ yếu: ${['feralit','phù sa','đất cát'][l]}.`,'Độ cao đã khái quát theo Hình 14.1')}
 else{const v=rc.intersectObjects(nenL)[0];if(v){const q=LANG[v.object.userData.k];hienthe(q[0],q[2],'Theo Hình 14.1');return}}
 if(h==null&&a.object===bien&&!trongdat(lo,la))hienthe('Vùng biển phía đông','Biển và thềm lục địa: đánh bắt hải sản, giao thông vận tải biển, du lịch.','Theo SGK, mục 2')});
/* ---------- giao diện ---------- */
const noiKham=()=>{const e=$('kham');if(khu==='all'){e.innerHTML=`<h2>Ba dải tự nhiên nối tiếp nhau</h2><p>Đi từ tây sang đông, thiên nhiên Bắc Trung Bộ đổi hẳn: núi, rồi đồng bằng hẹp, rồi biển. Chạm một dải để phóng tới.</p><div class="dai">${Object.entries(KHU).map(([k,d])=>`<button data-k="${k}" style="--c:${d.mau}"><b>${d.ten}: ${d.phu.toLowerCase()}</b><span>${d.mota}</span></button>`).join('')}</div><p class="nho">Kéo một ngón để xoay, chụm hai ngón để phóng, chạm biểu tượng hoặc mặt đất để xem thông tin.</p><button class="chinh" id="tour2">Bay từ tây sang đông</button>`;e.querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>datkhu(b.dataset.k));$('tour2').onclick=tour}
 else{const d=KHU[khu];e.innerHTML=`<div class="bang" style="background:${d.mau}"><h2>${d.ten}: ${d.phu.toLowerCase()}</h2><p>${d.mota}</p></div><dl>${d.y.map(([a,b,l])=>`<div><dt>${a}<button class="xem" data-l="${l}">Xem</button></dt><dd>${b}</dd></div>`).join('')}</dl><h2>Hoạt động kinh tế phù hợp</h2><ul class="the" style="--c:${d.mau}">${d.kt.map(x=>`<li>${x}</li>`).join('')}</ul><button class="chinh" id="xemkt">Gắn kinh tế lên mô hình</button>`;
  e.querySelectorAll('.xem').forEach(b=>b.onclick=()=>{if(b.dataset.l==='dat'){doimau('dat')}else chiLop([b.dataset.l])});$('xemkt').onclick=()=>chiLop(['kinhte'])}$('noi').scrollTop=0};
function datkhu(k,giu){if(tim)thoitim();khu=k;dong();if(!giu&&cat)datcat(false);to();document.querySelectorAll('#khu button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.k===k));noiKham();mo('kham');if(k==='all')macdinh();else{const d=KHU[k];toi(...d.vi,d.xa*1.45,d.goc,.85)}}
$('khu').innerHTML=`<button data-k="all" aria-pressed="true">Toàn vùng<small>Bắc Trung Bộ</small></button>`+Object.entries(KHU).map(([k,d])=>`<button data-k="${k}" aria-pressed="false" style="--c:${d.mau}">${d.ten}<small>${{tay:'Đồi núi',giua:'Đồng bằng',dong:'Biển, đảo'}[k]}</small></button>`).join('');
$('khu').onclick=e=>{const b=e.target.closest('button');b&&datkhu(b.dataset.k)};
function lopcn(){for(const[k]of LOP){L[k].visible=bat[k];const i=$('l-'+k);if(i)i.checked=bat[k]}cay.forEach(m=>m.visible=bat.rung);gio.visible=bat.khihau;ca.visible=bat.bien;ren.shadowMap.needsUpdate=true}
function chiLop(a){for(const k in bat)bat[k]=a.includes(k);lopcn();dong()}
$('cong').innerHTML=LOP.map(([k,t])=>`<label class="cong" style="--c:${MLOP[k]}"><i></i><span>${t}</span><input type="checkbox" role="switch" id="l-${k}"></label>`).join('');
$('cong').onchange=e=>{bat[e.target.id.slice(2)]=e.target.checked;lopcn()};$('bathet').onclick=()=>chiLop(LOP.map(l=>l[0]));$('tathet').onclick=()=>chiLop([]);
$('mau').innerHTML=Object.entries(MAU).map(([k,m])=>`<button data-m="${k}">${m.ten}</button>`).join('');$('mau').onclick=e=>e.target.dataset.m&&doimau(e.target.dataset.m);
function doimau(m){mode=m;document.querySelectorAll('#mau button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.m===m));to()}
function datcao(v){ex=v;G.scale.y=v;$('caoo').textContent=v+' lần';datcay();matcat();ren.shadowMap.needsUpdate=true}
$('cao').oninput=e=>datcao(+e.target.value);
function mo(t){document.querySelectorAll('#tab button').forEach(b=>b.setAttribute('aria-selected',b.dataset.t===t));for(const i of['kham','lop','cat','bai','nop'])$(i).hidden=i!==t;if(t==='cat'){if(!cat)datcat(true);vebieu()}}
$('tab').onclick=e=>{const t=e.target.dataset.t;if(!t)return;if(t!=='cat'&&cat){datcat(false);macdinh()}if(t!=='bai'&&tim)thoitim();mo(t);$('noi').scrollTop=0};
/* lát cắt */
const VS=[['Thanh Hoá',19.95],['Nghệ An',18.95],['Hà Tĩnh',18.32],['Quảng Trị',17.45],['Huế',16.36]];
$('visan').innerHTML=VS.map(([t,v])=>`<button data-v="${v}">${t}</button>`).join('');$('visan').onclick=e=>{if(e.target.dataset.v){$('vi').value=e.target.dataset.v;doivi(+e.target.dataset.v,1)}};
$('vi').oninput=e=>doivi(+e.target.value);
function giuavung(){let a=null,b=null;for(let l=103.8;l<108.4;l+=.01)if(cao(l,vi)!=null){a??=l;b=l}return[a,b]}
function doivi(v,b){vi=v;matcat();vebieu();const[a,c]=giuavung();if(b||1){ctl.target.z=pz(vi+.75);if(b)toi((a+c)/2+.35,vi+.75,39,0,1.02,1000,0)}}
function datcat(v){cat=v;if(v){dong();if(khu!=='all'){khu='all';to();document.querySelectorAll('#khu button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.k==='all'));noiKham()}doivi(vi,1)}else matcat();ren.shadowMap.needsUpdate=true}
function vebieu(){const s=$('bieu'),w=s.clientWidth||360,H=230;$('vio').textContent=vi.toFixed(2).replace('.',',')+'° B';document.querySelectorAll('#visan button').forEach(b=>b.setAttribute('aria-pressed',Math.abs(b.dataset.v-vi)<.011));
 let[a,b]=giuavung();const b2=b+Math.max(.3,(b-a)*.35),X=l=>(l-a)/(b2-a)*w,y0=170,m=[];let mx=0;for(let k=0;k<=260;k++){const l=a+(b-a)*k/260,h=cao(l,vi);m.push([l,h??m[m.length-1]?.[1]??5,h==null?1:loaidat(h,cbien(l,vi),vi)]);mx=Math.max(mx,m[k][1])}
 const tr=Math.max(600,Math.ceil(mx/500)*500),yy=h=>y0-h/tr*128;let o='';for(const g of[tr/2,tr])o+=`<line x1="0" x2="${w}" y1="${yy(g)}" y2="${yy(g)}" stroke="#9fc3cb" stroke-dasharray="3 4"/><text x="${w-6}" y="${yy(g)-4}" text-anchor="end" font-size="13" fill="#33525c">${g.toLocaleString('vi')} m</text>`;
 o+=`<path d="M${X(b)} ${y0}H${w}V${H}H${X(b)}z" fill="#1d86a8"/><path d="M${X(b)} ${y0+2}Q${X(b)+(w-X(b))*.4} ${y0+24} ${w} ${y0+34}V${H}H${X(b)}z" fill="#d9c48e"/>`;
 const cm=['#c8623a','#8c9a45','#eccf83'];for(let i=0;i<m.length-1;i++){const[p,h,l]=m[i],[q,k]=m[i+1];o+=`<path d="M${X(p)} ${yy(h)}L${X(q)+.6} ${yy(k)}V${H}H${X(p)}z" fill="${cm[l]}"/>`}
 let kt=m.findLastIndex(q=>q[1]>=50);const km=x=>Math.round(x*105);const bG=kt<0?a:m[kt][0];
 const chu=(x,t)=>`<text x="${x}" y="${H-12}" text-anchor="middle" font-size="14" font-weight="800" fill="#fff" stroke="#0c2b38" stroke-width="3" paint-order="stroke">${t}</text>`;if(X(bG)>52)o+=chu(X((a+bG)/2),'Đồi núi');if(X(b)-X(bG)>74)o+=chu(X((bG+b)/2),'Đồng bằng');o+=chu(X((b+b2)/2),'Biển');o+=`<text x="6" y="17" font-size="13" font-weight="600" fill="#0c2b38">Tây</text><text x="${w-6}" y="17" text-anchor="end" font-size="13" font-weight="600" fill="#0c2b38">Đông</text>`;
 s.setAttribute('viewBox',`0 0 ${w} ${H}`);s.innerHTML=o;
 $('catchu').innerHTML=`<div class="cg">${MAU.dat.cg.map(([c,t])=>`<span><i style="background:${c}"></i>${t}</span>`).join('')}</div><p class="ket">Từ biên giới phía tây ra tới biển ở vĩ tuyến này dài khoảng <b>${km(b-a)} km</b>. Phần đất thấp dưới 50 m tính từ chân đồi ngoài cùng ra biển rộng khoảng <b>${Math.max(1,km(b-bG))} km</b>. Điểm cao nhất trên lát cắt khoảng <b>${(Math.round(mx/10)*10).toLocaleString('vi')} m</b> (theo mô hình). Đáy biển chỉ minh hoạ.</p>`}
new ResizeObserver(()=>{if(!$('cat').hidden)vebieu()}).observe($('noi'));
/* bay tây – đông */
let dangbay=0;async function tour(){const m=++dangbay;if(cat)datcat(false);ctl.autoRotate=false;for(const k of['tay','giua','dong']){if(m!==dangbay)return;datkhu(k);chiLop({tay:['nui','rung','song'],giua:['song','khoang'],dong:['bien']}[k]);if(k==='giua')doimau('dat');else doimau('tunhien');const d=KHU[k];hienthe(d.ten+': '+d.phu.toLowerCase(),d.mota,'Phù hợp: '+d.kt.slice(0,4).join(', ').toLowerCase());await new Promise(r=>setTimeout(r,giam?3000:6500))}
 if(m!==dangbay)return;datkhu('all');chiLop(['kinhte','song']);hienthe('Cơ cấu kinh tế theo chiều tây – đông','Lâm nghiệp ở núi, nông nghiệp ở đồng bằng, thuỷ sản và du lịch ở biển nối tiếp nhau.','Theo SGK, mục 2')}
canhEl.addEventListener('pointerdown',()=>dangbay++,true);$('tab').addEventListener('pointerdown',()=>dangbay++);$('tour').onclick=tour;
/* nhiệm vụ */
const giu=(k,v)=>{try{if(v===undefined)return localStorage.getItem('btb-'+k)||'';localStorage.setItem('btb-'+k,v)}catch{return''}};
$('bai').innerHTML=`<h2>Nhiệm vụ 1: Tìm vị trí trên mô hình</h2><div id="tim"></div>
<h2>Nhiệm vụ 2: Xếp hoạt động kinh tế vào khu vực</h2><p>Chọn khu vực có điều kiện tự nhiên phù hợp nhất.</p><p id="dg" class="ket" aria-live="polite">Đúng 0/${GHEP.length}</p><div id="ghep">${GHEP.map(([t],i)=>`<div class="cau" data-i="${i}"><b>${t}</b><div class="gh"><button data-k="tay">Phía tây</button><button data-k="giua">Ở giữa</button><button data-k="dong">Phía đông</button></div><div class="r nho" aria-live="polite"></div></div>`).join('')}</div>
<h2>Nhiệm vụ 3: Trắc nghiệm nhanh</h2><p id="dt" class="ket" aria-live="polite">Đúng 0/${HOI.length}</p><div id="tn">${HOI.map(([q,a],i)=>`<div class="cau" data-i="${i}"><b>${i+1}. ${q}</b>${a.map((x,k)=>`<button class="l" data-k="${k}">${'ABCD'[k]}. ${x}</button>`).join('')}<div class="r nho" aria-live="polite"></div></div>`).join('')}</div><p><button class="phu" id="lamlai">Làm lại nhiệm vụ 2 và 3</button></p>
<h2>Nhiệm vụ 4: Câu hỏi trong SGK</h2>${SGK.map(([q,g],i)=>`<div class="cau"><b>${q}</b><textarea id="tl${i}" aria-label="Bài làm câu ${i+1}" placeholder="Viết câu trả lời của em…"></textarea><details><summary>Xem gợi ý trả lời</summary><ul>${g.map(x=>`<li>${x}</li>`).join('')}</ul></details></div>`).join('')}<p class="nho">Bài viết được nhớ trên máy của em, chỉ gửi đi khi em bấm nộp bài.</p>
<h2>Nhiệm vụ 5: Hoạt động nhóm</h2><p>Mỗi nhóm khai thác mô hình trong 7 phút, trình bày 2 phút.</p><dl>${NHOM.map(([a,b])=>`<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl>
<h2>Vận dụng ở nhà</h2><p>Chọn một địa phương của Bắc Trung Bộ. Dùng mô hình, viết 8 đến 10 dòng: nơi đó có tài nguyên gì, nên phát triển ngành nào, cần làm gì để giảm thiệt hại do bão, lũ và gió phơn.</p><button class="chinh" onclick="print()">In phiếu học tập</button>`;
SGK.forEach((_,i)=>{const t=$('tl'+i);t.maxLength=900;t.value=Bai.lay('tl'+i,'')||giu('tl'+i);t.oninput=()=>{Bai.dat('tl'+i,t.value);document.dispatchEvent(new Event('baidoi'))}});
const cham=(id,bo,o,ds)=>{$(id).onclick=e=>{const b=e.target.closest('[data-k]'),c=b?.closest('.cau');if(!c||c.dataset.x)return;const i=+c.dataset.i,d=ds(i),ok=b.dataset.k===String(d[0]);c.dataset.x=ok?1:0;Bai.ghi(id==='ghep'?'e':'f',i,ok);b.classList.add(ok?'dung':'sai');c.querySelector(`[data-k="${d[0]}"]`).classList.add('dung');c.querySelector('.r').textContent=(ok?'Đúng. ':'Chưa đúng. ')+d[1];$(bo).textContent=`Đúng ${$(id).querySelectorAll('[data-x="1"]').length}/${o.length}`}};
cham('ghep','dg',GHEP,i=>[GHEP[i][1],GHEP[i][2]]);cham('tn','dt',HOI,i=>[HOI[i][2],HOI[i][3]]);
$('lamlai').onclick=()=>{Bai.xoa('e');Bai.xoa('f');for(const[i,b,o]of[['ghep','dg',GHEP],['tn','dt',HOI]]){$(i).querySelectorAll('.cau').forEach(c=>{delete c.dataset.x;c.querySelector('.r').textContent='';c.querySelectorAll('button').forEach(b=>b.classList.remove('dung','sai'))});$(b).textContent=`Đúng 0/${o.length}`}};
Bai.veNop($('nop'));Bai.hoiTen();
let luu;function vetim(tb=''){$('tim').innerHTML=!tim?`<p>Mô hình sẽ giấu hết tên. Em đọc yêu cầu rồi chạm đúng biểu tượng.</p>${tb?`<p class="ket">${tb}</p>`:''}<button class="chinh" id="bdtim">Bắt đầu thử thách</button>`:`<div class="tim"><p>Câu ${tim.i+1}/${TIM.length} · Đúng ${tim.d}</p><b>${TIM[tim.i]}</b><p>${tb||'Chạm vào biểu tượng trên mô hình.'}</p><button class="phu" id="thoitim" style="color:#0c2b38">Dừng</button></div>`;if(tim)$('thoitim').onclick=()=>thoitim();else $('bdtim').onclick=()=>{khu='all';to();luu={...bat};tim={i:0,d:0};Bai.xoa('d');chiLop(['song','rung','khoang','bien']);canhEl.classList.add('dotim');macdinh();vetim();nhactim()}}
function nhactim(t=''){hienthe('Tìm: '+TIM[tim.i],t||'Chạm đúng biểu tượng trên mô hình.',`Câu ${tim.i+1}/${TIM.length} · Đúng ${tim.d}`)}
function dapan(d){const ok=d.q[2]===TIM[tim.i],cu=TIM[tim.i];if(ok)tim.d++;Bai.ghi('d',tim.i,ok);const t=ok?`Đúng rồi, đó là ${cu}.`:`Chưa đúng, em vừa chạm ${d.q[2]}. ${cu} thuộc ${KHU[DIEM.find(q=>q[2]===cu)[7]].ten.toLowerCase()}.`;tim.i++;if(tim.i>=TIM.length){const k=tim.d;thoitim(`Hoàn thành: đúng ${k}/${TIM.length}.`);hienthe(`Đúng ${k}/${TIM.length}`,t,'Thử thách tìm vị trí')}else{vetim(t);nhactim(t)}}
function thoitim(t){tim=null;canhEl.classList.remove('dotim');if(luu)Object.assign(bat,luu);luu=null;lopcn();dong();vetim(t||'')}
/* nút */
const zo=k=>{ctl.autoRotate&&0;const v=cam.position.clone().sub(ctl.target),l=Math.min(150,Math.max(6,v.length()*k));sph.setFromVector3(v);bay={t:performance.now(),ms:giam?1:300,t0:ctl.target.clone(),t1:ctl.target.clone(),s0:[sph.radius,sph.phi,sph.theta],s1:[l,sph.phi,sph.theta]}};
$('to').onclick=()=>zo(.72);$('nho').onclick=()=>zo(1.38);$('xoay').onclick=()=>{ctl.autoRotate=!ctl.autoRotate;$('xoay').setAttribute('aria-pressed',ctl.autoRotate)};$('lai').onclick=()=>{ctl.autoRotate=false;$('xoay').setAttribute('aria-pressed',false);datkhu('all')};
/* toàn màn hình: dùng chế độ của trình duyệt nếu có (iPhone không có), luôn cho mô hình phủ kín trang */
const app=$('app'),fsEl=()=>document.fullscreenElement||document.webkitFullscreenElement;
function khung(){if(cat)doivi(vi,1);else if(khu==='all')macdinh(700);else{const d=KHU[khu];toi(...d.vi,d.xa*1.45,d.goc,.85,700)}}
function mobang(v){app.classList.toggle('mobang',v);$('bang').setAttribute('aria-expanded',v);cothu();if(v&&!$('cat').hidden)vebieu()}
function toan(v){if(app.classList.contains('toan')===v)return;app.classList.toggle('toan',v);mobang(false);$('full').setAttribute('aria-pressed',v);$('full').title=v?'Thoát toàn màn hình':'Toàn màn hình';$('full').setAttribute('aria-label',$('full').title);setTimeout(()=>{cothu();khung()},250)}
$('full').onclick=()=>{const v=!app.classList.contains('toan'),r=document.documentElement;try{const p=v?(r.requestFullscreen||r.webkitRequestFullscreen)?.call(r):fsEl()&&(document.exitFullscreen||document.webkitExitFullscreen).call(document);p?.catch?.(()=>{})}catch{}toan(v)};
$('bang').onclick=()=>mobang(!app.classList.contains('mobang'));
for(const s of['fullscreenchange','webkitfullscreenchange'])document.addEventListener(s,()=>{if(!fsEl())toan(false)});
addEventListener('keydown',e=>{if(e.key==='Escape')app.classList.contains('mobang')?mobang(false):toan(false)});
/* chạy */
function cothu(){rw=canhEl.clientWidth;rh=canhEl.clientHeight;ren.setSize(rw,rh);cam.aspect=rw/rh;const m=$('app').classList.contains('mobang'),d=innerWidth<=860&&innerHeight>innerWidth;/* dịch mô hình khỏi bảng đang mở */cam.setViewOffset(rw,rh,m&&!d?Math.min(410,rw-94)/2+30:0,m&&d?rh*.2:0,rw,rh)}
const ro=new ResizeObserver(cothu);ro.observe(canhEl);cothu();
doimau('tunhien');datcao(14);lopcn();noiKham();vetim();
cam.position.set(-30,70,70);ctl.target.set(0,0,0);macdinh(1900);
document.fonts?.ready.then(()=>nh.forEach(d=>d.w=0));$('cho').remove();
const kim=$('phuonghuong').firstElementChild;
function chay(t){requestAnimationFrame(chay);if(document.hidden)return;
 if(bay){const k=Math.min(1,(t-bay.t)/bay.ms),e=k<0?0:k<.5?4*k**3:1-((-2*k+2)**3)/2;ctl.target.lerpVectors(bay.t0,bay.t1,e);const m=i=>bay.s0[i]+(bay.s1[i]-bay.s0[i])*e;cam.position.setFromSphericalCoords(m(0),m(1),m(2)).add(ctl.target);if(k>=1){const r=bay.r;bay=null;r&&r()}}
 ctl.update();if(!giam){ts.offset.y=-(t*.00012)%1;tg.forEach(q=>q.offset.x=-(t*.0004)%1)}
 kim.style.transform=`rotate(${ctl.getAzimuthalAngle()}rad)`;ren.render(sc,cam);vename()}
if(location.hash==='#toan-man-hinh')toan(true);
requestAnimationFrame(chay);window.BTB={datkhu,mo,chiLop,doimau,datcat};
}
