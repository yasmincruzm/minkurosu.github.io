import { getApp, getApps, initializeApp } from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js';
import { GoogleAuthProvider, getAuth, onAuthStateChanged, signInWithEmailAndPassword, signInWithPopup, signOut } from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js';
import { doc, getFirestore, onSnapshot, setDoc } from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js';

/* ===== 1. Infraestrutura: Firebase ===== */
const firebaseConfig = {
  apiKey: "AIzaSyA8-Ab2dE48sVOhmT-HfxIL5_rzDMRdcCc",
  authDomain: "minkurosu.firebaseapp.com",
  projectId: "minkurosu",
  storageBucket: "minkurosu.firebasestorage.app",
  messagingSenderId: "290821725607",
  appId: "1:290821725607:web:5e39e561da53ac7c8a2a82",
  measurementId: "G-M7PWC6DDRH"
};
const ALLOWED=['mincruzm@gmail.com','yasmincruzm@hotmail.com'];
const app=getApps().length?getApp():initializeApp(firebaseConfig);
const auth=getAuth(app), db=getFirestore(app);
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>`&#${c.charCodeAt(0)};`);

/* ===== 2. Agenda: regras, dados e tela ===== */

const KEY='agenda_v1', H=48, $=s=>document.querySelector(s);
let data={tasks:[],sleep:{},updated:0};
try{data={...data,...JSON.parse(localStorage.getItem(KEY))}}catch{}
let view='semana', cur=new Date(), ref=null, unsub=null, sync='salvo neste aparelho', timer=null;
const CAT={casa:['🏠','#8fd3b6'],trabalho:['💻','#9db8ff'],saude:['💊','#ffa8b5'],estudo:['📚','#e3c27a'],lazer:['🎮','#c9a8ff'],outro:['✨','#b8c4d6']};
const iso=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
const add=(d,n)=>new Date(d.getFullYear(),d.getMonth(),d.getDate()+n);
const min=t=>{const[a,b]=t.split(':');return +a*60+ +b};
const hm=m=>`${String(Math.floor(m/60)%24).padStart(2,'0')}:${String(m%60).padStart(2,'0')}`;
const now=()=>{const d=new Date();return d.getHours()*60+d.getMinutes()};

function save(){
  data.tasks=data.tasks.filter(t=>!(t.repeat==='apagar'&&t.date<iso(new Date())));
  data.updated=Date.now();
  try{localStorage.setItem(KEY,JSON.stringify(data))}catch{}
  if(ref)setDoc(ref,JSON.parse(JSON.stringify(data))).then(()=>status('sincronizado'),()=>status('só neste aparelho'));
  render();
}
function status(s){sync=s;const e=$('#ag-sync');if(e)e.textContent=s}
onAuthStateChanged(auth,u=>{
  unsub?.();ref=null;
  if(!u)return;
  ref=doc(db,'agenda','principal');
  unsub=onSnapshot(ref,s=>{
    const r=s.data();
    if(r&&r.updated>data.updated){data=r;try{localStorage.setItem(KEY,JSON.stringify(r))}catch{}render()}
    else if(data.updated&&(!r||r.updated<data.updated))setDoc(ref,JSON.parse(JSON.stringify(data))).catch(()=>{});
    status('sincronizado');
  },()=>{ref=null;status('só neste aparelho (falta regra no Firestore)')});
});

const repeats=t=>['dia','semana','mes'].includes(t?.repeat);
const skipDay=(t,k)=>{t.skip=[...(t.skip||[]),k]};
function move(id,from,date,time){
  let t=data.tasks.find(x=>x.id===id);if(!t)return;
  if(repeats(t)){skipDay(t,from);const{skip,...c}=t;t={...c,id:String(Date.now()),repeat:'',done:{}};data.tasks.push(t)}
  t.date=date;t.time=time;save();
}
const occurs=(t,d)=>{
  const k=iso(d);
  if(k<t.date||t.skip?.includes(k)||(t.repeat==='apagar'&&t.date<iso(new Date())))return false;
  const a=new Date(t.date+'T00:00');
  return t.repeat==='dia'||(t.repeat==='semana'&&a.getDay()===d.getDay())||(t.repeat==='mes'&&a.getDate()===d.getDate())||k===t.date;
};

