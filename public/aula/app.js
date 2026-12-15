"use strict";
{
const $=id=>document.getElementById(id);
const btn=$('tapEgg'),g=$('eggG'),svg=btn.querySelector('svg'),dots=[...document.querySelectorAll('.taps i')];
const msgs=['Este ovo está esperando o seu toque. Toque 3 vezes!','A casca começou a rachar… o pintinho está querendo nascer!','Ele está empurrando a casca com toda a força… falta só mais um pouquinho!','Uhul! Aqui tem vida! Você também pode descobrir o seu Indez, botar os seus ovos e multiplicar os seus ninhos.'];
let t=0;
const hatch=(espera=2500)=>{if(btn.getAttribute('aria-disabled')==='true'){$('revealTitle').focus();return}
 t=3;btn.parentNode.classList.add('nasceu');dots.forEach(d=>d.classList.add('on'));svg.classList.add('hatched');$('reveal').classList.add('show');
 /* o leitor de tela recebe a frase final junto com os detalhes; o aviso ao vivo é desligado para não ser cortado pela mudança de foco */
 $('hint').setAttribute('aria-live','off');$('hint').setAttribute('aria-hidden','true');$('hint').textContent=msgs[3];
 btn.setAttribute('aria-label','O pintinho já nasceu. Os detalhes da aula estão logo abaixo.');btn.setAttribute('aria-disabled','true');
 $('denovo').hidden=false;$('fechar').hidden=false;
 setTimeout(()=>$('revealTitle').focus(),espera)};
$('skip').addEventListener('click',e=>{e.preventDefault();hatch(80)});
// sons (feitos no próprio navegador, sem arquivo)
let ac=null,mix=null,somOn=true;
/* No iPhone, o Web Audio fica mudo com a chave de silêncio ligada. Pedir o modo "mídia" (iOS 17+)
   e tocar um <audio> silencioso (iOS antigos) faz os sons saírem como os de um vídeo. */
let mudo=null;
const destrava=()=>{try{if(navigator.audioSession)navigator.audioSession.type='playback'}catch(e){}
 if(!mudo){mudo=new Audio('/aula/silencio.wav');mudo.loop=true;mudo.preload='auto';mudo.setAttribute('playsinline','')}
 if(mudo.paused){const p=mudo.play();if(p&&p.catch)p.catch(()=>{})}};
const calaMudo=()=>{if(mudo&&!mudo.paused)mudo.pause()};
const AC=()=>{destrava();if(!ac){const C=window.AudioContext||window.webkitAudioContext;if(!C)return null;ac=new C();mix=ac.createGain();mix.gain.value=0.8;const cp=ac.createDynamicsCompressor();cp.threshold.value=-14;cp.ratio.value=6;mix.connect(cp).connect(ac.destination)}if(ac.state==='suspended')ac.resume();return ac};
const env=(g,t0,a,peak,d)=>{g.gain.setValueAtTime(0.0001,t0);g.gain.exponentialRampToValueAtTime(peak,t0+a);g.gain.exponentialRampToValueAtTime(0.0001,t0+a+d)};
const ruido=(t0,dur,tipo,freq,q,vol,dec)=>{const c=ac,n=Math.floor(c.sampleRate*dur),b=c.createBuffer(1,n,c.sampleRate),d=b.getChannelData(0);
 for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/n,dec);
 const src=c.createBufferSource();src.buffer=b;const f=c.createBiquadFilter();f.type=tipo;f.frequency.value=freq;f.Q.value=q;
 const g=c.createGain();g.gain.value=vol;src.connect(f).connect(g).connect(mix);src.start(t0)};
const tchuc=(t0,tom,forca)=>{ruido(t0,0.12,'bandpass',tom,1.4,0.9*forca,3);
 const o=ac.createOscillator(),g2=ac.createGain();o.frequency.setValueAtTime(220,t0);o.frequency.exponentialRampToValueAtTime(90,t0+0.09);
 env(g2,t0,0.003,0.5*forca,0.1);o.connect(g2).connect(mix);o.start(t0);o.stop(t0+0.15)};
