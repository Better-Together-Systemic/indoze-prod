{
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const KEY='ninho-indez-v1';
const AREAS=['Saúde','Vínculos','Trabalho','Prosperidade','Alegria','Propósito'];
const EC=['#f29bb2','#a98fe6','#6fb6ea','#f39a5f','#5fcab8','#ef7d72'];
const KINDS=['Apoio','Habilidade','Experiência'];
const fresh=()=>({s:0,obj:'',mem:'',strips:[],eggs:AREAS.map(a=>({a,w:''})),dec:'',reach:[],sup:'',first:'',temp:false,kind:0});
let st=fresh();
/* o que vem do localStorage é tratado como não confiável: só entra o que tem o formato esperado */
function clean(v){
  const f=fresh();if(!v||typeof v!=='object')return f;
  const str=(x,n)=>typeof x==='string'?x.slice(0,n):'';
  f.s=Number.isInteger(v.s)&&v.s>=0&&v.s<=5?v.s:0;
  f.obj=str(v.obj,40);f.mem=str(v.mem,500);f.dec=str(v.dec,500);f.first=str(v.first,120);
  f.temp=v.temp===true;f.kind=[0,1,2].includes(v.kind)?v.kind:0;
  f.strips=Array.isArray(v.strips)?v.strips.filter(x=>x&&typeof x.t==='string'&&x.t.trim()).slice(0,7).map(x=>({t:x.t.slice(0,22),k:str(x.k,20)})):[];
  if(Array.isArray(v.eggs))v.eggs.slice(0,6).forEach((e,i)=>{if(e&&typeof e==='object')f.eggs[i]={a:str(e.a,24)||AREAS[i],w:str(e.w,500)}});
  f.reach=Array.isArray(v.reach)?[...new Set(v.reach.filter(i=>Number.isInteger(i)&&i>=0&&i<6))]:[];
  f.sup=f.strips.some(x=>x.t===v.sup)?v.sup:'';
  return f;
}
try{st=clean(JSON.parse(localStorage.getItem(KEY)))}catch(e){st=fresh()}
const save=()=>{if(st.temp)return;try{localStorage.setItem(KEY,JSON.stringify(st))}catch(e){}};

/* ---------- desenho do ninho ---------- */
const SLOTS=[0,1,2,3,4,5,6].map(i=>{const y=210+i*18;return `M${34+i*10} ${y-16} Q200 ${y+24} ${366-i*10} ${y-16}`});
const TINT=['#f3dfa8','#ead39a','#f6e6bd','#e6cc8e','#f0dcaa','#f8ebc8','#e3c785'];
function eggSvg(x,y,fill,r=1,cls='',ring=''){return `<g class="${cls}" transform="translate(${x} ${y}) scale(${r})"><ellipse cx="3" cy="30" rx="20" ry="6" fill="#0005"/><path d="M0-30C15-30 22-6 22 8 22 22 12 30 0 30-12 30-22 22-22 8-22-6-15-30 0-30Z" fill="${fill}" stroke="${ring||'#5a3a0e55'}" stroke-width="${ring?3.5:2}"/><path d="M-12-14C-9-22-4-25 2-25" stroke="#fff8" stroke-width="4" fill="none" stroke-linecap="round"/></g>`}
const NIMG='/meuninho2027/ninho.jpg';
const SPR={"s":{"x":111.5,"y":98.0,"w":55.0,"h":64.5,"d":"/meuninho2027/ovo-s.webp"},"v":{"x":160.0,"y":67.0,"w":53.0,"h":65.5,"d":"/meuninho2027/ovo-v.webp"},"t":{"x":213.5,"y":76.0,"w":55.0,"h":66.5,"d":"/meuninho2027/ovo-t.webp"},"p":{"x":227.0,"y":136.5,"w":56.0,"h":67.5,"d":"/meuninho2027/ovo-p.webp"},"a":{"x":118.0,"y":157.0,"w":55.5,"h":68.0,"d":"/meuninho2027/ovo-a.webp"},"o":{"x":62.5,"y":126.5,"w":52.5,"h":65.0,"d":"/meuninho2027/ovo-o.webp"},"i":{"x":168.0,"y":121.5,"w":59.5,"h":75.0,"d":"/meuninho2027/ovo-i.webp"}};
const KEYS=['s','v','t','p','a','o'];
const cen=k=>[SPR[k].x+SPR[k].w/2,SPR[k].y+SPR[k].h/2];
const EGG=KEYS.map(cen);const [IX,IY]=cen('i');
const spr=(k,cls='')=>`<g class="${cls}"><image href="${SPR[k].d}" x="${SPR[k].x}" y="${SPR[k].y}" width="${SPR[k].w}" height="${SPR[k].h}"/></g>`;
function drawNest(svg,o={}){
  const strips=o.strips??st.strips, full=o.full??false, id=svg.id;
  let h=`<defs><radialGradient id="gl${id}"><stop offset="0" stop-color="#fff7c2" stop-opacity=".95"/><stop offset=".5" stop-color="#ffd447" stop-opacity=".5"/><stop offset="1" stop-color="#ffd447" stop-opacity="0"/></radialGradient>
  <radialGradient id="vg${id}" cx=".5" cy=".5" r=".55"><stop offset=".72" stop-color="#fff"/><stop offset="1" stop-color="#000"/></radialGradient>
  <mask id="mk${id}"><rect x="0" y="0" width="400" height="251" fill="url(#vg${id})"/></mask></defs>`;
  h+=`<image href="${NIMG}" x="0" y="0" width="400" height="251" preserveAspectRatio="none" mask="url(#mk${id})"/>`;
  KEYS.forEach((k,i)=>{if(o.eggsAll!==undefined?o.eggsAll:st.eggs[i]?.w)h+=spr(k,o.pop===i?'pop':'')});
  if(full||o.ghost){h+=`<circle cx="${IX}" cy="${IY}" r="58" fill="url(#gl${id})" opacity=".35"/>`+spr('i',full?'drop':'');
    if(full)st.reach.forEach(i=>{const [x,y]=EGG[i];h+=`<line x1="${IX}" y1="${IY}" x2="${x}" y2="${y}" stroke="#ffe39a" stroke-width="3.5" stroke-dasharray="2 8" stroke-linecap="round"/>`});}
  const RW=[[330,262],[300,292],[260,320],[200,348]];let ri=0,row=[],rowsT=[];
  strips.slice(0,7).forEach((x,i)=>{const w=Math.min(240,Math.max(56,(x.t.length+1)*8.6+18));const used=row.reduce((a,b)=>a+b.w+6,0);if(row.length&&used+w>RW[ri][0]&&ri<3){rowsT.push(row);row=[];ri++}row.push({t:x.t,w,i})});if(row.length)rowsT.push(row);
  rowsT.forEach((rw,ri)=>{const tot=rw.reduce((a,b)=>a+b.w,0)+(rw.length-1)*6;let x=200-tot/2;rw.forEach(tg=>{const cx=x+tg.w/2,cy=RW[ri][1],rot=((tg.i*37)%9)-4;
    h+=`<g class="${o.anim===tg.i?'pop':''}"><g transform="translate(${cx.toFixed(1)} ${cy}) rotate(${rot})"><rect x="${(-tg.w/2+2).toFixed(1)}" y="-13" width="${tg.w.toFixed(1)}" height="30" rx="3" fill="#0006"/><rect x="${(-tg.w/2).toFixed(1)}" y="-16" width="${tg.w.toFixed(1)}" height="30" rx="3" fill="#f7eed6" stroke="#cdb98d"/><text x="0" y="4.5" text-anchor="middle" font-family="Lora,Georgia,serif" font-style="italic" font-size="16" font-weight="700" fill="#3a2508">#${esc(tg.t)}</text></g></g>`;x+=tg.w+6})});
  const lastY=rowsT.length?RW[rowsT.length-1][1]+20:256;
  svg.setAttribute('viewBox',`0 0 400 ${Math.max(256,lastY)}`);
  svg.innerHTML=h;
}
const css=document.createElement('style');
css.textContent=`.weave{stroke-dasharray:420;stroke-dashoffset:420;animation:wv .9s ease forwards}@keyframes wv{to{stroke-dashoffset:0}}.pop{animation:pp .7s cubic-bezier(.3,1.6,.5,1) both;transform-box:fill-box;transform-origin:50% 100%}@keyframes pp{from{transform:scale(.6)}}.drop{animation:dp 1s cubic-bezier(.3,1.4,.5,1) both}@keyframes dp{from{transform:translateY(-70px);opacity:0}}@media (prefers-reduced-motion:reduce){.weave,.drop,.pop{animation:none;stroke-dashoffset:0}}`;
document.head.append(css);

/* ---------- navegação ---------- */
$('#dots').innerHTML=[1,2,3,4,5].map(()=>'<i></i>').join('');
function show(n,how){
  n=Math.max(0,Math.min(5,n));
  /* how: undefined = nova etapa no histórico; 'pop' = veio do voltar do navegador; 'replace' = troca a atual */
  const d=(history.state&&Number.isInteger(history.state.d))?history.state.d:0;
  if(how==='replace'||how==='init')history.replaceState({s:n,d:how==='init'?0:d},'');
  else if(how!=='pop'&&!(history.state&&history.state.s===n))history.pushState({s:n,d:d+1},'');
  $('#sheet').classList.remove('on');$('#modal').classList.remove('on');
  st.s=n;save();
  $$('.step').forEach(s=>s.classList.toggle('on',+s.dataset.s===n));
  $$('#dots i').forEach((d,i)=>d.classList.toggle('on',i<n));
  render();scrollTo({top:0,behavior:'smooth'});
}
function render(){
  const s=st.s;
  if(s===0)drawNest($('#nest0'),{strips:[{t:'Coragem'},{t:'Bisa'},{t:'Vida'},{t:'IndezTerapiaEliSimões'}],ghost:true});
  if(s===1){$('#mem').value=st.mem;$('#obj').value=st.obj||''}
  if(s===2){
    drawNest($('#nest2'),{eggs:false});
    $('#kinds').innerHTML=KINDS.map((k,i)=>`<button class="chip ${st.kind===i?'on':''}" data-k="${i}">${k}</button>`).join('');
    $('#strips').innerHTML=st.strips.map((x,i)=>`<button class="chip" data-rm="${i}" aria-label="Tirar ${esc(x.t)}">${esc(x.t)} ✕</button>`).join('');
    const n=st.strips.length;
    $('#cnt').textContent=n===0?'Escreva a primeira palavra.':n<7?`Você escreveu ${n} ${n===1?'palavra':'palavras'}. Você pode criar até 7.`:'Você escreveu 7 palavras. Seu ninho está completo.';
    $('#add').disabled=n>=7;$('#word').disabled=n>=7;
  }
  if(s===3){
    drawNest($('#nest3'),{pop:o3});o3=-1;const nf=st.eggs.filter(e=>e.w).length;$('#cnt3').textContent=nf===6?'Os seis ovos estão pintados!':`${nf} de 6 ovos pintados`;
    $('#eggs').innerHTML=st.eggs.map((e,i)=>`<button class="egg ${e.w?'full':''}" data-e="${i}" style="--ec:${EC[i]}">${e.w?'<span class="ok">✓ pronto</span>':''}<span class="shape"></span><span>${esc(e.a)}<small>${e.w?esc(e.w):'Toque para escrever'}</small></span></button>`).join('');
  }
  if(s===4){
    $('#dec').value=st.dec;$('#first').value=st.first;
    $('#reach').innerHTML=st.eggs.map((e,i)=>`<button class="chip ${st.reach.includes(i)?'on':''}" data-r="${i}">${esc(e.a)}</button>`).join('');
    $('#sup').innerHTML=st.strips.length?st.strips.map(x=>`<button class="chip ${st.sup===x.t?'on':''}" data-sp="${esc(x.t)}">${esc(x.t)}</button>`).join(''):'<span class="note">Volte ao cesto para escrever uma palavra.</span>';
  }
  if(s===5){
    drawNest($('#nest5'),{full:true});
    $('#fDec').textContent=st.dec||'Minha decisão';
    const r=st.reach.map(i=>st.eggs[i].a).join(', ');
    $('#fInfo').innerHTML=[r&&`<b>Alcançar:</b> ${esc(r)}`,st.sup&&`<b>Apoio:</b> ${esc(st.sup)}`,st.first&&`<b>Primeiro passo:</b> ${esc(st.first)}`,st.obj&&`<b>Objeto:</b> ${esc(st.obj)}`,st.mem&&`<b>Lembrança:</b> ${esc(st.mem)}`].filter(Boolean).join('<br>');
  }
}
document.addEventListener('click',e=>{
  const t=e.target.closest('button');if(!t)return;
  if(t.hasAttribute('data-next'))show(st.s+1);
  if(t.hasAttribute('data-back')){if(history.state&&history.state.d>0)history.back();else show(st.s-1,'replace')}
  if(t.dataset.go)show(+t.dataset.go);
  if(t.dataset.k){st.kind=+t.dataset.k;render();save()}
  if(t.dataset.rm){st.strips.splice(+t.dataset.rm,1);if(!st.strips.some(x=>x.t===st.sup))st.sup='';save();render()}
  if(t.dataset.e){openEgg(+t.dataset.e)}
  if(t.dataset.r){const i=+t.dataset.r;st.reach=st.reach.includes(i)?st.reach.filter(x=>x!==i):[...st.reach,i];save();render()}
  if(t.dataset.sp!==undefined){st.sup=st.sup===t.dataset.sp?'':t.dataset.sp;save();render()}
});
$('#go').onclick=()=>{st.temp=$('#temp').checked;if(st.temp){try{localStorage.removeItem(KEY)}catch(e){}}show(1)};
$('#temp').checked=st.temp;
$('#naoSei').onclick=()=>{$('#mem').value='Ainda não sei';st.mem='Ainda não sei';save()};
$('#mem').oninput=e=>{st.mem=e.target.value;save()};
$('#obj').oninput=e=>{st.obj=e.target.value;save()};
function addWord(){
  const w=$('#word').value.trim();if(!w||st.strips.length>=7)return;
  /* Enquanto faltar algum tipo (Apoio, Habilidade, Experiência), o dourado passa sozinho
     para o próximo que ainda falta, nessa ordem. Quando o terceiro tipo entra, volta para Apoio.
     Com um de cada, o dourado não muda mais sozinho: a pessoa escolhe o que quer adicionar. */
  const falta=i=>!st.strips.some(x=>x.k===KINDS[i]);
  const faltavaAlgum=KINDS.some((_,i)=>falta(i));
  st.strips.push({t:w,k:KINDS[st.kind]});
  if(faltavaAlgum){
    const usado=st.kind;st.kind=0; /* se nada mais falta, volta para Apoio */
    for(let p=1;p<=KINDS.length;p++){const i=(usado+p)%KINDS.length;if(falta(i)){st.kind=i;break}}
  }
  $('#word').value='';save();render();
  drawNest($('#nest2'),{eggs:false,anim:st.strips.length-1});$('#word').focus();
}
$('#add').onclick=addWord;
$('#word').onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();addWord()}};
let cur=0,o3=-1;
function openEgg(i){cur=i;$('#area').value=st.eggs[i].a;$('#wish').value=st.eggs[i].w;$('#sheet').classList.add('on');setTimeout(()=>$('#wish').focus(),300)}
$('#shOk').onclick=()=>{const w=$('#wish').value.trim();if(w&&!st.eggs[cur].w)o3=cur;st.eggs[cur]={a:$('#area').value.trim()||AREAS[cur],w};$('#sheet').classList.remove('on');save();render()};
$('#dec').oninput=e=>{st.dec=e.target.value;save()};
$('#first').oninput=e=>{st.first=e.target.value;save()};
$('#place').onclick=()=>{if(!st.dec.trim()){toast('Escreva a sua decisão primeiro');$('#dec').focus();return}show(5)};
function toast(m){const t=$('#toast');t.textContent=m;t.classList.add('on');setTimeout(()=>t.classList.remove('on'),2200)}
$('#copy').onclick=async()=>{
  const r=st.reach.map(i=>st.eggs[i].a).join(', ');
  const txt=['Meu ninho · IndezTerapia','','Meu Indez: '+(st.dec||''),r&&'Alcançar: '+r,st.sup&&'Apoio: '+st.sup,st.first&&'Primeiro passo: '+st.first,'','Tiras do cesto: '+st.strips.map(x=>x.t).join(', '),'Ovos:',...st.eggs.filter(e=>e.w).map(e=>'· '+e.a+': '+e.w),st.obj&&'Objeto: '+st.obj,st.mem&&'Lembrança: '+st.mem].filter(x=>x!=='' && x!=null && x!==false).join('\n');
  try{await navigator.clipboard.writeText(txt);toast('Copiado. Cole no seu bloco de notas.')}catch(e){toast('Não deu para copiar. Tire um print.')}
};
$('#del').onclick=()=>$('#modal').classList.add('on');
$('#mNo').onclick=()=>$('#modal').classList.remove('on');
$('#mYes').onclick=()=>{try{localStorage.removeItem(KEY)}catch(e){}st=fresh();$('#modal').classList.remove('on');$('#temp').checked=false;show(0);toast('Seu ninho foi apagado')};

