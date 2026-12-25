/* Tela de acesso: abertura 3D sobre o formulário de login */
(() => {
const TRES='assets/vendor/three-0.160.1.min.js',CHAVE='ts-abertura';
let inst=null,lib=null;
const carregar=()=>lib||(lib=new Promise((ok,no)=>{if(window.THREE)return ok();const t=document.createElement('script');t.src=TRES;t.onload=ok;t.onerror=()=>{lib=null;no()};document.head.append(t)}));

function criarCena(direto){
const{LOGO,pencil,rnd,cl,ss,mix}=FC3D,PI=Math.PI,TI=4.4;
const still=matchMedia('(prefers-reduced-motion:reduce)').matches;
let seen=false;try{seen=!!localStorage.getItem(CHAVE);localStorage.setItem(CHAVE,'1')}catch(e){}
const cena=document.createElement('div');cena.className='ab-cena';cena.setAttribute('aria-hidden','true');
cena.innerHTML=`<canvas class="ab-folha"></canvas><canvas class="ab-fundo"></canvas><canvas class="ab-gl"></canvas><canvas class="ab-notas"></canvas>
<div class="ab-fim"><img class="ab-sim" src="assets/simbolo-flowcore.png" alt=""><img class="ab-marca" src="assets/logo-the-standard-preta.png" alt=""></div>`;
document.body.append(cena);
const q=c=>cena.querySelector(c),sheet=q('.ab-folha'),back=q('.ab-fundo'),gl=q('.ab-gl'),ov=q('.ab-notas'),o=ov.getContext('2d'),fim=q('.ab-fim'),sym=q('.ab-sim'),brand=q('.ab-marca');
const ctl=new AbortController(),on=(t,e,f)=>t.addEventListener(e,f,{signal:ctl.signal});
let W=1,H=1,small=innerWidth<=860,area={x:0,y:0,w:1,h:1},aN,aB,uN=60,uB=60,ppu=60,dist=30,panel=null,lead=null,ren=null,scene,cam,P,T,uRes,v3,raf=0,prev=0,vivo=true,aoFim=null;
const st={cur:'P',t:0,dir:1,hold:0,A:0,At:0,login:false,done:false,f:0,mx:0,my:0,sx:0,sy:0,clock:0,in:false,p:0};
function drawSheet(){
 const d=Math.min(devicePixelRatio||1,2),c=sheet.getContext('2d');sheet.width=W*d;sheet.height=H*d;c.scale(d,d);
 c.fillStyle='#f4f7fb';c.fillRect(0,0,W,H);
 for(let i=0,s=16;i*s<Math.max(W,H);i++){c.strokeStyle=i%5?'rgba(30,76,139,.055)':'rgba(30,76,139,.13)';c.lineWidth=1;c.beginPath();
  c.moveTo(i*s+.5,0);c.lineTo(i*s+.5,H);c.moveTo(0,i*s+.5);c.lineTo(W,i*s+.5);c.stroke()}
 /* moldura */
 const m=small?8:18;c.strokeStyle='rgba(30,76,139,.5)';c.lineWidth=1.2;c.strokeRect(m,m,W-2*m,H-2*m);
 if(!small){c.font='400 12px "IBM Plex Mono",monospace';c.fillStyle='rgba(30,76,139,.75)';c.textAlign='center';c.textBaseline='middle';
  for(let i=0;i<8;i++){const x=m+(W-2*m)*(i+.5)/8;c.fillText(i+1,x,9);c.fillText(i+1,x,H-9);if(i){const q=m+(W-2*m)*i/8;c.beginPath();c.moveTo(q,3);c.lineTo(q,m);c.moveTo(q,H-3);c.lineTo(q,H-m);c.stroke()}}
  for(let i=0;i<5;i++){const y=m+(H-2*m)*(i+.5)/5;c.fillText('ABCDE'[i],9,y);c.fillText('ABCDE'[i],W-9,y);if(i){const q=m+(H-2*m)*i/5;c.beginPath();c.moveTo(3,q);c.lineTo(m,q);c.moveTo(W-3,q);c.lineTo(W-m,q);c.stroke()}}}
 /* vista frontal do flange ao fundo, a lápis */
 drawBack(d)}
function drawBack(d){
 const q0=back,c=q0.getContext('2d');q0.width=W*d;q0.height=H*d;c.scale(d,d);
 const cx=aN.x+aN.w*.5,cy=aN.y+aN.h*.5,R=Math.min(aN.h*.43,aN.w*.36);
 c.strokeStyle='rgba(30,76,139,.15)';c.lineWidth=1;
 const ring=(r,s)=>{for(let i=0;i<2;i++){c.beginPath();c.ellipse(cx+rnd(s+i)*1.6,cy+rnd(s+i+4)*1.6,r*(1+rnd(s+i)*.004),r,rnd(s),0,2*PI+.12);c.stroke()}};
 ring(R,1);ring(R*.7,2);ring(R*.63,3);
 c.setLineDash([14,5,3,5]);c.beginPath();c.arc(cx,cy,R*.85,0,2*PI);c.stroke();
 for(let i=0;i<6;i++){const a=i*PI/6;c.beginPath();c.moveTo(cx-Math.cos(a)*R*1.12,cy-Math.sin(a)*R*1.12);c.lineTo(cx+Math.cos(a)*R*1.12,cy+Math.sin(a)*R*1.12);c.stroke()}
 c.setLineDash([]);
 for(let i=0;i<12;i++){const a=(i+.5)*PI/6;c.beginPath();c.arc(cx+Math.cos(a)*R*.85,cy+Math.sin(a)*R*.85,R*.052,0,2*PI);c.stroke()}
 c.lineWidth=1.4;for(const q of LOGO.arms){c.beginPath();q.forEach((p,i)=>c[i?'lineTo':'moveTo'](cx+p[0]*R*.63,cy-p[1]*R*.63));c.closePath();c.stroke()}
 c.beginPath();c.arc(cx,cy,LOGO.d*R*.63,0,2*PI);c.stroke();
}


function pt(E,p){v3.set(...p);E.g.localToWorld(v3);v3.project(cam);return[(v3.x+1)/2*W,(1-v3.y)/2*H]}
function overlay(E,tau,k,al){
 o.clearRect(0,0,W,H);if(!E||al<=0)return;
 o.strokeStyle=o.fillStyle='#1e4c8b';o.lineWidth=1;const fs=small?12.5:14;o.font=`italic 400 ${fs}px "IBM Plex Mono",monospace`;
 /* linha de centro e linhas de construção que varrem a folha */
 const a=pt(E,[-7.2,0,0]),b=pt(E,[7.2,0,0]),s=ss(0,1.5,tau);
 o.globalAlpha=.55*al;o.setLineDash([22,6,4,6]);o.beginPath();o.moveTo(a[0],a[1]);o.lineTo(mix(a[0],b[0],s),mix(a[1],b[1],s));o.stroke();o.setLineDash([]);
 const c=ss(.1,1.2,tau)*(1-ss(2.6,4,tau)*.72);
 o.globalAlpha=.34*c*al;[[-6.2,1.45],[6.2,1.45],[-6.2,-1.9],[6.2,-1.9]].forEach((p,i)=>{const q=pt(E,[p[0],p[1],0]);const e=ss(.1+i*.12,1+i*.12,tau);
  pencil(o,q[0],mix(q[1],area.y,e),q[0],mix(q[1],area.y+area.h,e),i+20,8);if(i%2===0){const z=pt(E,[6.2,p[1],0]);pencil(o,q[0]-40,q[1],mix(q[0],z[0]+40,e),mix(q[1],z[1],e),i+30,8)}});
 FC3D.anotar(o,E,{cam,W,H,area,ppu,small},ss(3.5,4.3,tau)*al*k,tau)}
function layout(){
 W=innerWidth;H=innerHeight;small=W<=860;const d=Math.min(devicePixelRatio||1,small?1.75:2);
 const r=panel?panel.getBoundingClientRect():{width:372,height:330};
 aB={x:small?6:34,y:small?66:34,w:W-(small?12:68),h:H-(small?80:68)};
 area=aN=small?{x:12,y:16,w:W-24,h:Math.max(150,H-r.height-38)}:{x:34,y:34,w:W-Math.max(W*.045,34)-r.width-34-44,h:H-68};
 ov.width=W*d;ov.height=H*d;o.setTransform(d,0,0,d,0,0);drawSheet();
 uN=Math.min(aN.w/13.9,aN.h/(small?6.4:7.6));uB=Math.max(uN,Math.min(aB.w/(small?12.9:13.6),aB.h/6.9));stage();
 if(ren){ren.setPixelRatio(d);ren.setSize(W,H,false);uRes.value.set(W,H);cam.aspect=W/H}
 if(!st.in)back.style.transform=toCenter(H/2,small?1:1.3);
 const z=symSize();sym.style.width=z+'px';brand.style.top=`calc(42% + ${z/2+34}px)`}
function stage(){const k=st.p*st.p*(3-2*st.p);area={x:mix(aB.x,aN.x,k),y:mix(aB.y,aN.y,k),w:mix(aB.w,aN.w,k),h:mix(aB.h,aN.h,k)};ppu=mix(uB,uN,k);dist=H/(2*Math.tan(11*PI/180)*ppu)}
const toCenter=(y,e)=>`translate(${W/2-aN.x-aN.w/2}px,${y-aN.y-aN.h/2}px)`+(e>1?` scale(${e})`:'');
const symSize=()=>Math.min(W*.6,H*.4,340);
function camera(c,dd){const cx=mix(area.x+area.w/2,W/2,c),cy=mix(area.y+area.h/2,H*.42,c);cam.position.set(0,0,dd);cam.lookAt(0,0,0);cam.setViewOffset(W,H,W/2-cx,H/2-cy,W,H);cam.updateMatrixWorld()}
function abrir(foco=true){if(st.in)return;st.in=true;lead?.classList.remove('ab-topo');panel?.classList.remove('ab-espera');back.style.transform='';
 if(foco&&!small)setTimeout(()=>{if(!st.done)panel?.querySelector('input[name=email]')?.focus({preventScroll:true})},950)}
function frame(now){if(!vivo)return;raf=requestAnimationFrame(frame);const dt=Math.min(.08,(now-prev)/1000||.016);prev=now;step(dt)}
function step(dt){
 st.clock+=dt;st.sx+=(st.mx-st.sx)*cl(dt*3.5);st.sy+=(st.my-st.sy)*cl(dt*3.5);
 st.A+=(st.At-st.A)*cl(dt*2.6);
 const sp=st.dir>0?(seen||st.login?1.9:1.3):(st.login?4.5:2.6);
 st.t+=dt*sp*st.dir;
 if(st.t>=TI){st.t=TI;if(!st.login)st.hold+=dt;if(st.login&&st.cur==='P'||!st.login&&st.hold>(st.cur==='P'?15:12)){st.dir=-1;st.hold=0}}
 if(st.dir<0&&st.t<=0){st.t=0;st.dir=1;st.cur=st.login?'T':st.cur==='P'?'T':'P'}
 if(st.login&&st.cur==='P'&&st.dir>0)st.dir=-1;
 if(!st.in&&st.t>4)abrir();
 if(st.in&&st.p<1){st.p=Math.min(1,st.p+dt/1.25);stage()}
 const E=st.cur==='P'?P:T,t=st.t;P.g.visible=E===P;T.g.visible=E===T;
 E.U.draw.value=mix(-7.8,7.8,ss(0,1.7,t));E.U.real.value=mix(-8.4,8.6,ss(1.1,2.9,t));E.U.flat.value=0;
 const k=ss(2.5,4.1,t);
 if(E===T)T.shape(1.75,2.5);
 E.open(k,dt,true,E===T?st.A:0);
 const q=st.clock*.32;E.g.rotation.set(.27+st.sy*.2+Math.sin(q*.7)*.03,E.yaw+Math.sin(q)*.2+st.sx*.38,0,'XYZ');E.g.position.set(0,E===T?-.2:.05,0);
 const near=E===T?1-st.A*.3:1;
 let c=0,dd=dist*near,al=1;
 if(st.done&&E===T&&st.A>.985){st.f+=dt*(seen?1.7:1);final()}
 else{camera(c,dd);overlay(E,t,k,E===T?1-ss(.25,.7,st.A):1)}
 ren.render(scene,cam)}
function final(){
 const f=st.f,a=ss(0,1.5,f),b=ss(1.0,2.5,f),m=ss(1.9,3.5,f),z=symSize();
 T.fl.visible=false;
 const q=T.g.rotation;q.set(mix(q.x,0,a),mix(q.y,-PI/2,a),0);T.g.position.y=mix(-.2,0,a);
 /* o conjunto passa pela câmera; o rotor fica */
 const go=b*b*46;T.body.position.x=go;T.dn.position.x=1.42+go*1.15;T.up.position.x=-1.42-b*3;T.up.scale.setScalar(Math.max(1e-3,1-b));T.up.visible=b<.99;
 T.body.visible=T.dn.visible=b<.99;
 T.shape(mix(1.75,.12,m),2.5*(1-m));T.hoop.scale.x=mix(1,.4,m);T.shaft.scale.x=mix(1,.06,m);
 const s0=T.s0??(T.s0=T.spin),turn=Math.ceil((s0+9)/(2*PI))*2*PI;T.rot.rotation.x=f<3.6?mix(s0,turn,1-Math.pow(1-cl(f/3.6),2.4)):turn;
 T.U.draw.value=99;T.U.real.value=99;T.U.flat.value=ss(2.7,3.6,f);
 const want=H*1.14*2/(2*Math.tan(11*PI/180)*z*.925);camera(ss(0,1.8,f),mix(dist*.7,want,ss(.4,3.2,f)));
 o.clearRect(0,0,W,H);
 if(f>3.75)fim.classList.add('ligado');
 if(f>5.4)concluir()}

function concluir(){if(aoFim){const f=aoFim;aoFim=null;cancelAnimationFrame(raf);f()}}
function poster(){abrir();st.p=1;stage();st.t=TI;for(let i=0;i<3;i++)step(.016);st.t=TI;st.dir=1}
const digitos=()=>[...panel.querySelectorAll('.otp-box')].filter(d=>d.value).length;
function ligar(p){
 panel=p;lead=document.querySelector('.login-lead');if(!st.in){p.classList.add('ab-espera');lead?.classList.add('ab-topo')}
 st.At=0;st.login=false;st.hold=0;
 const mail=p.querySelector('input[name=email]');
 mail.addEventListener('input',()=>{st.login=mail.value.length>0;st.At=Math.min(.3,mail.value.length*.02);if(!st.login)st.hold=0});
 p.querySelector('.otp-boxes').addEventListener('input',conta);p.querySelector('.otp-boxes').addEventListener('paste',()=>setTimeout(conta));p.querySelector('.otp-boxes').addEventListener('keyup',conta)}
function conta(){st.login=true;st.At=.36+digitos()*.64/6}
function encerrar(){
 /* a cena passa à frente, com uma cópia do painel que se apaga */
 return new Promise(ok=>{
  aoFim=ok;st.done=true;st.login=true;st.At=1;abrir(false);
  for(const e of[panel]){if(!e?.isConnected)continue;const r=e.getBoundingClientRect(),c=e.cloneNode(true),v=e.querySelectorAll('input');
   c.querySelectorAll('input').forEach((x,i)=>{x.value=v[i].value;x.tabIndex=-1});c.querySelectorAll('[id]').forEach(x=>x.removeAttribute('id'));c.removeAttribute('id');
   c.style.cssText=`position:fixed;left:${r.left}px;top:${r.top}px;right:auto;bottom:auto;width:${r.width}px;transform:none;margin:0`;c.inert=true;cena.append(c);c.offsetWidth;c.classList.add('ab-saindo')}
  cena.classList.add('ab-frente');back.style.opacity=.4;back.style.transform=toCenter(H*.42,1);
  setTimeout(concluir,9000);
  if(!ren||still){gl.style.opacity=0;o.clearRect(0,0,W,H);cancelAnimationFrame(raf);fim.classList.add('ligado');setTimeout(concluir,1300)}})}
function destruir(suave){if(!vivo)return;vivo=false;cancelAnimationFrame(raf);ctl.abort();
 const f=()=>{cena.remove();if(ren){ren.dispose();ren.forceContextLoss()}};
 if(suave){cena.classList.add('ab-some');setTimeout(f,650)}else f()}
on(window,'pointermove',e=>{if(e.pointerType==='touch'&&e.target.closest?.('.login-panel'))return;st.mx=e.clientX/W*2-1;st.my=e.clientY/H*2-1});
on(window,'pointerdown',()=>{if(!st.done)abrir()});on(window,'keydown',()=>{if(!st.done)abrir()});
on(window,'resize',()=>{layout();if(ren&&still)poster()});
return{st,ligar(p){ligar(p);layout();if(direto)abrir(false)},encerrar,destruir,
 enviado(){st.login=true;st.At=.36},
 iniciar(){
  const limite=setTimeout(()=>abrir(),2500);
  carregar().then(()=>{
   if(!vivo)return;
   try{ren=new THREE.WebGLRenderer({canvas:gl,antialias:true,alpha:true})}catch(e){ren=null}
   clearTimeout(limite);if(!ren)return abrir();
   v3=new THREE.Vector3();cam=new THREE.PerspectiveCamera(22,1,.5,200);({scene,uRes,P,T}=FC3D.criar(ren,small));
   scene.add(P.g,T.g);if(st.in){st.p=1}
   layout();if(st.done)return;if(still)poster();else raf=requestAnimationFrame(n=>{prev=n;frame(n)})
  }).catch(()=>{clearTimeout(limite);abrir()})}}}

window.Abertura={
 mostrar(panel,direto){try{
  if(!window.FC3D||!panel)return;
  if(inst&&inst.st.done){inst.destruir();inst=null}
  if(inst)return inst.ligar(panel);
  inst=criarCena(direto);inst.ligar(panel);inst.iniciar()}catch(e){console.error('Abertura:',e);inst?.destruir();inst=null;document.querySelectorAll('.ab-cena').forEach(x=>x.remove());panel.classList.remove('ab-espera');document.querySelector('.login-lead')?.classList.remove('ab-topo')}},
 codigoEnviado(){inst?.enviado()},
 async concluir(tarefa){
  if(!inst)return tarefa;const i=inst;let fim;
  try{fim=i.encerrar()}catch(e){fim=null}
  await Promise.all([tarefa,fim]);if(inst===i){inst=null;i.destruir(true)}},
 fechar(){inst?.destruir();inst=null}
};
})();