const nota=(t0,f,dur,tipo,vol)=>{const o=ac.createOscillator(),g=ac.createGain();o.type=tipo;o.frequency.value=f;env(g,t0,0.012,vol,dur);o.connect(g).connect(mix);o.start(t0);o.stop(t0+dur+0.05)};
const metal=(t0,f,dur,vol)=>{nota(t0,f,dur,'sawtooth',vol*0.35);nota(t0,f*1.005,dur,'square',vol*0.2);nota(t0,f,dur,'triangle',vol)};
const bumbo=(t0,v=0.8)=>{const o=ac.createOscillator(),g=ac.createGain();o.frequency.setValueAtTime(160,t0);o.frequency.exponentialRampToValueAtTime(45,t0+0.13);env(g,t0,0.003,v,0.18);o.connect(g).connect(mix);o.start(t0);o.stop(t0+0.22)};
const palma=t0=>{ruido(t0,0.02,'bandpass',1500,0.8,0.5,1);ruido(t0+0.012,0.02,'bandpass',1500,0.8,0.45,1);ruido(t0+0.024,0.15,'bandpass',1400,0.9,0.55,4)};
const chimbal=t0=>ruido(t0,0.05,'highpass',7000,0.7,0.25,6);
const prato=(t0,v=0.5)=>ruido(t0,1.6,'highpass',5000,0.5,v,2.5);
const hz=m=>440*Math.pow(2,(m-69)/12);
const metais=(t0,midis,dur,vol)=>{midis.forEach(m=>{const f=hz(m);[0,-6,6].forEach(dt=>{const o=ac.createOscillator(),lp=ac.createBiquadFilter(),g=ac.createGain();o.type='sawtooth';o.frequency.value=f;o.detune.value=dt;
 lp.type='lowpass';lp.Q.value=1;lp.frequency.setValueAtTime(400,t0);lp.frequency.exponentialRampToValueAtTime(2600,t0+0.05);lp.frequency.exponentialRampToValueAtTime(900,t0+dur);
 env(g,t0,0.02,vol/3,dur);o.connect(lp).connect(g).connect(mix);o.start(t0);o.stop(t0+dur+0.1)})})};
const pad=(t0,midis,dur,vol)=>{midis.forEach(m=>{[-8,8].forEach(dt=>{const o=ac.createOscillator(),lp=ac.createBiquadFilter(),g=ac.createGain();o.type='sawtooth';o.frequency.value=hz(m);o.detune.value=dt;lp.type='lowpass';lp.frequency.value=1100;
 g.gain.setValueAtTime(0.0001,t0);g.gain.exponentialRampToValueAtTime(vol,t0+0.25);g.gain.setValueAtTime(vol,t0+dur-0.2);g.gain.exponentialRampToValueAtTime(0.0001,t0+dur);o.connect(lp).connect(g).connect(mix);o.start(t0);o.stop(t0+dur+0.05)})})};
const caixa=(t0,v=0.5)=>{ruido(t0,0.18,'highpass',1800,0.7,v,3);const o=ac.createOscillator(),g=ac.createGain();o.frequency.setValueAtTime(220,t0);o.frequency.exponentialRampToValueAtTime(160,t0+0.08);env(g,t0,0.002,v*0.6,0.09);o.connect(g).connect(mix);o.start(t0);o.stop(t0+0.12)};
const tímpano=(t0,v)=>{const o=ac.createOscillator(),g=ac.createGain();o.frequency.setValueAtTime(98,t0);o.frequency.exponentialRampToValueAtTime(82,t0+0.4);env(g,t0,0.005,v,0.5);o.connect(g).connect(mix);o.start(t0);o.stop(t0+0.6)};
const rolha=t0=>{const o=ac.createOscillator(),g=ac.createGain();o.frequency.setValueAtTime(900,t0);o.frequency.exponentialRampToValueAtTime(180,t0+0.06);env(g,t0,0.002,0.7,0.07);o.connect(g).connect(mix);o.start(t0);o.stop(t0+0.1);ruido(t0,0.25,'highpass',3000,0.5,0.35,4)};
const aplausos=(t0,dur,v)=>{const n=Math.floor(dur*28);for(let i=0;i<n;i++){const t=t0+Math.random()*dur,k=1-(t-t0)/dur;ruido(t,0.06,'bandpass',900+Math.random()*1800,1.2,v*(0.35+0.65*k)*(0.6+Math.random()*0.4),5)}};
const explosao=(t0,v=1)=>{const c=ac,n=Math.floor(c.sampleRate*2.2),b=c.createBuffer(1,n,c.sampleRate),d=b.getChannelData(0);
 for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/n,2.2);
 const src=c.createBufferSource();src.buffer=b;const lp=c.createBiquadFilter();lp.type='lowpass';lp.frequency.setValueAtTime(5000,t0);lp.frequency.exponentialRampToValueAtTime(180,t0+1.6);
 const g=c.createGain();g.gain.setValueAtTime(v*1.2,t0);src.connect(lp).connect(g).connect(mix);src.start(t0);
 const o=c.createOscillator(),g2=c.createGain();o.frequency.setValueAtTime(90,t0);o.frequency.exponentialRampToValueAtTime(28,t0+0.9);env(g2,t0,0.004,v,1.1);o.connect(g2).connect(mix);o.start(t0);o.stop(t0+1.3)};
