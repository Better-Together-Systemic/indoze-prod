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
/* tiras do ninho distribuídas em até 4 fileiras (usado no desenho da tela e no PDF) */
const RW=[[330,262],[300,292],[260,320],[200,348]];
function tagRows(strips){
  let ri=0,row=[];const rowsT=[];
  strips.slice(0,7).forEach((x,i)=>{const w=Math.min(280,Math.max(56,(x.t.length+1)*8.6+18));const used=row.reduce((a,b)=>a+b.w+6,0);if(row.length&&used+w>RW[ri][0]&&ri<3){rowsT.push(row);row=[];ri++}row.push({t:x.t,w,i})});if(row.length)rowsT.push(row);
  return rowsT;
}
function drawNest(svg,o={}){
  const strips=o.strips??st.strips, full=o.full??false, id=svg.id;
  let h=`<defs><radialGradient id="gl${id}"><stop offset="0" stop-color="#fff7c2" stop-opacity=".95"/><stop offset=".5" stop-color="#ffd447" stop-opacity=".5"/><stop offset="1" stop-color="#ffd447" stop-opacity="0"/></radialGradient>
  <radialGradient id="vg${id}" cx=".5" cy=".5" r=".55"><stop offset=".72" stop-color="#fff"/><stop offset="1" stop-color="#000"/></radialGradient>
  <mask id="mk${id}"><rect x="0" y="0" width="400" height="251" fill="url(#vg${id})"/></mask></defs>`;
  h+=`<image href="${NIMG}" x="0" y="0" width="400" height="251" preserveAspectRatio="none" mask="url(#mk${id})"/>`;
  KEYS.forEach((k,i)=>{if(o.eggsAll!==undefined?o.eggsAll:st.eggs[i]?.w)h+=spr(k,o.pop===i?'pop':'')});
  if(full||o.ghost){h+=`<circle cx="${IX}" cy="${IY}" r="58" fill="url(#gl${id})" opacity=".35"/>`+spr('i',full?'drop':'');
    if(full)st.reach.forEach(i=>{const [x,y]=EGG[i];h+=`<line x1="${IX}" y1="${IY}" x2="${x}" y2="${y}" stroke="#ffe39a" stroke-width="3.5" stroke-dasharray="2 8" stroke-linecap="round"/>`});}
  const rowsT=tagRows(strips);
  rowsT.forEach((rw,ri)=>{const tot=rw.reduce((a,b)=>a+b.w,0)+(rw.length-1)*6;let x=200-tot/2;rw.forEach(tg=>{const cx=x+tg.w/2,cy=RW[ri][1],rot=((tg.i*37)%9)-4;
    h+=`<g class="${o.anim===tg.i?'pop':''}"><g transform="translate(${cx.toFixed(1)} ${cy}) rotate(${rot})"><rect x="${(-tg.w/2+2).toFixed(1)}" y="-13" width="${tg.w.toFixed(1)}" height="30" rx="3" fill="#0006"/><rect x="${(-tg.w/2).toFixed(1)}" y="-16" width="${tg.w.toFixed(1)}" height="30" rx="3" fill="#f7eed6" stroke="#cdb98d"/><text x="0" y="4.5" text-anchor="middle" font-family="Lora,Georgia,serif" font-style="italic" font-size="16" font-weight="700" fill="#3a2508">#${esc(tg.t)}</text></g></g>`;x+=tg.w+6})});
  const lastY=rowsT.length?RW[rowsT.length-1][1]+20:256;
  svg.setAttribute('viewBox',`0 0 400 ${Math.max(256,lastY)}`);
  svg.innerHTML=h;
  /* descrição do desenho para leitor de tela, sempre igual ao que está desenhado */
  if(svg.getAttribute('role')==='img'&&svg.id!=='nest0'){
    const parts=[];
    if(strips.length)parts.push(`${strips.length===1?'a tira':'as tiras'} ${strips.map(x=>x.t).join(', ')}`);
    const ch=st.eggs.filter(e=>e.w).map(e=>e.a);
    if(ch.length)parts.push(`${ch.length===1?'o ovo chocando':'os ovos chocando'}: ${ch.join(', ')}`);
    if(full){const r=st.reach.map(i=>st.eggs[i].a);parts.push(`o Indez dourado no centro${r.length?', ligado a '+r.join(', '):''}`)}
    svg.setAttribute('aria-label',parts.length?`Seu ninho com ${parts.join('; ')}.`:'Seu ninho, ainda sem tiras.');
  }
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
  $('#sheet').classList.remove('on');$('#modal').classList.remove('on');$('#give').classList.remove('on');$('#hist').classList.remove('on');document.body.classList.remove('travado');
  $('#reler').hidden=n<2;$('#pgT').hidden=n===0;
  st.s=n;save();
  $$('.step').forEach(s=>s.classList.toggle('on',+s.dataset.s===n));
  $$('#dots i').forEach((d,i)=>d.classList.toggle('on',i<n));
  render();scrollTo({top:0,behavior:'smooth'});
  /* leitor de tela: ao trocar de etapa, o foco vai para o título da nova etapa, que começa com "Etapa n de 5" */
  const hd=$('.step.on h1,.step.on h2');
  if(hd){let et=hd.querySelector('.etp');if(!et){et=document.createElement('span');et.className='sr etp';hd.prepend(et)}
    et.textContent=n>0?`Etapa ${n} de 5. `:'';
    if(how!=='init'){hd.tabIndex=-1;hd.focus({preventScroll:true})}}
}
function render(){
  const s=st.s;
  if(s===0)drawNest($('#nest0'),{strips:[{t:'Coragem'},{t:'Bisa'},{t:'Vida'},{t:'IndezTerapiaElianeSimõesCruz'}],ghost:true});
  if(s===1){$('#mem').value=st.mem;$('#obj').value=st.obj||''}
  if(s===2){
    drawNest($('#nest2'),{eggs:false});
    $('#kinds').innerHTML=KINDS.map((k,i)=>`<button class="chip ${st.kind===i?'on':''}" data-k="${i}" aria-pressed="${st.kind===i}">${k}</button>`).join('');
    $('#strips').innerHTML=st.strips.map((x,i)=>`<button class="chip" data-rm="${i}" aria-label="Tirar ${esc(x.t)}">${esc(x.t)} ✕</button>`).join('');
    const n=st.strips.length;
    $('#cnt').textContent=n===0?'Escreva a primeira palavra.':n<7?`Você escreveu ${n} ${n===1?'palavra':'palavras'}. Você pode criar até 7.`:'Você escreveu 7 palavras. Seu ninho está completo.';
    $('#add').disabled=n>=7;$('#word').disabled=n>=7;
  }
  if(s===3){
    drawNest($('#nest3'),{pop:o3});o3=-1;const nf=st.eggs.filter(e=>e.w).length;$('#cnt3').textContent=nf===6?'Os seis ovos estão chocando!':`${nf} de 6 ovos chocando`;
    $('#eggs').innerHTML=st.eggs.map((e,i)=>`<button class="egg ${e.w?'full':''}" data-e="${i}" style="--ec:${EC[i]}">${'<span class="shape" aria-hidden="true"></span>'}<span>${esc(e.a)}<span class="sr">: </span><small>${e.w?'<span class="sr">seu desejo: </span>'+esc(e.w):'Toque para escrever'}</small></span>${e.w?'<span class="sr">. </span><span class="ok">chocando</span>':''}</button>`).join('');
  }
  if(s===4){
    $('#dec').value=st.dec;$('#first').value=st.first;
    $('#reach').innerHTML=st.eggs.map((e,i)=>`<button class="chip ${st.reach.includes(i)?'on':''}" data-r="${i}" aria-pressed="${st.reach.includes(i)}">${esc(e.a)}</button>`).join('');
    $('#sup').innerHTML=st.strips.length?st.strips.map(x=>`<button class="chip ${st.sup===x.t?'on':''}" data-sp="${esc(x.t)}" aria-pressed="${st.sup===x.t}">${esc(x.t)}</button>`).join(''):'<span class="note">Volte ao ninho para escrever uma palavra.</span>';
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
  /* depois de redesenhar os botões, o foco volta para o mesmo botão (o leitor de tela não se perde) */
  const volta=sel=>{const b=$(sel);if(b&&b.offsetParent)b.focus()};
  if(t.dataset.k){const i=+t.dataset.k;st.kind=i;render();save();volta(`[data-k="${i}"]`)}
  if(t.dataset.rm){const [x]=st.strips.splice(+t.dataset.rm,1);if(!st.strips.some(y=>y.t===st.sup))st.sup='';save();render();toast(`“${x.t}” saiu do ninho`);volta('#word')}
  if(t.dataset.e){openEgg(+t.dataset.e)}
  if(t.dataset.r){const i=+t.dataset.r;st.reach=st.reach.includes(i)?st.reach.filter(x=>x!==i):[...st.reach,i];save();render();volta(`[data-r="${i}"]`)}
  if(t.dataset.sp!==undefined){const v=t.dataset.sp;st.sup=st.sup===v?'':v;save();render();volta(`[data-sp="${CSS.escape(v)}"]`)}
});
$('#go').onclick=()=>{st.temp=$('#temp').checked;if(st.temp){try{localStorage.removeItem(KEY)}catch(e){}}show(1)};
$('#temp').checked=st.temp;
$('#naoSei').onclick=()=>{$('#mem').value='Ainda não sei';st.mem='Ainda não sei';save();toast('Anotado: ainda não sei')};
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
const GUIDE=[["Antes de escrever, olhe para o seu corpo", ["Ele carrega você todos os dias, e é com ele que os seus desejos vão andar em 2027.", "Lembre do seu dia de ontem. Quanta água você bebeu? Chegou perto dos 3 litros?", "Quando foi a última vez que você mexeu o corpo de verdade, numa caminhada, numa dança, num treino?", "Você sabe como estão os seus hormônios e suas vitaminas?", "E a comida? Você come por fome ou por costume? Termina o café da manhã já pensando no almoço? As medicinas milenares falam de um tempo para comer, um tempo para digerir e um tempo para o corpo eliminar. O seu corpo tem tido esse descanso?", "Muitas das nossas avós conheceram a fome de perto, e essa memória pode morar no nosso prato. Vale olhar para isso com responsabilidade e com um novo olhar de consciência.", "Às vezes o cansaço, a tristeza ou aquela sensação de estar doente têm uma parte que vem do corpo. A mente abre o caminho, e o corpo nutrido dá força para caminhar.", "O pensamento nasce no cérebro, e o cérebro é feito do que você come, bebe e vive. Cansado, intoxicado ou desnutrido, ele tem dificuldade de produzir bons pensamentos e bons sentimentos, por mais que você se esforce.", "!Lembre-se: às vezes, antes de mudar o pensamento e o sentimento, é preciso mudar a atitude."], "Agora escreva: o que você quer para a sua saúde em 2027?"], ["Antes de escrever, pense nas pessoas", ["Lembre de quem faz você se sentir em casa.", "Com quem você quer estar mais perto em 2027? Tem alguém esperando uma ligação sua, um abraço, um convite ou um pedido de desculpas?", "E tem alguma relação que pede um limite?", "Os vínculos crescem nos pequenos encontros que entram na agenda."], "Agora escreva: que vínculo você quer cuidar em 2027?"], ["Antes de escrever, olhe para o seu trabalho", ["Lembre de um dia em que você voltou para casa feliz com o que fez. O que você estava fazendo?", "No seu trabalho de hoje, o que te dá energia e o que te esgota?", "Tem uma habilidade sua esperando para ser usada, um curso, um projeto, uma conversa que você vem adiando?"], "Agora escreva: o que você quer viver no seu trabalho em 2027?"], ["Antes de escrever, olhe para a sua prosperidade", ["Prosperidade vem da natureza: é a semente que vira árvore, a fruta que volta todo ano. É usufruir do que a vida oferece.", "Olhe em volta. O que já é farto na sua vida? Tempo com quem você ama, saúde, talentos, uma casa, uma mesa cheia, um pôr do sol?", "O que a vida está oferecendo e você ainda não se permitiu aproveitar?", "O dinheiro faz parte dessa colheita, e organizar ajuda. Você sabe quanto entra e quanto sai por mês?"], "Agora escreva: o que você quer que floresça na sua prosperidade em 2027?"], ["Antes de escrever, lembre do que te faz rir", ["Quando foi a última vez que você riu até doer a barriga?", "O que você fazia na infância que te deixava feliz e parou de fazer?", "Música, dança, um passeio, um café com quem você gosta, um hobby esquecido. A alegria precisa de um lugar na agenda."], "Agora escreva: o que vai trazer alegria para os seus dias em 2027?"], ["Antes de escrever, olhe para o seu caminho", ["Pense no que faz você perder a noção do tempo, e no que as pessoas costumam pedir a sua ajuda.", "Que marca você quer deixar na vida de alguém?", "Se 2027 terminasse hoje, do que você sentiria orgulho?"], "Agora escreva: qual propósito você quer alimentar em 2027?"]];
let cur=0,o3=-1;
/* o texto de apoio de cada ovo é fixo (GUIDE) e passa por esc() antes de entrar no HTML */
function openEgg(i){cur=i;$('#sheet').setAttribute('aria-label','Ovo: '+st.eggs[i].a);$('#area').value=st.eggs[i].a;$('#wish').value=st.eggs[i].w;const g=GUIDE[i];
  $('#eGuide').innerHTML=g?`<h3 tabindex="-1">${esc(g[0])}</h3>${g[1].map(x=>x[0]==='!'?`<p class="dir">${esc(x.slice(1))}</p>`:`<p>${esc(x)}</p>`).join('')}<p class="go">${esc(g[2])}</p>`:'';
  $('#eGuide').hidden=!g;$('#sheet').scrollTop=0;$('#sheet').classList.add('on');
  /* o foco vai para o título do texto de apoio (leitor de tela começa por ele e o teclado do celular não cobre o texto) */
  setTimeout(()=>{const t=$('#eGuide h3');(t||$('#wish')).focus({preventScroll:true})},300)}