/* Monta o dia: fixos ficam, flexíveis se ajustam ao sono */
function plan(d){
  const k=iso(d), s=data.sleep[k];
  const list=data.tasks.filter(t=>occurs(t,d)).map(t=>({...t,at:t.time?min(t.time):null,ok:!!t.done?.[k]}));
  const out={list,late:[],info:null};
  if(!s?.dormi)return out;
  const wake=s.acordei?min(s.acordei):(min(s.dormi)+540)%1440;
  const hours=((wake-min(s.dormi)+1440)%1440)/60;
  const end=Math.min(1440,wake+900), low=hours<7.5;
  out.info={wake,hours,end,low};
  const busy=list.filter(t=>t.fixed&&t.at!=null).map(t=>[t.at,t.at+t.dur]);
  const start=Math.max(wake+60,s.from||0), gap=low?20:10;
  list.filter(t=>!t.fixed&&!t.ok)
    .sort((a,b)=>(low?b.key-a.key:0)||(a.at??1e4)-(b.at??1e4))
    .forEach(t=>{
      let p=Math.max(start,t.at??start),hit;
      while((hit=busy.find(([a,b])=>p<b&&p+t.dur>a)))p=hit[1]+gap;
      if(p+t.dur>end||(low&&hours<6&&!t.key)){t.at=null;out.late.push(t);return}
      t.at=p;busy.push([p,p+t.dur]);
    });
  return out;
}

const DEF=[
 ['dia','saude',5,'Escovar os dentes (manhã)'],['dia','saude',10,'Escovar e passar fio dental (noite)'],['dia','saude',20,'Banho'],['dia','saude',5,'Tomar remédios'],['dia','saude',20,'Café da manhã'],['dia','saude',40,'Almoçar'],['dia','saude',30,'Jantar'],['dia','casa',5,'Arrumar a cama'],['dia','casa',15,'Lavar a louça'],['dia','outro',15,'Separar coisas de amanhã'],
 ['semana','casa',30,'Lavar roupa'],['semana','casa',20,'Trocar roupa de cama e toalhas'],['semana','casa',30,'Limpar o banheiro'],['semana','casa',30,'Varrer e passar pano'],['semana','casa',10,'Tirar o lixo'],['semana','casa',60,'Fazer mercado'],['semana','saude',15,'Cortar e limpar unhas'],['semana','outro',20,'Planejar a semana'],
 ['mes','casa',30,'Limpar a geladeira'],['mes','outro',30,'Pagar e conferir contas'],['mes','saude',10,'Conferir remédios e consultas'],['mes','saude',5,'Ver se precisa trocar a escova de dentes'],['mes','casa',20,'Limpar a máquina de lavar'],['mes','outro',30,'Organizar papéis e arquivos']
].map(([freq,cat,dur,title],i)=>({id:'r'+i,freq,cat,dur,title}));
const lib=()=>data.rotina||DEF;
let sel=null, drag=null, mute=false;

const BASE=[['casa','Afazeres domésticos','casa',['Organizar o quarto','Guardar as roupas']],['estudo','Assuntos a estudar','estudo',[]],['hobby','Hobbies e exercícios','lazer',['Caminhada','Tempo de hobby']]]
  .map(([id,name,cat,it])=>({id,name,items:it.map((title,i)=>({id:id+i,title,cat,dur:60}))}));