const estalos=(t0,dur,v)=>{for(let i=0;i<Math.floor(dur*60);i++)ruido(t0+Math.random()*dur,0.012,'highpass',4000,0.6,v*(0.4+Math.random()*0.6),2)};
const fogo=(t0,v=0.8)=>{const o=ac.createOscillator(),g=ac.createGain();o.frequency.setValueAtTime(700,t0);o.frequency.exponentialRampToValueAtTime(2600,t0+0.55);
 g.gain.setValueAtTime(0.0001,t0);g.gain.exponentialRampToValueAtTime(0.07,t0+0.1);g.gain.exponentialRampToValueAtTime(0.0001,t0+0.58);o.connect(g).connect(mix);o.start(t0);o.stop(t0+0.6);
 explosao(t0+0.6,v*0.55);estalos(t0+0.65,0.9,0.35)};
const uhul=(t0,vozes,v)=>{for(let k=0;k<vozes;k++){const c=ac,st=t0+Math.random()*0.25,dur=0.8+Math.random()*0.5,f0=(Math.random()<0.5?130:220)*(0.85+Math.random()*0.35);
 const o=c.createOscillator();o.type='sawtooth';o.frequency.setValueAtTime(f0*0.85,st);o.frequency.exponentialRampToValueAtTime(f0*1.6,st+0.32);o.frequency.exponentialRampToValueAtTime(f0*1.25,st+dur);
 const vib=c.createOscillator(),vg=c.createGain();vib.frequency.value=5+Math.random()*2;vg.gain.value=f0*0.03;vib.connect(vg).connect(o.frequency);
 const f1=c.createBiquadFilter(),f2=c.createBiquadFilter(),g=c.createGain(),g1=c.createGain(),g2=c.createGain();
 f1.type='bandpass';f1.Q.value=6;f1.frequency.setValueAtTime(320,st);f1.frequency.linearRampToValueAtTime(620,st+0.35);
 f2.type='bandpass';f2.Q.value=8;f2.frequency.setValueAtTime(800,st);f2.frequency.linearRampToValueAtTime(1150,st+0.35);
 g1.gain.value=1;g2.gain.value=0.6;
 g.gain.setValueAtTime(0.0001,st);g.gain.exponentialRampToValueAtTime(v,st+0.08);g.gain.setValueAtTime(v,st+dur*0.6);g.gain.exponentialRampToValueAtTime(0.0001,st+dur);
 o.connect(f1).connect(g1).connect(g);o.connect(f2).connect(g2).connect(g);g.connect(mix);o.start(st);vib.start(st);o.stop(st+dur+0.05);vib.stop(st+dur+0.05)}};
