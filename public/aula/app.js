"use strict";
{
const $=id=>document.getElementById(id);
const btn=$('tapEgg'),g=$('eggG'),svg=btn.querySelector('svg'),dots=[...document.querySelectorAll('.taps i')];
const msgs=['Este ovo está chocando há nove meses. Toque para ver o pintinho nascer.','Viu? Ele bicou a casca… Toque de novo!','A casca está rachando… Mais um toque!','Uhul! Aqui tem vida! Você também pode descobrir o seu Indez, botar os seus ovos e multiplicar os seus ninhos.'];
let t=0;
const hatch=()=>{t=3;dots.forEach(d=>d.classList.add('on'));svg.classList.add('hatched');$('reveal').classList.add('show');/* o leitor de tela recebe essa frase junto com os detalhes; o aviso ao vivo é desligado para não ser cortado pela mudança de foco */
 $('hint').setAttribute('aria-live','off');$('hint').setAttribute('aria-hidden','true');$('hint').textContent=msgs[3];
 btn.setAttribute('aria-label','O pintinho já nasceu. Os detalhes da aula estão logo abaixo.');btn.setAttribute('aria-disabled','true');
 setTimeout(()=>$('revealTitle').focus(),600)};
$('skip').addEventListener('click',e=>{e.preventDefault();hatch()});
btn.addEventListener('click',()=>{
 if(t>=3)return;
 t++;dots.forEach((d,i)=>d.classList.toggle('on',i<t));
 g.classList.remove('shake');void g.getBoundingClientRect();g.classList.add('shake');
 setTimeout(()=>g.classList.remove('shake'),500);
 svg.classList.remove('c1','c2','c3');svg.classList.add('c'+t);
 if(t===3){g.classList.remove('shake');g.classList.add('big');setTimeout(()=>{g.classList.remove('big');hatch()},450)}else{$('hint').textContent=msgs[t]}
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