const listas=()=>data.listas||structuredClone(BASE);
const all=()=>[...lib(),...listas().flatMap(l=>l.items)];
const opened=new Set(['casa','estudo','hobby']);
const item=(r,on,rm)=>`<div class="ag-item"><button data-rid="${esc(r.id)}" aria-pressed="${sel===r.id}"><span>⠿</span> ${CAT[r.cat][0]} ${esc(r.title)}${on?' ✓':''}</button><button data-${rm}="${esc(r.id)}" aria-label="Tirar da lista">×</button></div>`;
const box=(id,name,body)=>`<details data-box="${esc(id)}"${opened.has(id)?' open':''}><summary>${esc(name)}</summary>${body}</details>`;
function side(){
  const d0=add(cur,-cur.getDay()), week=[...Array(7)].map((_,i)=>add(d0,i));
  const inWeek=id=>data.tasks.some(t=>t.rid===id&&week.some(d=>occurs(t,d)));
  return `<aside class="ag-side ag-card"><label>Ao arrastar<select id="ag-mode">${[['semana','Repetir toda semana'],['','Só essa vez (fica salvo)'],['apagar','Só essa vez e apagar depois do dia']].map(([v,n])=>`<option value="${v}"${(data.mode??'semana')===v?' selected':''}>${n}</option>`).join('')}</select></label><small>Arraste pelo ⠿ até um horário, ou toque no item e depois no horário. O ✓ vale só para a semana que está na tela.</small>
  ${listas().map(l=>box(l.id,`${l.name} (${l.items.filter(r=>inWeek(r.id)).length}/${l.items.length})`,
    l.items.map(r=>item(r,inWeek(r.id),'rmi')).join('')+`<form class="ag-add" data-list="${esc(l.id)}"><input name="n" placeholder="Novo item" aria-label="Novo item" required><button>+</button></form><button data-rml="${esc(l.id)}">Excluir categoria</button>`)).join('')}
  <form class="ag-add" data-cat><input name="n" placeholder="Nova categoria" aria-label="Nova categoria" required><button>+</button></form>
  ${box('rotina','Rotina de higiene e casa',[['dia','Todo dia'],['semana','Toda semana'],['mes','Todo mês']].map(([f,n])=>`<h4>${n}</h4>${lib().filter(r=>r.freq===f).map(r=>item(r,data.tasks.some(t=>t.rid===r.id),'rm')).join('')}`).join('')+`<form id="ag-new"><input name="n" placeholder="Nova obrigação" required><select name="f"><option value="dia">Todo dia</option><option value="semana">Toda semana</option><option value="mes">Todo mês</option></select><button>Adicionar à rotina</button></form>`)}</aside>`;
}
function place(id,el){
  const slot=el?.closest('[data-slot]'), head=el?.closest('.ag-month>div, .ag-grid>div'), r=all().find(x=>x.id===id);
  const date=slot?.dataset.slot||head?.querySelector('[data-day]')?.dataset.day;
  if(!date||!r)return false;
  const time=slot?hm(Math.max(0,Math.min(1380,Math.floor((drag.y-slot.getBoundingClientRect().top)/H)*60))):'';
  data.tasks.push({id:String(Date.now()),rid:r.id,title:r.title,cat:r.cat,dur:r.dur,date,time,repeat:r.freq==='dia'||r.freq==='mes'?r.freq:data.mode??'semana',done:{}});
  sel=null;save();return true;
}
document.addEventListener('pointerdown',e=>{
  const ev=e.pointerType==='mouse'&&e.target.closest('[data-slot] [data-edit]');
  if(ev){drag={move:ev.dataset.edit,from:ev.closest('[data-slot]').dataset.slot,label:ev.textContent,x0:e.clientX,y0:e.clientY,off:e.clientY-ev.getBoundingClientRect().top};return}
  const b=e.target.closest('[data-rid]');
  if(!b||(e.pointerType!=='mouse'&&e.target.tagName!=='SPAN'))return;
  drag={id:b.dataset.rid,x0:e.clientX,y0:e.clientY};
});
document.addEventListener('pointermove',e=>{
  if(!drag)return;
  if(!drag.ghost){
    if(Math.hypot(e.clientX-drag.x0,e.clientY-drag.y0)<8)return;
    drag.ghost=document.body.appendChild(Object.assign(document.createElement('div'),{className:'ag-ghost',textContent:drag.label||all().find(r=>r.id===drag.id).title}));
  }
  drag.ghost.style.cssText=`left:${e.clientX+8}px;top:${e.clientY-20}px`;
  const sc=$('.ag-scroll'), r=sc?.getBoundingClientRect();
  if(r){if(e.clientY<r.top+70)sc.scrollTop-=12;else if(e.clientY>r.bottom-50)sc.scrollTop+=12}
  if(e.clientY>innerHeight-40)scrollBy(0,12);else if(e.clientY<40)scrollBy(0,-12);
});
const stop=e=>{
  if(!drag)return;
  if(drag.ghost){
    drag.ghost.remove();drag.y=e.clientY;
    mute=true;setTimeout(()=>mute=false);
    if(e.type==='pointerup'){
      const el=document.elementFromPoint(e.clientX,e.clientY);
      if(!drag.move)place(drag.id,el);
      else{const c=el?.closest('[data-slot]');if(c)move(drag.move,drag.from,c.dataset.slot,hm(Math.max(0,Math.min(1425,Math.round((e.clientY-drag.off-c.getBoundingClientRect().top)/H*4)*15))))}
    }
  }
  drag=null;
};
document.addEventListener('pointerup',stop);
document.addEventListener('pointercancel',stop);