function voltaOvo(){setTimeout(()=>{const b=$(`[data-e="${cur}"]`);if(b&&b.offsetParent)b.focus({preventScroll:true})},60)}
function closeSheet(){$('#sheet').classList.remove('on');voltaOvo()}
$('#shOk').onclick=()=>{const w=$('#wish').value.trim();if(w&&!st.eggs[cur].w)o3=cur;st.eggs[cur]={a:$('#area').value.trim()||AREAS[cur],w};$('#sheet').classList.remove('on');save();render();voltaOvo()};
$('#dec').oninput=e=>{st.dec=e.target.value;save()};
$('#first').oninput=e=>{st.first=e.target.value;save()};
$('#place').onclick=()=>{if(!st.dec.trim()){toast('Escreva a sua decisão primeiro');$('#dec').focus();return}show(5);giveLater()};
function toast(m){const t=$('#toast');t.textContent=m;t.classList.add('on');clearTimeout(toast.t);toast.t=setTimeout(()=>t.classList.remove('on'),Math.max(2200,m.length*65))}
$('#copy').onclick=async()=>{
  const r=st.reach.map(i=>st.eggs[i].a).join(', ');
  const txt=['Meu ninho · IndezTerapia · Eliane Simões Cruz','','Meu Indez: '+(st.dec||''),r&&'Alcançar: '+r,st.sup&&'Apoio: '+st.sup,st.first&&'Primeiro passo: '+st.first,'','Tiras do ninho: '+st.strips.map(x=>x.t).join(', '),'Ovos:',...st.eggs.filter(e=>e.w).map(e=>'· '+e.a+': '+e.w),st.obj&&'Objeto: '+st.obj,st.mem&&'Lembrança: '+st.mem].filter(x=>x!=='' && x!=null && x!==false).join('\n');
  try{await navigator.clipboard.writeText(txt);toast('Copiado. Cole no seu bloco de notas.')}catch(e){toast('Não deu para copiar. Tire um print.')}
};
/* ---------- PDF do resultado ----------
   A tela final é redesenhada num canvas (mesmas cores, fontes, ninho e ovos) e vira um PDF de uma página.
   Tudo acontece no aparelho: nada é enviado para servidor. O texto da pessoa só é desenhado no canvas,
   nunca entra na estrutura do PDF; os únicos textos do PDF são fixos (título e os dois links). */