/* ---------- modo facilitadora ---------- */
const G=[
 {t:'Como nasceu o Indez',m:4,q:'Qual é o primeiro objeto significativo que vem à sua cabeça? Que lembrança ele traz para você neste momento?',d:'Conte o rascunho do “Vende ovos. Compra galinhas!”, a aula sobre o indez e os ninhos de taquara da bisa. Vale responder “ainda não sei”.'},
 {t:'O cesto',m:5,q:'O que te sustenta?',d:'Escrevam nas tiras apoios, habilidades ou experiências e coloquem no cesto. Três já bastam para começar.'},
 {t:'Os seis ovos',m:5,q:'Saúde · Vínculos · Trabalho · Prosperidade · Alegria · Propósito',d:'Um desejo em cada ovo. Pode trocar as áreas ou deixar ovo vazio.'},
 {t:'Indez',m:6,q:'Qual decisão ajudaria mais de uma dessas áreas?',d:'Coloquem o Indez no centro. No celular, registrem a decisão e um apoio do cesto.'}
];
let gi=0,left=G[0].m*60,run=null;
function gDraw(){
  const g=G[gi];$('#gStep').textContent=`Parte ${gi+1} de ${G.length} · ${g.m} minutos`;
  $('#gTitle').textContent=g.t;$('#gQ').textContent=g.q;$('#gDo').textContent=g.d;
  $('#gTime').textContent=`${Math.floor(left/60)}:${String(left%60).padStart(2,'0')}`;
  $('#gTime').style.color=left<=30?'var(--terra)':'var(--ink)';
  $('#gBar').style.width=(100-left/(g.m*60)*100)+'%';
  $('#gPlay').textContent=run?'Pausar':left<g.m*60?'Continuar':'Iniciar';
}
function gNest(){const demo=[{t:'Coragem'},{t:'Bisa'},{t:'Vida'},{t:'IndezTerapiaEliSimões'}];drawNest($('#nestG'),{strips:gi>=1?demo:[],eggsAll:gi>=2,ghost:gi>=3})}
function gGo(i){gi=Math.max(0,Math.min(G.length-1,i));left=G[gi].m*60;clearInterval(run);run=null;gNest();gDraw()}
$('#gPlay').onclick=()=>{if(run){clearInterval(run);run=null}else{run=setInterval(()=>{left--;if(left<=0){left=0;clearInterval(run);run=null}gDraw()},1000)}gDraw()};
$('#gNext').onclick=()=>gGo(gi+1);$('#gPrev').onclick=()=>gGo(gi-1);
function route(){const on=location.hash==='#guia';document.body.classList.toggle('guia',on);if(on)gGo(gi)}
/* Botão "Sou a facilitadora" comentado no HTML; a linha abaixo fica comentada junto para não dar erro.
$('#toGuia').onclick=()=>{location.hash='guia'};
*/
$('#sair').onclick=()=>{location.hash='';route()};
addEventListener('hashchange',route);
addEventListener('popstate',e=>{if(location.hash==='#guia')return;const s=e.state&&e.state.s;if(Number.isInteger(s))show(s,'pop')});
/* Esc fecha a janela do ovo e a confirmação */
addEventListener('keydown',e=>{if(e.key==='Escape'){$('#sheet').classList.remove('on');$('#modal').classList.remove('on')}});
$('#shNo').onclick=()=>$('#sheet').classList.remove('on');
$('#modal').onclick=e=>{if(e.target.id==='modal')$('#modal').classList.remove('on')};
route();show(st.s||0,'init');
}