const chip=t=>`<button class="ag-ev${t.ok?' ok':''}" style="--c:${CAT[t.cat][1]}" data-edit="${esc(t.id)}">${CAT[t.cat][0]} ${t.at!=null?hm(t.at)+' ':''}${esc(t.title)}${t.fixed?' 📌':''}</button>`;

function grid(days){
  const plans=days.map(plan);
  return `<div class="ag-scroll"><div class="ag-grid" style="--n:${days.length}"><i></i>${days.map((d,i)=>`<div><button class="ag-day${iso(d)===iso(new Date())?' today':''}" data-day="${iso(d)}">${d.toLocaleDateString('pt-BR',{weekday:'short',day:'numeric'})}</button>${plans[i].list.filter(t=>t.at==null&&!plans[i].late.some(l=>l.id===t.id)).map(chip).join('')}</div>`).join('')}
  <div class="ag-hours">${[...Array(24)].map((_,h)=>`<span>${h}h</span>`).join('')}</div>${days.map((d,i)=>{
    let ends=[];
    const ev=plans[i].list.filter(t=>t.at!=null).sort((a,b)=>a.at-b.at).map(t=>{
      let col=ends.findIndex(e=>e<=t.at);if(col<0)col=ends.length;
      ends[col]=t.at+Math.max(t.dur,30);return[t,col]});
    const n=ends.length||1;
    return `<div class="ag-col" data-slot="${iso(d)}">${ev.map(([t,c])=>`<div class="ag-pos" style="top:${t.at/60*H}px;height:${Math.max(t.dur,30)/60*H}px;left:${c/n*100}%;width:${100/n}%">${chip(t)}</div>`).join('')}</div>`}).join('')}</div></div>`;
}

function month(){
  const first=new Date(cur.getFullYear(),cur.getMonth(),1), start=add(first,-first.getDay());
  return `<div class="ag-month">${['dom','seg','ter','qua','qui','sex','sáb'].map(x=>`<b>${x}</b>`).join('')}${[...Array(42)].map((_,i)=>{
    const d=add(start,i), l=plan(d).list;
    return `<div class="${d.getMonth()!==cur.getMonth()?'out':''}"><button class="ag-day${iso(d)===iso(new Date())?' today':''}" data-day="${iso(d)}">${d.getDate()}</button>${l.slice(0,3).map(chip).join('')}${l.length>3?`<small>+${l.length-3}</small>`:''}</div>`}).join('')}</div>`;
}