const PW=600,PAD=28,SC=2,INK='#f8eed6',SOFT='#d8c59c',STRAW='#e3c27a';
const LINKS={ig:'https://instagram.com/elianesimoescruz',wa:'https://wa.me/13214294517'};
const loadImg=src=>new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=()=>no(new Error(src));i.src=src});
const last=a=>a[a.length-1];
function metal(c,x,y,w,h){const g=c.createLinearGradient(x,y,x+w,y+h);[[0,'#fff1c4'],[.28,'#e8c16a'],[.52,'#b9862f'],[.74,'#f3d68b'],[1,'#c99a45']].forEach(([o,col])=>g.addColorStop(o,col));return g}
function rr(c,x,y,w,h,r){c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath()}
function txt(c,t,f,col,x,y,al='left'){c.font=f;c.fillStyle=col;c.textAlign=al;c.textBaseline='middle';c.fillText(t,x,y)}
/* quebra de linha com trechos de estilos diferentes (rótulo em negrito + valor); \n força nova linha */
function wrap(c,segs,maxW){
  const lines=[[]];let lw=0;
  const br=()=>{const L=last(lines);if(L.length&&L[L.length-1].t===' ')L.pop();lines.push([]);lw=0};
  for(const s of segs){
    c.font=s.f;
    for(let p of String(s.t).split(/(\n|[ \t\r]+)/)){
      if(!p)continue;
      if(p==='\n'){br();continue}
      if(/^[ \t\r]+$/.test(p)){if(lw>0){const w=c.measureText(' ').width;last(lines).push({t:' ',f:s.f,col:s.col,w});lw+=w}continue}
      let w=c.measureText(p).width;
      while(w>maxW){/* palavra maior que a linha: corta em pedaços */
        if(lw>0)br();
        let k=p.length;while(k>1&&c.measureText(p.slice(0,k)).width>maxW)k--;
        last(lines).push({t:p.slice(0,k),f:s.f,col:s.col,w:c.measureText(p.slice(0,k)).width});br();
        p=p.slice(k);w=c.measureText(p).width;
      }
      if(lw>0&&lw+w>maxW)br();
      last(lines).push({t:p,f:s.f,col:s.col,w});lw+=w;
    }
  }
  return lines.filter(l=>l.length);
}
function lineW(L){return L.reduce((a,r)=>a+r.w,0)}
function drawLines(c,lines,x,y,lh,draw,al='left',maxW=0){
  if(draw)lines.forEach((L,i)=>{let xx=al==='center'?x+(maxW-lineW(L))/2:x;L.forEach(r=>{txt(c,r.t,r.f,r.col,xx,y+i*lh+lh/2);xx+=r.w})});
  return lines.length*lh;
}
function nestVH(){const rows=tagRows(st.strips);return Math.max(256,rows.length?RW[rows.length-1][1]+20:256)}
function drawNestC(c,x,y,w,R,noTags){
  const k=w/400,vh=noTags?256:nestVH();
  const oc=document.createElement('canvas');oc.width=Math.ceil(w*SC);oc.height=Math.ceil(vh*k*SC);
  const o=oc.getContext('2d');o.scale(k*SC,k*SC);
  /* foto do ninho com as bordas esfumadas (igual à máscara do SVG) */
  const mc=document.createElement('canvas');mc.width=Math.ceil(400*k*SC);mc.height=Math.ceil(251*k*SC);
  const m=mc.getContext('2d');m.scale(k*SC,k*SC);m.drawImage(R.ninho,0,0,400,251);
  m.globalCompositeOperation='destination-in';m.translate(200,125.5);m.scale(220,138.05);
  const vg=m.createRadialGradient(0,0,0,0,0,1);vg.addColorStop(0,'#000');vg.addColorStop(.72,'#000');vg.addColorStop(1,'rgba(0,0,0,0)');
  m.fillStyle=vg;m.fillRect(-2,-2,4,4);
  o.drawImage(mc,0,0,400,251);
  KEYS.forEach((kk,i)=>{if(st.eggs[i]&&st.eggs[i].w){const p=SPR[kk];o.drawImage(R.im[kk],p.x,p.y,p.w,p.h)}});
  const gl=o.createRadialGradient(IX,IY,0,IX,IY,58);gl.addColorStop(0,'rgba(255,247,194,.95)');gl.addColorStop(.5,'rgba(255,212,71,.5)');gl.addColorStop(1,'rgba(255,212,71,0)');
  o.globalAlpha=.35;o.fillStyle=gl;o.beginPath();o.arc(IX,IY,58,0,Math.PI*2);o.fill();o.globalAlpha=1;
  const pi=SPR.i;o.drawImage(R.im.i,pi.x,pi.y,pi.w,pi.h);
  o.strokeStyle='#ffe39a';o.lineWidth=3.5;o.lineCap='round';o.setLineDash([2,8]);
  st.reach.forEach(i=>{const [ex,ey]=EGG[i];o.beginPath();o.moveTo(IX,IY);o.lineTo(ex,ey);o.stroke()});
  o.setLineDash([]);
  if(!noTags)tagRows(st.strips).forEach((rw,ri)=>{const tot=rw.reduce((a,b)=>a+b.w,0)+(rw.length-1)*6;let tx=200-tot/2;rw.forEach(tg=>{
    o.save();o.translate(tx+tg.w/2,RW[ri][1]);o.rotate((((tg.i*37)%9)-4)*Math.PI/180);
    rr(o,-tg.w/2+2,-13,tg.w,30,3);o.fillStyle='rgba(0,0,0,.4)';o.fill();
    rr(o,-tg.w/2,-16,tg.w,30,3);o.fillStyle='#f7eed6';o.fill();o.strokeStyle='#cdb98d';o.lineWidth=1;o.stroke();
    o.font='italic 700 16px Lora, Georgia, serif';o.fillStyle='#3a2508';o.textAlign='center';o.textBaseline='alphabetic';o.fillText('#'+tg.t,0,4.5);
    o.restore();tx+=tg.w+6})});
  /* sombra do ninho (a sombra do canvas não segue a escala, por isso multiplica por SC) */
  c.save();c.shadowColor='rgba(0,0,0,.45)';c.shadowOffsetY=18*SC;c.shadowBlur=24*SC;c.drawImage(oc,x,y,w,vh*k);c.restore();
}
function eggShape(c,x,y,col){/* 44x56, formato do .shape */
  const cx=x+22,cy=y+33.6;
  c.save();c.beginPath();c.ellipse(cx,cy,22,33.6,0,Math.PI,Math.PI*2);c.ellipse(cx,cy,22,22.4,0,0,Math.PI);c.closePath();
  c.shadowColor=col;c.shadowBlur=14*SC;c.fillStyle=col;c.fill();c.shadowColor='transparent';
  const h=c.createRadialGradient(x+15.4,y+16.8,0,x+15.4,y+16.8,26);h.addColorStop(0,'rgba(255,255,255,.8)');h.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=h;c.fill();c.restore();
}
function icoIg(c,x,y,s,col){c.save();c.strokeStyle=col;c.fillStyle=col;c.lineWidth=s*.1;rr(c,x+s*.08,y+s*.08,s*.84,s*.84,s*.26);c.stroke();c.beginPath();c.arc(x+s/2,y+s/2,s*.2,0,Math.PI*2);c.stroke();c.beginPath();c.arc(x+s*.73,y+s*.27,s*.06,0,Math.PI*2);c.fill();c.restore()}
function icoWa(c,x,y,s,col){c.save();c.strokeStyle=col;c.fillStyle=col;c.lineWidth=s*.09;
  const cx=x+s*.53,cy=y+s*.47,r=s*.4;c.beginPath();c.arc(cx,cy,r,Math.PI*.75,Math.PI*2.62);c.lineTo(x+s*.08,y+s*.94);c.closePath();c.stroke();
  c.translate(cx-s*.21,cy-s*.21);c.scale(s*.42/24,s*.42/24);
  c.fill(new Path2D('M6.6 10.8c1.4 2.8 3.8 5.1 6.6 6.6l2.2-2.2c.3-.3.7-.4 1-.2 1.1.4 2.3.6 3.6.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1C10.6 21 3 13.4 3 4c0-.6.4-1 1-1h3.5c.6 0 1 .4 1 1 0 1.3.2 2.5.6 3.6.1.3 0 .7-.2 1z'));c.restore()}