const co=(t0,f,dur,v,sobe)=>{const c=ac,o=c.createOscillator();o.type='sawtooth';
 if(sobe){o.frequency.setValueAtTime(f*0.8,t0);o.frequency.exponentialRampToValueAtTime(f*1.35,t0+dur*0.55);o.frequency.exponentialRampToValueAtTime(f*0.75,t0+dur)}
 else{o.frequency.setValueAtTime(f*1.25,t0);o.frequency.exponentialRampToValueAtTime(f*0.8,t0+dur)}
 const f1=c.createBiquadFilter(),f2=c.createBiquadFilter(),g=c.createGain(),g2=c.createGain();
 f1.type='bandpass';f1.frequency.value=1100;f1.Q.value=3;f2.type='bandpass';f2.frequency.value=2600;f2.Q.value=5;g2.gain.value=0.5;
 g.gain.setValueAtTime(0.0001,t0);g.gain.exponentialRampToValueAtTime(v,t0+0.012);g.gain.setValueAtTime(v*0.8,t0+dur*0.7);g.gain.exponentialRampToValueAtTime(0.0001,t0+dur);
 o.connect(f1).connect(g);o.connect(f2).connect(g2).connect(g);g.connect(mix);o.start(t0);o.stop(t0+dur+0.02);
 ruido(t0,dur,'bandpass',1800,2,v*0.25,1.5)};
const coco=(t0,v=0.5,f=540)=>{co(t0,f*0.92,0.07,v*0.8,false);co(t0+0.1,f*1.08,0.15,v,false)};
const cacarejo=t0=>{for(let i=0;i<5;i++)coco(t0+i*0.32,0.5+i*0.03,540+i*12)};
const piu=(t0,f=3600,v=0.22)=>{const o=ac.createOscillator(),g=ac.createGain();o.type='sine';o.frequency.setValueAtTime(f,t0);o.frequency.exponentialRampToValueAtTime(f*1.12,t0+0.025);o.frequency.exponentialRampToValueAtTime(f*0.68,t0+0.13);
 env(g,t0,0.012,v,0.12);o.connect(g).connect(mix);o.start(t0);o.stop(t0+0.16)};
const casca=(t0,dur)=>{for(let i=0;i<Math.floor(dur*45);i++){const t=t0+Math.random()*dur;ruido(t,0.02+Math.random()*0.03,'bandpass',2500+Math.random()*3500,2,0.25+Math.random()*0.35,3)}
 tchuc(t0,1600,0.9);tchuc(t0+dur*0.6,2200,0.7)};
const racha=(t0,forca)=>{const n=Math.floor(6+forca*8);let t=t0;
 for(let i=0;i<n;i++){t+=0.004+Math.random()*0.014;ruido(t,0.004+Math.random()*0.006,'highpass',2800+Math.random()*2500,0.7,(0.35+Math.random()*0.4)*forca,2)}
 ruido(t0,0.03,'bandpass',1300,1.2,0.5*forca,4)};
const grita=(t0,f,v)=>{v*=1.7;let t=t0;const n=8+Math.floor(Math.random()*5);
 for(let k=0;k<n;k++){co(t,f*(0.94+Math.random()*0.12),0.07,v*(0.75+Math.random()*0.15),false);ruido(t,0.008,'bandpass',2200,1,v*0.2,2);t+=0.095+Math.random()*0.03}
 co(t+0.05,f*1.15,0.16,v,false);co(t+0.24,f*0.9,0.1,v*0.9,false)};
let galBuf=null,galLoad=null;
const carregaGalinha=()=>{if(galLoad||!ac)return;galLoad=Promise.resolve().then(()=>{return fetch('/aula/galinha.mp3').then(r=>{if(!r.ok)throw new Error('som');return r.arrayBuffer()}).then(b=>new Promise((ok,er)=>ac.decodeAudioData(b,ok,er)))}).then(buf=>{galBuf=buf}).catch(()=>{})};
let galSrc=null;
const tocaGalinha=(t0,fim)=>{const go=()=>{if(!galBuf)return;if(galSrc){try{galSrc.stop()}catch(e){}}const src=ac.createBufferSource(),g=ac.createGain();galSrc=src;src.buffer=galBuf;src.loop=true;
 const ini=Math.max(t0,ac.currentTime),fim=ini+40;g.gain.setValueAtTime(1.4,ini);g.gain.setValueAtTime(1.4,fim-1.5);g.gain.linearRampToValueAtTime(0.0001,fim);
 src.connect(g).connect(mix);src.onended=()=>{if(galSrc===src)calaMudo()};src.start(ini);src.stop(fim+0.05)};
 if(galBuf)go();else if(galLoad)galLoad.then(go)};