function nowBox(){
  const e=$('#ag-now');if(!e)return;
  const p=plan(new Date()), m=now();
  const todo=p.list.filter(t=>!t.ok&&t.at!=null).sort((a,b)=>a.at-b.at);
  const a=todo.find(t=>t.at<=m&&m<t.at+t.dur), n=todo.find(t=>t.at>m), t=a||n;
  if(!t){e.innerHTML='<h3>Nada com horário agora. Pode respirar.</h3>';return}
  const left=timer?Math.max(0,Math.ceil((timer-Date.now())/1000)):0;
  e.innerHTML=`<small>${a?'agora':`a seguir, em ${t.at-m} min`}</small><h3>${CAT[t.cat][0]} ${esc(t.title)}</h3>
  ${t.steps?.[0]?`<p>Primeiro passo: ${esc(t.steps[0])}</p>`:''}
  <button data-done="${esc(t.id)}">✓ Feito</button> <button data-timer>${left?`${Math.floor(left/60)}:${String(left%60).padStart(2,'0')} · parar`:'Começar só 15 min'}</button>`;
}

function render(){
  const root=$('#tab-agenda'), top=root.querySelector('.ag-side')?.scrollTop||0, k=iso(cur), p=plan(cur), s=data.sleep[k]||{};
  const week=[...Array(7)].map((_,i)=>add(cur,i-cur.getDay()));
  const total=p.list.length, done=p.list.filter(t=>t.ok).length;
  root.innerHTML=`<div id="ag-now" class="ag-card"></div>
  <div class="ag-card ag-row"><label>Dormi às<input type="time" data-sleep="dormi" value="${s.dormi||''}"></label><label>Acordei às (vazio = 9h depois)<input type="time" data-sleep="acordei" value="${s.acordei||''}"></label><button data-push>Empurrar a partir de agora</button>
  <p>${p.info?`Acordar ${hm(p.info.wake)} · ${p.info.hours.toFixed(1)}h de sono · deitar até ${hm(p.info.end)}. ${p.info.low?'Dia leve: pausas maiores e o essencial primeiro.':''}`:'Informe o sono para reorganizar as tarefas flexíveis deste dia.'}</p></div>
  ${p.late.length?`<div class="ag-card"><b>Não coube hoje (tudo bem):</b> ${p.late.map(chip).join('')}</div>`:''}
  <form id="ag-quick" class="ag-row"><input name="q" placeholder="Despejar ideia ou tarefa nesse dia" required><button>Guardar</button><button type="button" data-new>+ Com detalhes</button></form>
  <div class="ag-row"><button data-move="-1" aria-label="Anterior">‹</button><button data-today>Hoje</button><button data-move="1" aria-label="Próximo">›</button><b>${cur.toLocaleDateString('pt-BR',view==='mes'?{month:'long',year:'numeric'}:{day:'numeric',month:'long'})}</b>
  ${['dia','semana','mes'].map(v=>`<button data-view="${v}" aria-pressed="${v===view}">${v==='mes'?'Mês':v[0].toUpperCase()+v.slice(1)}</button>`).join('')}<button data-calm>Modo calmo</button></div>
  <progress max="${total||1}" value="${done}"></progress> <small>${done} de ${total} no dia · <span id="ag-sync">${sync}</span></small>
  <div class="ag-work">${side()}<div>${view==='mes'?month():grid(view==='dia'?[cur]:week)}</div></div>`;
  nowBox();
  root.querySelector('.ag-side').scrollTop=top;
  const sc=root.querySelector('.ag-scroll');if(sc)sc.scrollTop=((p.info?.wake??420)/60)*H;
}