function paintBg(c,W,H){
  const g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,'#2a1d0e');g.addColorStop(.55,'#1a1209');g.addColorStop(1,'#130d06');c.fillStyle=g;c.fillRect(0,0,W,H);
  const glow=(x,y,rx,ry,col)=>{c.save();c.translate(x,y);c.scale(rx,ry);const r=c.createRadialGradient(0,0,0,0,0,1);r.addColorStop(0,col);r.addColorStop(.7,'rgba(0,0,0,0)');c.fillStyle=r;c.fillRect(-1,-1,2,2);c.restore()};
  glow(W/2,-40,W*.9,480,'rgba(240,196,104,.32)');glow(W,H,W*.7,420,'rgba(176,120,40,.22)');
}
function compose(c,H,meas,R){
  const W=PW,draw=H>0,links=[];let y=PAD;
  if(draw)paintBg(c,W,H);
  /* cabeçalho: logo */
  const lh=46,lw=lh*R.logo.naturalWidth/R.logo.naturalHeight;y+=6;
  if(draw){c.globalAlpha=.95;c.drawImage(R.logo,(W-lw)/2,y,lw,lh);c.globalAlpha=1}
  y+=lh+10;
  /* linha "IndezTerapia" + bolinhas das etapas (todas completas) */
  if(draw){txt(c,'IndezTerapia · Eliane Simões Cruz','italic 600 22px Lora, Georgia, serif',STRAW,PAD,y+17);
    for(let i=0;i<5;i++){const dx=W-PAD-6-(4-i)*19;c.beginPath();c.arc(dx,y+17,6,0,Math.PI*2);c.fillStyle=metal(c,dx-6,y+11,12,12);c.fill()}}
  y+=40;
  /* cartão do resultado (.final) */
  const cx=PAD,cw=W-2*PAD,ix=cx+20,iw=cw-40,y0=y;
  if(draw){const ch=meas.cardH;rr(c,cx,y0,cw,ch,28);
    const lg=c.createLinearGradient(cx,y0,cx+cw*.17,y0+ch);lg.addColorStop(0,'#2e2010');lg.addColorStop(1,'#1a1108');c.fillStyle=lg;c.fill();
    c.save();c.clip();c.translate(cx+cw/2,y0+ch*.3);c.scale(cw*.8,ch*.5);const rg=c.createRadialGradient(0,0,0,0,0,1);rg.addColorStop(0,'rgba(255,214,120,.18)');rg.addColorStop(.7,'rgba(255,214,120,0)');c.fillStyle=rg;c.fillRect(-2,-2,4,4);c.restore();
    rr(c,cx,y0,cw,ch,28);c.lineWidth=1.5;c.strokeStyle=metal(c,cx,y0,cw,ch);c.stroke()}
  y+=20;
  if(draw)txt(c,'Meu ninho','italic 600 22px Lora, Georgia, serif',STRAW,ix,y+17);
  y+=34;
  c.font='700 44px "Playfair Display", Georgia, serif';
  if(draw){const tw=c.measureText('O meu Indez').width;txt(c,'O meu Indez',c.font,metal(c,ix,y,tw,47),ix,y+24)}
  y+=47.5+19.8+6;
  if(draw)drawNestC(c,ix,y,iw,R);
  y+=nestVH()*iw/400+10+6;
  y+=drawLines(c,wrap(c,[{t:st.dec||'Minha decisão',f:'italic 600 28px Lora, Georgia, serif',col:'#fbe3a2'}],iw),ix,y,36.4,draw)+14;
  const r=st.reach.map(i=>st.eggs[i].a).join(', ');
  const info=[['Alcançar',r],['Apoio',st.sup],['Primeiro passo',st.first],['Objeto',st.obj],['Lembrança',st.mem]].filter(e=>e[1]);
  if(info.length){
    const segs=[];info.forEach(([k,v],i)=>{segs.push({t:k+': ',f:'700 18px Nunito, sans-serif',col:INK},{t:v,f:'500 18px Nunito, sans-serif',col:SOFT});if(i<info.length-1)segs.push({t:'\n',f:'500 18px Nunito'})});
    y+=9;y+=drawLines(c,wrap(c,segs,iw),ix,y,27.9,draw)+16;
  }
  y+=20;meas.cardH=y-y0;
  /* ovos com desejo escrito */
  const eggs=st.eggs.map((e,i)=>({...e,col:EC[i]})).filter(e=>e.w);
  if(eggs.length){
    y+=28;c.font='700 40px "Playfair Display", Georgia, serif';
    if(draw){const tw=c.measureText('Os seis ovos').width;txt(c,'Os seis ovos',c.font,metal(c,PAD,y,tw,43),PAD,y+22)}
    y+=43+16;
    eggs.forEach(e=>{
      const tx=PAD+16+44+14,tw=W-PAD-16-tx;
      c.font='800 16px Nunito, sans-serif';const bw=c.measureText('chocando').width+20;
      const al=wrap(c,[{t:e.a,f:'500 20px Nunito, sans-serif',col:INK}],tw-bw-8),wl=wrap(c,[{t:e.w,f:'600 18px Nunito, sans-serif',col:SOFT}],tw);
      const th=Math.max(80,24+al.length*31+wl.length*27.9);
      if(draw){
        rr(c,PAD,y,W-2*PAD,th,22);c.fillStyle='rgba(255,236,190,.07)';c.fill();c.lineWidth=1.5;c.strokeStyle=e.col;c.stroke();
        eggShape(c,PAD+16,y+(th-56)/2,e.col);
        rr(c,W-PAD-12-bw,y+10,bw,26,13);c.fillStyle=e.col;c.fill();txt(c,'chocando','800 16px Nunito, sans-serif','#1a1209',W-PAD-12-bw/2,y+23,'center');
      }
      let ty=y+12;ty+=drawLines(c,al,tx,ty,31,draw);drawLines(c,wl,tx,ty,27.9,draw);
      y+=th+12;
    });
  }
  /* rodapé */
  y+=28;
  if(draw){c.fillStyle='rgba(214,176,98,.45)';c.fillRect(PAD-10,y,W-2*PAD+20,1)}
  y+=28;
  const fh=52,fw=fh*R.logo.naturalWidth/R.logo.naturalHeight;
  if(draw){c.globalAlpha=.9;c.drawImage(R.logo,(W-fw)/2,y,fw,fh);c.globalAlpha=1}
  y+=fh+12;
  const F='500 15px Nunito, sans-serif';
  y+=drawLines(c,wrap(c,[{t:'© 2026 IndezTerapia. Todos os direitos reservados.',f:F,col:SOFT}],W-2*PAD),PAD,y,22.5,draw,'center',W-2*PAD);
  y+=drawLines(c,wrap(c,[{t:'Desenvolvido por Eliane Simões Cruz, In.T. - Better Together Systemic',f:F,col:SOFT}],W-2*PAD),PAD,y,22.5,draw,'center',W-2*PAD);
  /* Instagram | WhatsApp: ícones pequenos e discretos, clicáveis no PDF */
  c.font=F;const s=14,gap=5,t1='@elianesimoescruz',t2='Fale com a Eli!',sep='   |   ';
  const w1=s+gap+c.measureText(t1).width,w2=s+gap+c.measureText(t2).width,ws=c.measureText(sep).width;
  let lx=(W-(w1+ws+w2))/2;const my=y+11.25,col='rgba(216,197,156,.85)';
  if(draw){icoIg(c,lx,my-s/2,s,col);txt(c,t1,F,SOFT,lx+s+gap,my);txt(c,sep,F,'rgba(216,197,156,.5)',lx+w1,my);icoWa(c,lx+w1+ws,my-s/2,s,col);txt(c,t2,F,SOFT,lx+w1+ws+s+gap,my)}
  links.push({url:LINKS.ig,x:lx-4,y:y-2,w:w1+8,h:26.5},{url:LINKS.wa,x:lx+w1+ws-4,y:y-2,w:w2+8,h:26.5});
  y+=22.5+36;
  return {h:Math.ceil(y),links};
}
function pdfFrom(jpg,iw,ih,cssH,links){
  const pw=595.28,f=pw/PW,ph=+(cssH*f).toFixed(2),n2=v=>(+v.toFixed(2));
  const enc=new TextEncoder(),chunks=[],offs=[];let len=0;
  const put=x=>{const b=typeof x==='string'?enc.encode(x):x;chunks.push(b);len+=b.length};
  const obj=(n,s)=>{offs[n]=len;put(`${n} 0 obj\n${s}\nendobj\n`)};
  put('%PDF-1.4\n%âãÏÓ\n');
  const ann=links.map((_,i)=>`${7+i} 0 R`).join(' ');
  obj(1,'<< /Type /Catalog /Pages 2 0 R >>');
  obj(2,'<< /Type /Pages /Kids [3 0 R] /Count 1 >>');
  obj(3,`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pw} ${ph}] /Resources << /XObject << /Im0 4 0 R >> >> /Contents 5 0 R /Annots [${ann}] >>`);
  offs[4]=len;put(`4 0 obj\n<< /Type /XObject /Subtype /Image /Width ${iw} /Height ${ih} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpg.length} >>\nstream\n`);put(jpg);put('\nendstream\nendobj\n');
  const cs=`q ${pw} 0 0 ${ph} 0 0 cm /Im0 Do Q`;obj(5,`<< /Length ${cs.length} >>\nstream\n${cs}\nendstream`);
  obj(6,'<< /Title (Meu Ninho para 2027) /Author (IndezTerapia) /Creator (IndezTerapia) >>');
  links.forEach((l,i)=>obj(7+i,`<< /Type /Annot /Subtype /Link /Rect [${n2(l.x*f)} ${n2(ph-(l.y+l.h)*f)} ${n2((l.x+l.w)*f)} ${n2(ph-l.y*f)}] /Border [0 0 0] /A << /S /URI /URI (${l.url}) >> >>`));
  const n=7+links.length,xref=len;
  put(`xref\n0 ${n}\n0000000000 65535 f \n`+offs.slice(1,n).map(o=>String(o).padStart(10,'0')+' 00000 n \n').join(''));
  put(`trailer\n<< /Size ${n} /Root 1 0 R /Info 6 0 R >>\nstartxref\n${xref}\n%%EOF\n`);
  return new Blob(chunks,{type:'application/pdf'});
}
async function loadRes(){
  if(document.fonts)await Promise.all(['700 44px "Playfair Display"','italic 600 22px Lora','italic 700 16px Lora','500 18px Nunito','600 18px Nunito','700 18px Nunito','800 16px Nunito'].map(f=>document.fonts.load(f).catch(()=>{})));
  const ks=[...KEYS,'i'];
  const [logo,ninho,...ov]=await Promise.all(['/logo-bt-areia.webp',NIMG,...ks.map(k=>SPR[k].d)].map(loadImg));
  const im={};ks.forEach((k,i)=>im[k]=ov[i]);
  return {logo,ninho,im};
}
async function makePdf(){
  const R=await loadRes(),meas={};
  const first=compose(document.createElement('canvas').getContext('2d'),0,meas,R); /* 1ª passada: só mede */
  const cv=document.createElement('canvas');cv.width=PW*SC;cv.height=first.h*SC;
  const c=cv.getContext('2d');c.scale(SC,SC);
  const res=compose(c,first.h,meas,R);
  const blob=await new Promise(ok=>cv.toBlob(ok,'image/jpeg',.9));
  if(!blob)throw new Error('canvas');
  return pdfFrom(new Uint8Array(await blob.arrayBuffer()),cv.width,cv.height,res.h,res.links);
}
$('#pdf').onclick=async()=>{
  const b=$('#pdf');if(b.disabled)return;
  const old=b.textContent;b.disabled=true;b.textContent='Gerando o PDF…';
  try{
    const u=URL.createObjectURL(await makePdf());
    const a=document.createElement('a');a.href=u;a.download='meu-ninho-2027.pdf';document.body.append(a);a.click();a.remove();
    setTimeout(()=>URL.revokeObjectURL(u),60000);
    toast('PDF pronto. Veja nos seus downloads.');
  }catch(e){toast('Não deu para gerar o PDF. Tire um print.')}
  finally{b.disabled=false;b.textContent=old}
};
$('#del').onclick=()=>{$('#modal').classList.add('on');setTimeout(()=>$('#mNo').focus(),30)};
function closeModal(){$('#modal').classList.remove('on');syncInert();const d=$('#del');if(d.offsetParent)d.focus()}
$('#mNo').onclick=closeModal;
$('#mYes').onclick=()=>{try{localStorage.removeItem(KEY)}catch(e){}st=fresh();$('#modal').classList.remove('on');$('#temp').checked=false;show(0);toast('Seu ninho foi apagado')};