const festa=s=>{ // s = momento em que a casca se abre e o pintinho nasce
 racha(s-0.12,1);racha(s,1);racha(s+0.08,0.7);ruido(s+0.1,0.25,'bandpass',4000,0.8,0.12,3);
 // as galinhas gritam bem alto quando o pintinho aparece
 // cacarejo real (vídeo enviado pela Eli), repetido enquanto o pintinho se mexe
 tocaGalinha(s+0.1); // repete por 40 segundos
 let t=s+0.35;const fim=s+1.1+7.2;
 while(t<fim){const k=1-0.5*(t-s)/(fim-s),n=2+Math.floor(Math.random()*2); // pios em grupos curtos, como um pintinho de verdade
  for(let j=0;j<n;j++){const f=3200+Math.random()*500;piu(t,f,0.13*k);piu(t,f*2,0.025*k);t+=0.15+Math.random()*0.05}
  t+=0.35+Math.random()*0.35}
};
const som=n=>{if(!somOn||!AC())return;carregaGalinha();const t0=ac.currentTime+0.01;
 if(n===1)racha(t0,0.6);
 if(n===2){racha(t0,0.8);racha(t0+0.12,0.5)}
 if(n===3){racha(t0,1);[0.4,0.75,1.05,1.3,1.5].forEach((d,i)=>racha(t0+d,0.5+i*0.1));festa(t0+1.8)}
};
document.addEventListener('visibilitychange',()=>{if(!ac)return;if(document.hidden){ac.suspend();calaMudo()}else if(somOn){ac.resume();destrava()}});
$('fechar').addEventListener('click',()=>{try{calaMudo();if(galSrc)galSrc.stop();if(ac)ac.close()}catch(e){}scrollTo(0,0);location.reload()});
$('denovo').addEventListener('click',()=>{if(!somOn){somOn=true;const b=$('som');b.setAttribute('aria-pressed','true');b.textContent='🔊 Som ligado';if(mix)mix.gain.setTargetAtTime(0.8,ac.currentTime,0.05)}if(!AC())return;if(ac.state==='suspended')ac.resume();carregaGalinha();tocaGalinha(ac.currentTime+0.05)});
$('som').addEventListener('click',e=>{somOn=!somOn;e.currentTarget.setAttribute('aria-pressed',String(somOn));e.currentTarget.textContent=somOn?'🔊 Som ligado':'🔇 Som desligado';if(somOn)destrava();else calaMudo();if(mix)mix.gain.setTargetAtTime(somOn?0.8:0,ac.currentTime,0.05)});

btn.addEventListener('click',()=>{
 if(t>=3)return;
 t++;som(t);dots.forEach((d,i)=>d.classList.toggle('on',i<t));
 g.classList.remove('shake');void g.getBoundingClientRect();g.classList.add('shake');
 setTimeout(()=>g.classList.remove('shake'),500);
 svg.classList.remove('c1','c2','c3');svg.classList.add('c'+t);
 if(t===3){$('hint').textContent='A casca está se abrindo… Escute: o pintinho vai nascer!';g.classList.remove('shake');g.classList.add('big');setTimeout(()=>{g.classList.remove('big');hatch()},1800)}else{$('hint').textContent=msgs[t]}
});
// cartões
document.querySelectorAll('.card').forEach(c=>c.addEventListener('click',()=>c.classList.toggle('flip')));
// contagem
const alvo=new Date('2026-12-15T19:19:00-03:00');
const tick=()=>{const s=Math.max(0,(alvo-new Date())/1000);
 if(s===0){$('count').innerHTML='<div><b>É hoje!</b><span>A aula começou!</span></div>';$('cdsr').textContent='É hoje! A aula começou!';return}
 $('cd').textContent=Math.floor(s/86400);$('ch').textContent=Math.floor(s%86400/3600);$('cm').textContent=Math.floor(s%3600/60);const u=(n,a,b)=>n+' '+(n===1?a:b);$('cdsr').textContent=(Math.floor(s/86400)===1?'Falta ':'Faltam ')+u(Math.floor(s/86400),'dia','dias')+', '+u(Math.floor(s%86400/3600),'hora','horas')+' e '+u(Math.floor(s%3600/60),'minuto','minutos')+' para a aula.'};
tick();setInterval(tick,30000);
}