function edit(id,preset={}){
  const t=data.tasks.find(x=>x.id===id)||{date:iso(cur),dur:30,cat:'outro',repeat:'',...preset};
  const f=$('#ag-form');f.reset();f.dataset.id=t.id||'';f.dataset.day=iso(cur);$('#ag-scope').hidden=!repeats(t);
  for(const n of ['title','date','time','dur','place','url','cat','repeat'])f.elements[n].value=t[n]??'';
  if(repeats(t))f.elements.date.value=iso(cur);
  f.elements.steps.value=(t.steps||[]).join('\n');
  f.elements.fixed.checked=!!t.fixed;f.elements.key.checked=!!t.key;
  f.elements.done.checked=!!t.done?.[iso(cur)];
  const links=[];
  if(t.url)links.push(`<a target="_blank" rel="noopener" href="${esc(/^https?:\/\//i.test(t.url)?t.url:'https://'+t.url)}">Abrir site</a>`);
  if(t.place)links.push(`<a target="_blank" rel="noopener" href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(t.place)}">Ver no mapa</a>`);
  $('#ag-links').innerHTML=links.join(' ');
  $('#ag-del').hidden=!t.id;
  $('#ag-dialog').showModal();
}

$('#ag-form').addEventListener('submit',e=>{
  e.preventDefault();
  const f=e.target, v=Object.fromEntries(new FormData(f)), old=data.tasks.find(x=>x.id===f.dataset.id);
  const day=f.dataset.day, one=repeats(old)&&v.scope==='dia';
  if(repeats(old)&&!one&&v.date===day)v.date=old.date;
  delete v.scope;
  const done={...old?.done};
  if(v.done)done[one?v.date:day]=true;else delete done[day];
  const t={...v,id:old?.id||String(Date.now()),dur:+v.dur||30,fixed:!!v.fixed,key:!!v.key,steps:v.steps.split('\n').filter(Boolean),done};
  if(one){skipDay(old,day);t.id=String(Date.now());t.repeat='';delete t.skip;data.tasks.push(t)}
  else{t.skip=old?.skip||[];data.tasks=data.tasks.filter(x=>x.id!==t.id).concat(t)}
  $('#ag-dialog').close();save();
});
$('#ag-del').onclick=()=>{
  if($('#ag-del').dataset.sure){
    const f=$('#ag-form'), t=data.tasks.find(x=>x.id===f.dataset.id);
    if(repeats(t)&&f.elements.scope.value==='dia')skipDay(t,f.dataset.day);
    else data.tasks=data.tasks.filter(x=>x!==t);$('#ag-dialog').close();save()}
  else{$('#ag-del').dataset.sure=1;$('#ag-del').textContent='Tocar de novo para excluir'}
};
$('#ag-dialog').addEventListener('close',()=>{delete $('#ag-del').dataset.sure;$('#ag-del').textContent='Excluir'});
$('#ag-close').onclick=()=>$('#ag-dialog').close();