/* ---------- Retribuir: convite depois que o Indez entra no ninho ----------
   Aparece sozinho uma única vez, 2,5 s depois que a pessoa coloca o Indez no ninho
   (o momento em que ela acabou de receber o valor). Depois fica sempre disponível
   pelo cartão "Este ninho foi um presente" na tela final. Nada do que a pessoa escreveu
   sai do aparelho: a imagem dos stories leva só o ninho e os ovos, sem os textos. */
const GKEY='ninho-indez-retribuir';
const IG='@elianesimoescruz';
const pageUrl=()=>location.origin+'/meuninho2027';
const legenda=()=>`Montei o meu ninho para 2027 🪺 e escolhi o meu Indez: uma ação para as próximas 24 horas. É gratuito e leva uns 20 minutos. Faça o seu: ${pageUrl()} · com ${IG}`;
const convite=()=>`Fiz um exercício que mexeu comigo: montei o meu ninho para 2027 e escolhi uma ação para as próximas 24 horas. É gratuito, da Eli (IndezTerapia). Faz o seu: ${pageUrl()}`;
const msgEli='Oi, Eli! Fiz o Meu Ninho para 2027. O que mais mexeu comigo foi: ';
let giveBack=null,storyP=null,giveT=0;
function vistoGive(){try{return (st.temp?sessionStorage:localStorage).getItem(GKEY)==='1'}catch(e){return false}}
function marcaGive(){try{(st.temp?sessionStorage:localStorage).setItem(GKEY,'1')}catch(e){}}
function giveLater(){clearTimeout(giveT);if(vistoGive())return;giveT=setTimeout(()=>{if(st.s===5&&!document.body.classList.contains('guia'))openGive()},2500)}
function openGive(){
  clearTimeout(giveT);marcaGive();
  giveBack=document.activeElement;
  storyP=storyImg().catch(()=>null); /* prepara a imagem já, para o compartilhar abrir na hora do toque */
  $('#give').classList.add('on');document.body.classList.add('travado');
  setTimeout(()=>$('#giveT').focus({preventScroll:true}),60);
}
function closeGive(){
  $('#give').classList.remove('on');document.body.classList.remove('travado');syncInert();
  /* o foco volta para onde estava; se aquele botão sumiu (troca de etapa), vai para o cartão "Quero retribuir" */
  const alvo=giveBack&&giveBack.offsetParent?giveBack:$('#abrirGive');if(alvo&&alvo.offsetParent)alvo.focus({preventScroll:true});
}
/* foco preso dentro da janela enquanto ela está aberta */
$('#give').addEventListener('keydown',e=>{
  if(e.key!=='Tab')return;
  const f=[...$('#give').querySelectorAll('button,a[href]')].filter(x=>x.offsetParent);
  if(!f.length)return;const a=f[0],z=f[f.length-1];
  if(e.shiftKey&&(document.activeElement===a||document.activeElement===$('#giveT'))){e.preventDefault();z.focus()}
  else if(!e.shiftKey&&document.activeElement===z){e.preventDefault();a.focus()}
});
$('#give').onclick=e=>{if(e.target.id==='give')closeGive()};
$('#giveNo').onclick=()=>{closeGive();toast('Quem recebe, compartilha. O botão Quero retribuir fica aqui embaixo.')};
$('#abrirGive').onclick=openGive;
/* imagem vertical para os stories (1080 x 1920): ninho, ovos coloridos e o Indez, sem os textos da pessoa */
async function storyImg(){
  const R=await loadRes(),W=540,H=960;
  const cv=document.createElement('canvas');cv.width=W*SC;cv.height=H*SC;
  const c=cv.getContext('2d');c.scale(SC,SC);
  paintBg(c,W,H);
  const lh=40,lw=lh*R.logo.naturalWidth/R.logo.naturalHeight;
  c.globalAlpha=.95;c.drawImage(R.logo,(W-lw)/2,100,lw,lh);c.globalAlpha=1;
  txt(c,'IndezTerapia · Eliane Simões Cruz','italic 600 22px Lora, Georgia, serif',STRAW,W/2,168,'center');
  c.font='700 46px "Playfair Display", Georgia, serif';
  [['Montei o meu ninho',212],['para 2027',264]].forEach(([t,yy])=>{const tw=c.measureText(t).width;txt(c,t,c.font,metal(c,(W-tw)/2,yy-24,tw,48),W/2,yy,'center')});
  drawNestC(c,30,300,480,R,true);
  const nf=st.eggs.filter(e=>e.w).length;
  txt(c,`${nf} ${nf===1?'desejo chocando':'desejos chocando'} e 1 Indez:`,'italic 600 24px Lora, Georgia, serif','#fbe3a2',W/2,646,'center');
  txt(c,'uma ação para as próximas 24 horas.','italic 600 24px Lora, Georgia, serif','#fbe3a2',W/2,678,'center');
  rr(c,W/2-170,712,340,52,26);c.fillStyle=metal(c,W/2-170,712,340,52);c.fill();
  txt(c,'Faça o seu também','800 22px Nunito, sans-serif','#2a1906',W/2,739,'center');
  txt(c,location.host+'/meuninho2027','600 18px Nunito, sans-serif',SOFT,W/2,792,'center');
  txt(c,IG,'800 20px Nunito, sans-serif',STRAW,W/2,822,'center');
  const blob=await new Promise(ok=>cv.toBlob(ok,'image/png'));
  if(!blob)throw new Error('canvas');
  return new File([blob],'meu-ninho-2027-stories.png',{type:'image/png'});
}
function baixar(blob,nome){const u=URL.createObjectURL(blob);const a=document.createElement('a');a.href=u;a.download=nome;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),60000)}
async function copiar(t,ok){try{await navigator.clipboard.writeText(t);toast(ok);return true}catch(e){return false}}
$('#gStory').onclick=async()=>{
  const b=$('#gStory');if(b.disabled)return;const old=b.textContent;b.disabled=true;b.textContent='Preparando a imagem…';
  try{
    const f=(await storyP)||(await (storyP=storyImg()));
    let foi=false;
    if(navigator.canShare&&navigator.canShare({files:[f]})){
      try{await navigator.share({files:[f]});foi=true}catch(e){if(e&&e.name==='AbortError'){return}}
    }
    if(!foi)baixar(f,f.name);
    toast(`No story, use a figurinha de menção e marque ${IG}`);
  }catch(e){toast('Não deu para criar a imagem. Tire um print do seu ninho.')}
  finally{b.disabled=false;b.textContent=old}
};
$('#gLeg').onclick=async()=>{if(!await copiar(legenda(),'Legenda copiada. Cole no seu story ou post.'))toast('Não deu para copiar. Escreva '+IG+' no seu story.')};
$('#gIndica').onclick=async()=>{
  if(navigator.share){try{await navigator.share({title:'Meu Ninho para 2027',text:convite()});return}catch(e){if(e&&e.name==='AbortError')return}}
  window.open('https://wa.me/?text='+encodeURIComponent(convite()),'_blank','noopener');
};
$('#gEli').href='https://wa.me/13214294517?text='+encodeURIComponent(msgEli);