document.addEventListener('click',e=>{
  if(mute)return;
  const tab=e.target.closest('[data-tab]');
  if(tab){
    document.querySelectorAll('.tab-panel').forEach(x=>x.classList.toggle('active',x.id==='tab-'+tab.dataset.tab));
    document.querySelectorAll('[data-tab]').forEach(x=>x.classList.toggle('active',x.dataset.tab===tab.dataset.tab));
  }
  if(!e.target.closest('#tab-agenda'))return;
  const b=e.target.closest('button'), d=b?.dataset;
  if(d?.rmi){data.listas=listas().map(l=>({...l,items:l.items.filter(r=>r.id!==d.rmi)}));save();return}
  if(d?.rml){
    if(!d.sure){d.sure=1;b.textContent='Tocar de novo para excluir';return}
    data.listas=listas().filter(l=>l.id!==d.rml);save();return}
  if(d?.rid){sel=sel===d.rid?null:d.rid;render();return}
  if(d?.rm){data.rotina=lib().filter(r=>r.id!==d.rm);save();return}
  if(sel&&(!b||d.day)){drag={y:e.clientY};const ok=place(sel,e.target);drag=null;if(ok)return}
  if(!b){const c=e.target.closest('[data-slot]');if(c){cur=new Date(c.dataset.slot+'T00:00');edit(null,{time:hm(Math.floor((e.clientY-c.getBoundingClientRect().top)/H*2)*30),fixed:true})}return}
  if(d.edit){const day=b.closest('[data-slot]')?.dataset.slot;if(day)cur=new Date(day+'T00:00');edit(d.edit)}
  else if('new'in d)edit();
  else if(d.done){const t=data.tasks.find(x=>x.id===d.done);(t.done||={})[iso(new Date())]=true;timer=null;save()}
  else if('timer'in d){timer=timer?null:Date.now()+900000;nowBox()}
  else if('push'in d){cur=new Date();(data.sleep[iso(cur)]||={}).from=now();save()}
  else if('calm'in d)$('#tab-agenda').classList.toggle('calm');
  else{
    if(d.view)view=d.view;
    if(d.day){cur=new Date(d.day+'T00:00');view='dia'}
    if('today'in d)cur=new Date();
    if(d.move)cur=view==='mes'?new Date(cur.getFullYear(),cur.getMonth()+ +d.move,1):add(cur,d.move*(view==='semana'?7:1));
    render();
  }
});
$('#tab-agenda').addEventListener('change',e=>{
  if(e.target.id==='ag-mode'){data.mode=e.target.value;save();return}
  const k=e.target.dataset.sleep;if(!k)return;
  (data.sleep[iso(cur)]||={})[k]=e.target.value;save();
});
$('#tab-agenda').addEventListener('submit',e=>{
  e.preventDefault();
  const f=e.target, lid=f.dataset.list;
  if(lid){
    const l=listas(), x=l.find(y=>y.id===lid);
    x.items.push({id:'i'+Date.now(),title:f.n.value,cat:{casa:'casa',estudo:'estudo',hobby:'lazer'}[lid]||'outro',dur:60});
    data.listas=l;save();$(`[data-list="${lid}"] input`)?.focus();return}
  if('cat'in f.dataset){const id='l'+Date.now();opened.add(id);data.listas=listas().concat({id,name:f.n.value,items:[]});save();return}
  if(e.target.id==='ag-new'){data.rotina=lib().concat({id:'u'+Date.now(),freq:e.target.f.value,cat:'outro',dur:30,title:e.target.n.value});save();return}
  data.tasks.push({id:String(Date.now()),title:e.target.q.value,date:iso(cur),dur:30,cat:'outro',done:{}});save();
});
$('#tab-agenda').addEventListener('toggle',e=>{
  const id=e.target.dataset.box;if(id)e.target.open?opened.add(id):opened.delete(id);
},true);
let lastDay=iso(new Date());
setInterval(()=>{const k=iso(new Date());if(k!==lastDay){lastDay=k;cur=new Date();render()}},60000);
setInterval(()=>{if(timer&&Date.now()>=timer){timer=null;navigator.vibrate?.(300)}nowBox()},1000);
render();

/* ===== 3. Finanças ===== */
{

const root=document.querySelector('#tab-financas');
let items=[], ref=null, unsub=null, status='Carregando…', ready=false;
const today=new Date(), pad=n=>String(n).padStart(2,'0');
let month=`${today.getFullYear()}-${pad(today.getMonth()+1)}`;
const brl=v=>v.toLocaleString('pt-BR',{style:'currency',currency:'BRL'});

onAuthStateChanged(auth,u=>{
  unsub?.();ready=false;items=[];
  if(!u?.email)return render();
  ref=doc(db,'agenda','financas');
  unsub=onSnapshot(ref,s=>{items=s.data()?.items||[];ready=true;status='Sincronizado';render()},
    ()=>{ready=false;status='Sem acesso no Firestore: confira a regra.';render()});
});
function save(){
  setDoc(ref,{items}).catch(()=>{status='Não salvou. Confira a conexão e a regra.';render()});
  render();
}
function render(){
  const list=items.filter(i=>i.fixo?i.date.slice(0,7)<=month:i.date.slice(0,7)===month);
  const sum=f=>list.filter(f).reduce((t,i)=>t+i.value,0);
  const inc=sum(i=>i.type==='entrada'), out=sum(i=>i.type==='saida');
  const cats={};list.filter(i=>i.type==='saida').forEach(i=>cats[i.cat]=(cats[i.cat]||0)+i.value);
  root.innerHTML=`<p>${status}</p><label>Mês <input type="month" id="fin-month" value="${month}"></label>
  <div class="ag-row"><p>Entradas: <b>${brl(inc)}</b> · Saídas: <b>${brl(out)}</b> · Saldo: <b>${brl(inc-out)}</b> · Falta pagar: <b>${brl(sum(i=>i.type==='saida'&&!i.paid?.[month]))}</b></p></div>
  <form class="ag-row"><select name="type"><option value="saida">Saída</option><option value="entrada">Entrada</option></select><input name="desc" placeholder="Descrição" required><input name="value" type="number" step="0.01" min="0.01" placeholder="Valor (R$)" required><input name="cat" placeholder="Categoria"><input name="date" type="date" value="${month}-01" required><label><input type="checkbox" name="fixo"> Repete todo mês</label><button ${ready?'':'disabled'}>Adicionar</button></form>
  ${Object.entries(cats).map(([c,v])=>`<div>${esc(c)}: ${brl(v)}<br><progress max="${out}" value="${v}"></progress></div>`).join('')}
  ${list.map(i=>`<div class="ag-row"><span>${i.date.slice(8)}/${month.slice(5)} ${esc(i.desc)} <b>${i.type==='saida'?'−':'+'}${brl(i.value)}</b></span><button data-pay="${i.id}">${i.paid?.[month]?'✓ Feito':'Pendente'}</button><button data-del="${i.id}">Excluir</button></div>`).join('')||'<p>Nada neste mês. Adicione a primeira conta ou entrada.</p>'}`;
}
root.addEventListener('change',e=>{if(e.target.id==='fin-month'&&e.target.value){month=e.target.value;render()}});
root.addEventListener('submit',e=>{
  e.preventDefault();if(!ready)return;
  const v=Object.fromEntries(new FormData(e.target));
  items.push({...v,id:String(Date.now()),value:+v.value,cat:v.cat||'Outros',fixo:!!v.fixo,paid:{}});save();
});
root.addEventListener('click',e=>{
  const b=e.target.closest('button'), d=b?.dataset;if(!d||!ready)return;
  if(d.pay){const i=items.find(x=>x.id===d.pay);(i.paid||={})[month]=!i.paid[month];save()}
  if(d.del){if(!d.sure){d.sure=1;b.textContent='Tocar de novo (apaga todos os meses)';return}items=items.filter(x=>x.id!==d.del);save()}
});
}

/* ===== 4. Login e abas ===== */
{
const $=s=>document.querySelector(s), say=t=>$('#login-msg').textContent=t;
const fail=()=>say('Não foi possível entrar. Confira os dados e tente de novo.');
$('#login form').onsubmit=e=>{e.preventDefault();signInWithEmailAndPassword(auth,e.target.email.value,e.target.senha.value).catch(fail)};
$('#google').onclick=()=>signInWithPopup(auth,new GoogleAuthProvider()).catch(fail);
$('#sair').onclick=()=>signOut(auth);
$('[data-tab="site"]').addEventListener('click',()=>{const f=$('#tab-site iframe');if(!f.getAttribute('src'))f.src='admin.html'});
onAuthStateChanged(auth,u=>{
  const ok=ALLOWED.includes(u?.email?.toLowerCase());
  $('#app').classList.toggle('hidden',!ok);$('#login').classList.toggle('hidden',ok);
  if(!ok){$('#tab-site iframe').removeAttribute('src');if(u?.email){say('Esse e-mail não tem acesso.');signOut(auth)}}
});
}