/* ---------- Reler a história ----------
   A história aparece só na etapa 1. Da etapa 2 em diante, o botão "Reler a história do Indez"
   (logo abaixo do topo) abre o mesmo texto numa janela, sem sair do exercício nem perder nada.
   O texto é copiado do próprio HTML fixo da etapa 1, então existe num lugar só. */
$('#histTxt').innerHTML=$('section[data-s="1"] .story').innerHTML;
let histBack=null;
function openHist(){histBack=document.activeElement;$('#hist').scrollTop=0;$('#hist .gbox').scrollTop=0;$('#hist').classList.add('on');document.body.classList.add('travado');setTimeout(()=>$('#histT').focus({preventScroll:true}),60)}
function closeHist(){$('#hist').classList.remove('on');document.body.classList.remove('travado');syncInert();const a=histBack&&histBack.offsetParent?histBack:$('#reler');if(a&&a.offsetParent)a.focus({preventScroll:true})}
$('#reler').onclick=openHist;$('#histOk').onclick=closeHist;
$('#hist').onclick=e=>{if(e.target.id==='hist')closeHist()};
$('#hist').addEventListener('keydown',e=>{if(e.key==='Tab'){e.preventDefault();$('#histOk').focus()}});

/* ---------- modo facilitadora ---------- */
const G=[
 {t:'Como nasceu o Indez',m:4,q:'Qual é o primeiro objeto significativo que vem à sua cabeça? Que lembrança ele traz para você neste momento?',d:'Conte o rascunho do “Vende ovos. Compra galinhas!”, a aula sobre o indez e os ninhos de taquara da bisa. Vale responder “ainda não sei”.'},
 {t:'O ninho',m:5,q:'O que te sustenta?',d:'Escrevam nas tiras apoios, habilidades ou experiências e coloquem no ninho. Três já bastam para começar.'},
 {t:'Os seis ovos',m:5,q:'Saúde · Vínculos · Trabalho · Prosperidade · Alegria · Propósito',d:'Na Saúde, lembre: o pensamento nasce no cérebro, e o cérebro precisa de um corpo nutrido. Um desejo em cada ovo. Pode trocar as áreas ou deixar ovo vazio.'},
 {t:'Indez',m:6,q:'Qual decisão ajudaria mais de uma dessas áreas?',d:'Coloquem o Indez no centro. No celular, registrem a decisão, um apoio do ninho e uma ação concreta para as próximas 24 horas. “Ter metas” é amplo demais.'}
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
function gNest(){const demo=[{t:'Coragem'},{t:'Bisa'},{t:'Vida'},{t:'IndezTerapiaElianeSimõesCruz'}];drawNest($('#nestG'),{strips:gi>=1?demo:[],eggsAll:gi>=2,ghost:gi>=3})}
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
addEventListener('keydown',e=>{if(e.key==='Escape'){if($('#hist').classList.contains('on')){closeHist();return}if($('#give').classList.contains('on')){closeGive();return}if($('#sheet').classList.contains('on')){closeSheet();return}if($('#modal').classList.contains('on')){closeModal();return}}});
$('#shNo').onclick=closeSheet;
$('#modal').onclick=e=>{if(e.target.id==='modal')closeModal()};
/* Enquanto uma janela está aberta (ovo, apagar, retribuir, história), o resto da página fica inerte:
   o leitor de tela e a tecla Tab ficam só dentro da janela. */
const LAYERS=['#sheet','#modal','#give','#hist'];
function syncInert(){const open=LAYERS.some(s=>$(s).classList.contains('on'));['main','.rodape','#guia'].forEach(s=>{const el=$(s);if(el)el.inert=open})}
const mo=new MutationObserver(syncInert);LAYERS.forEach(s=>mo.observe($(s),{attributes:true,attributeFilter:['class']}));
route();show(st.s||0,'init');
}
