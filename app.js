/* ============ ДАННЫЕ ============ */
const ADMIN=document.body.dataset.page==='admin';
const FILE='data/data.json',CFG_KEY='kvhl_gh',DRAFT_KEY='kvhl_draft';
const uid=()=>Math.random().toString(36).slice(2,9);
const DEFAULT={
 settings:{name:'КВХЛ',full:'Хоккейная лига',tagline:'Хоккей — это наша страсть',season:'Сезон 2026/27'},
 divisions:[{id:'d1',name:'Чуй',conf:'west'},{id:'d2',name:'Тянь-Шань',conf:'east'}],
 teams:[
  {id:'t1',name:'Барс',city:'Бишкек',short:'БАР',color:'#e63946',division:'d1',logo:''},
  {id:'t2',name:'Снежные барсы',city:'Каракол',short:'СНБ',color:'#4cc9f0',division:'d2',logo:''},
  {id:'t3',name:'Тулпар',city:'Ош',short:'ТУЛ',color:'#2ecc71',division:'d2',logo:''},
  {id:'t4',name:'Алатау',city:'Токмок',short:'АЛА',color:'#f4a261',division:'d1',logo:''},
  {id:'t5',name:'Иссык-Куль',city:'Чолпон-Ата',short:'ИКУ',color:'#4361ee',division:'d2',logo:''},
  {id:'t6',name:'Ала-Тоо',city:'Нарын',short:'АЛТ',color:'#9b5de5',division:'d1',logo:''}],
 matches:[
  {id:'m1',date:'2026-11-20',time:'18:00',home:'t1',away:'t2',hs:4,as:2,ot:false,status:'final'},
  {id:'m2',date:'2026-11-22',time:'17:00',home:'t3',away:'t4',hs:3,as:2,ot:true,status:'final'},
  {id:'m3',date:'2026-11-25',time:'19:00',home:'t5',away:'t6',hs:1,as:5,ot:false,status:'final'},
  {id:'m4',date:'2026-11-28',time:'18:30',home:'t2',away:'t3',hs:2,as:3,ot:false,res:'so',status:'final'},
  {id:'m5',date:'2026-12-06',time:'18:00',home:'t4',away:'t1',hs:'',as:'',ot:false,status:'scheduled'},
  {id:'m6',date:'2026-12-08',time:'19:00',home:'t6',away:'t3',hs:'',as:'',ot:false,status:'scheduled'},
  {id:'m7',date:'2026-12-10',time:'17:30',home:'t2',away:'t5',hs:'',as:'',ot:false,status:'scheduled'}],
 news:[
  {id:'n1',date:'2026-11-29',title:'Старт нового сезона КВХЛ',text:'Лига открыла сезон 2026/27. Шесть команд поборются за главный трофей.'},
  {id:'n2',date:'2026-11-26',title:'«Ала-Тоо» громит соперника',text:'Нарынская команда разгромила «Иссык-Куль» со счётом 5:1.'}],
 players:[
  {id:'p1',name:'Артём Иванов',team:'t1',pos:'Нап',num:17,gp:4,g:5,a:3},
  {id:'p2',name:'Бек Сыдыков',team:'t3',pos:'Нап',num:9,gp:4,g:3,a:4},
  {id:'p3',name:'Руслан Каримов',team:'t6',pos:'Защ',num:5,gp:4,g:2,a:6},
  {id:'p4',name:'Данияр Омуров',team:'t2',pos:'Нап',num:11,gp:4,g:4,a:1}]
};
let D=load();
function norm(s){
 if(!s.divisions){s.divisions=JSON.parse(JSON.stringify(DEFAULT.divisions));s.teams.forEach(t=>{const d=DEFAULT.teams.find(x=>x.id===t.id);if(d&&!t.division)t.division=d.division})}
 s.teams.forEach(t=>{if(t.logo===undefined)t.logo='';if(t.division===undefined)t.division=''});
 (s.matches||[]).forEach(m=>{if(!m.res)m.res=m.ot?'ot':'reg'});
 if(!s.table||!Array.isArray(s.table.rows))s.table={mode:'auto',rows:[]};
 delete s.settings.password;
 return s}
function clone(o){return JSON.parse(JSON.stringify(o))}
function load(){return norm(clone(DEFAULT))}
function toast(t='Готово',bad){const e=document.getElementById('toast');e.textContent=t;e.classList.toggle('bad',!!bad);e.classList.add('show');clearTimeout(toast.t);toast.t=setTimeout(()=>e.classList.remove('show'),1400+t.length*45)}

/* ---- GitHub: запись данных прямо в репозиторий (только админка) ---- */
let cfg=null;try{cfg=JSON.parse(localStorage.getItem(CFG_KEY)||'null')}catch(e){}
let dirty=false,pubBusy=false,baseSha=null,adminErr='',logoCache={};
const rid=n=>[...crypto.getRandomValues(new Uint8Array(n))].map(b=>b.toString(16).padStart(2,'0')).join('');
const b64enc=s=>{const b=new TextEncoder().encode(s);let x='';for(let i=0;i<b.length;i+=0x8000)x+=String.fromCharCode.apply(null,b.subarray(i,i+0x8000));return btoa(x)};
const b64dec=b=>new TextDecoder().decode(Uint8Array.from(atob(b.replace(/\s/g,'')),c=>c.charCodeAt(0)));
async function gh(path,opt={}){
 const r=await fetch('https://api.github.com/repos/'+cfg.repo+path,{cache:'no-store',...opt,headers:{Accept:'application/vnd.github+json',Authorization:'Bearer '+cfg.token,...(opt.headers||{})}});
 const j=await r.json().catch(()=>({}));
 if(!r.ok){if(r.status===401){logout(true);throw new Error('Токен не подошёл или истёк — войдите заново')}const e=new Error(j.message||'Ошибка '+r.status);e.status=r.status;throw e}
 return j}
const q=p=>'/contents/'+p.split('/').map(encodeURIComponent).join('/');
async function readRemote(){
 try{const j=await gh(q(FILE)+'?ref='+encodeURIComponent(cfg.branch));return{data:JSON.parse(b64dec(j.content)),sha:j.sha}}
 catch(e){if(e.status===404)return{data:null,sha:null};throw e}}
function readDraft(){try{const d=JSON.parse(localStorage.getItem(DRAFT_KEY)||'null');return d&&d.teams?d:null}catch(e){return null}}
function clearDraft(){try{localStorage.removeItem(DRAFT_KEY)}catch(e){}}
function writeDraft(){try{localStorage.setItem(DRAFT_KEY,JSON.stringify(D))}catch(e){toast('Черновик не сохранён: память браузера заполнена',true)}}
/* загрузить данные из репозитория (или поднять несохранённый черновик) */
async function pull(useDraft){
 const {data,sha}=await readRemote();baseSha=sha;
 const dr=useDraft?readDraft():null;
 if(dr){D=norm(dr);dirty=true;return}
 D=norm(data&&data.teams?data:clone(DEFAULT));dirty=!sha;clearDraft();
}
/* вызывается после любой правки в админке */
function save(){dirty=true;writeDraft();bar();toast('Изменено — нажмите «Опубликовать на сайт»')}
async function dropFile(path){try{const j=await gh(q(path)+'?ref='+encodeURIComponent(cfg.branch));await gh(q(path),{method:'DELETE',body:JSON.stringify({message:'Удалить '+path,sha:j.sha,branch:cfg.branch})})}catch(e){}}
const logoPaths=d=>new Set((d?.teams||[]).map(t=>t.logo).filter(u=>/^logos\//.test(u||'')));
async function publish(){
 if(pubBusy)return;pubBusy=true;bar();
 try{
  const cur=await readRemote();
  if(cur.sha&&baseSha&&cur.sha!==baseSha&&!confirm('Данные на сайте изменились после того, как вы открыли админку (возможно, с другого устройства). Перезаписать их вашей версией?'))return;
  for(const t of D.teams)if(/^data:image\//.test(t.logo||'')){
   const path='logos/'+t.id+'-'+rid(3)+'.png';
   await gh(q(path),{method:'PUT',body:JSON.stringify({message:'Логотип: '+t.name,content:t.logo.split(',')[1],branch:cfg.branch})});
   logoCache[path]=t.logo;t.logo=path;writeDraft();
  }
  const content=b64enc(JSON.stringify(D,null,1)+'\n');let sha=cur.sha;
  for(let i=0;;i++){
   try{const r=await gh(q(FILE),{method:'PUT',body:JSON.stringify({message:'Обновление данных лиги',content,branch:cfg.branch,...(sha?{sha}:{})})});baseSha=r.content.sha;break}
   catch(e){if(i<2&&(e.status===409||e.status===422)){sha=(await readRemote()).sha;continue}throw e}}
  const keep=logoPaths(D);for(const p of logoPaths(cur.data))if(!keep.has(p))await dropFile(p);
  dirty=false;clearDraft();
  toast('Опубликовано! Сайт обновится через 1–2 минуты');
 }catch(e){toast('Не удалось опубликовать: '+e.message,true)}
 finally{pubBusy=false;bar();if(ADMIN)render()}
}
function logout(silent){
 if(!silent&&dirty&&!confirm('Есть неопубликованные изменения, они пропадут. Выйти?'))return;
 cfg=null;dirty=false;adminErr='';try{localStorage.removeItem(CFG_KEY)}catch(e){}clearDraft();if(ADMIN)render();bar();
}
async function discard(){
 if(!confirm('Отменить все неопубликованные изменения и загрузить данные с сайта?'))return;
 try{clearDraft();await pull(false);toast('Изменения отменены')}catch(e){toast(e.message,true)}render();bar();
}
function bar(){
 let b=document.getElementById('pubbar');
 if(!ADMIN||!cfg||!dirty){b&&b.remove();return}
 if(!b){b=document.createElement('div');b.id='pubbar';b.className='pubbar';document.body.appendChild(b)}
 b.innerHTML=`<span>● Есть неопубликованные изменения</span><button class="pri" id="pubbtn" ${pubBusy?'disabled':''}>${pubBusy?'Публикую…':'Опубликовать на сайт'}</button><button id="pubcancel" ${pubBusy?'disabled':''}>Отменить</button>`;
 b.querySelector('#pubbtn').onclick=publish;b.querySelector('#pubcancel').onclick=discard;
}
window.addEventListener('beforeunload',e=>{if(ADMIN&&dirty){e.preventDefault();e.returnValue=''}});
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const T=id=>D.teams.find(t=>t.id===id)||{name:'—',short:'—',color:'#555',city:''};
const CONF={west:'Запад',east:'Восток'};
const DV=id=>D.divisions.find(d=>d.id===id);
const confOf=id=>DV(T(id).division)?.conf||'';
const safeImg=u=>/^(data:image\/(png|jpeg|webp|gif);base64,|logos\/[\w.-]+$)/.test(u||'')?u:'';
const logoSrc=u=>logoCache[u]||u;
const mark=(t,s=22)=>safeImg(t.logo)?`<img class="lg" src="${esc(logoSrc(t.logo))}" alt="" style="width:${s}px;height:${s}px">`:dot(t.color);
const fdate=d=>{if(!d)return'';const x=new Date(d+'T00:00');return isNaN(x)?d:x.toLocaleDateString('ru-RU',{day:'numeric',month:'long'})};

/* ============ ТУРНИРНАЯ ТАБЛИЦА ============ */
const ZERO=()=>({gp:0,w:0,ow:0,sw:0,l:0,ol:0,sl:0,gd:0,pts:0});
const resOf=m=>m.res||(m.ot?'ot':'reg');
function autoStandings(){
 const r={};D.teams.forEach(t=>r[t.id]={id:t.id,...ZERO(),gf:0,ga:0});
 D.matches.filter(m=>m.status==='final'&&r[m.home]&&r[m.away]).forEach(m=>{
  const h=+m.hs||0,a=+m.as||0,H=r[m.home],A=r[m.away];
  H.gp++;A.gp++;H.gf+=h;H.ga+=a;A.gf+=a;A.ga+=h;
  if(h===a)return;
  const [W,L]=h>a?[H,A]:[A,H],x=resOf(m);
  if(x==='so'){W.sw++;W.pts+=2;L.sl++;L.pts+=1}
  else if(x==='ot'){W.ow++;W.pts+=2;L.ol++;L.pts+=1}
  else{W.w++;W.pts+=3;L.l++}
 });
 return Object.values(r).map(x=>({...x,gd:x.gf-x.ga})).sort((a,b)=>b.pts-a.pts||b.gd-a.gd||b.gf-a.gf);
}
function syncTable(){
 const ids=new Set(D.teams.map(t=>t.id));
 D.table.rows=D.table.rows.filter(r=>ids.has(r.id));
 D.teams.forEach(t=>{if(!D.table.rows.some(r=>r.id===t.id))D.table.rows.push({id:t.id,...ZERO()})});
}
function standings(){
 if(D.table.mode==='manual'){syncTable();return D.table.rows}
 return autoStandings();
}

/* ============ ВИДЫ ============ */
const dot=c=>`<span class="dot" style="background:${esc(c)}"></span>`;
function matchRow(m){
 const h=T(m.home),a=T(m.away),fin=m.status==='final';
 return `<div class="match"><div class="date">${fdate(m.date)}<br>${esc(m.time)}</div>
 <div class="t">${mark(h,26)}${esc(h.name)}</div>
 <div class="score">${fin?`${esc(m.hs)} : ${esc(m.as)}`:'— : —'}</div>
 <div class="t r">${esc(a.name)}${mark(a,26)}</div>
 <div class="st"><span class="badge ${fin?'fin':''}">${fin?({ot:'Завершён, ОТ',so:'Завершён, Б'}[resOf(m)]||'Завершён'):'Анонс'}</span></div></div>`;
}
const gdf=n=>{n=+n||0;return n>0?'+'+n:String(n)};
function table(full,list){
 const rows=(list||standings()).map((r,i)=>{const t=T(r.id);
  return `<tr><td>${i+1}</td><td class="l"><span class="team" style="gap:8px">${mark(t)}<b>${esc(t.name)}</b></span></td><td>${r.gp}</td>${full?`<td>${r.w}</td><td>${r.ow}</td><td>${r.sw}</td><td>${r.l}</td><td>${r.ol}</td><td>${r.sl}</td>`:''}<td>${gdf(r.gd)}</td><td class="pts">${r.pts}</td></tr>`}).join('');
 return `<div class="tbl"><table><thead><tr><th>#</th><th class="l">Команда</th><th title="Игры">И</th>${full?'<th title="Выигрыши">В</th><th title="Выигрыши в овертайме">ВО</th><th title="Выигрыши по буллитам">ВБ</th><th title="Проигрыши">П</th><th title="Проигрыши в овертайме">ПО</th><th title="Проигрыши по буллитам">ПБ</th>':''}<th title="Разница шайб">Ш</th><th title="Очки">О</th></tr></thead><tbody>${rows}</tbody></table></div>`;
}
function newsCard(n){return `<div class="card news"><span class="date">${fdate(n.date)}</span><h3>${esc(n.title)}</h3><p>${esc(n.text)}</p></div>`}
const sorted=(arr,k,desc)=>[...arr].sort((a,b)=>desc?String(b[k]).localeCompare(String(a[k])):String(a[k]).localeCompare(String(b[k])));

let stTab='all';
const views={
 home(){
  const up=sorted(D.matches.filter(m=>m.status!=='final'),'date').slice(0,4);
  const res=sorted(D.matches.filter(m=>m.status==='final'),'date',1).slice(0,4);
  const nw=sorted(D.news,'date',1).slice(0,3);
  return `<div class="hero"><h1>${esc(D.settings.full)} «${esc(D.settings.name)}»</h1><p>${esc(D.settings.tagline)} · ${esc(D.settings.season)}</p></div>
  <div class="grid g2"><div>
   <h2>Ближайшие матчи</h2><div class="card" style="padding:4px">${up.map(matchRow).join('')||'<div class="empty">Нет запланированных матчей</div>'}</div>
   <h2 style="margin-top:22px">Последние результаты</h2><div class="card" style="padding:4px">${res.map(matchRow).join('')||'<div class="empty">Пока нет результатов</div>'}</div>
  </div><div>
   <h2>Таблица</h2><div class="card">${table(false)}</div>
   <h2 style="margin-top:22px">Новости</h2><div class="grid">${nw.map(newsCard).join('')||'<div class="empty">Нет новостей</div>'}</div>
  </div></div>`;
 },
 matches(){
  const all=sorted(D.matches,'date',1);
  return `<h2>Календарь и результаты</h2><div class="card" style="padding:4px">${all.map(matchRow).join('')||'<div class="empty">Матчей нет</div>'}</div>`;
 },
 standings(){
  const tabs=[['all','Общая'],['west','Запад'],['east','Восток'],['div','Дивизионы']];
  const all=standings();
  let body;
  if(stTab==='all')body=table(true,all);
  else if(stTab==='west'||stTab==='east')body=table(true,all.filter(r=>confOf(r.id)===stTab));
  else{
   const groups=[];
   ['west','east'].forEach(c=>D.divisions.filter(d=>d.conf===c).forEach(d=>groups.push([CONF[c]+' · '+d.name,all.filter(r=>T(r.id).division===d.id)])));
   const none=all.filter(r=>!DV(T(r.id).division));
   if(none.length)groups.push(['Без дивизиона',none]);
   body=groups.map(([n,l])=>`<h3 class="gh">${esc(n)}</h3>${l.length?table(true,l):'<div class="empty">Нет команд</div>'}`).join('')||'<div class="empty">Нет данных</div>';
  }
  return `<h2>Турнирная таблица</h2><div class="tabs">${tabs.map(([k,l])=>`<button class="${stTab===k?'on':''}" data-st="${k}">${l}</button>`).join('')}</div><div class="card">${body}<p class="date">И — игры, В — выигрыши, ВО — выигрыши в овертайме, ВБ — выигрыши по буллитам, П — проигрыши, ПО — проигрыши в овертайме, ПБ — проигрыши по буллитам, Ш — разница шайб, О — очки${D.table.mode==='auto'?' (авторасчёт: 3 за победу в основное время, 2 за победу в ОТ/по буллитам, 1 за поражение в ОТ/по буллитам)':''}</p></div>`;
 },
 teams(){
  const card=t=>`<div class="card team"><div class="emb" style="background:${safeImg(t.logo)?'transparent':esc(t.color)}">${safeImg(t.logo)?`<img src="${esc(logoSrc(t.logo))}" alt="">`:esc(t.short)}</div><div><b style="font-size:18px">${esc(t.name)}</b><div class="date">${esc(t.city)}</div></div></div>`;
  const sec=(n,l)=>l.length?`${n?`<h3 class="gh">${esc(n)}</h3>`:''}<div class="grid g3">${l.map(card).join('')}</div>`:'';
  let out='';
  ['west','east'].forEach(c=>D.divisions.filter(d=>d.conf===c).forEach(d=>out+=sec(CONF[c]+' · '+d.name,D.teams.filter(t=>t.division===d.id))));
  out+=sec(D.divisions.length?'Без дивизиона':'',D.teams.filter(t=>!DV(t.division)));
  return `<h2>Клубы</h2>${out||'<div class="empty">Команд нет</div>'}`;
 },
 news(){return `<h2>Новости</h2><div class="grid g3">${sorted(D.news,'date',1).map(newsCard).join('')||'<div class="empty">Нет новостей</div>'}</div>`},
 players(){
  const p=[...D.players].map(x=>({...x,pts:(+x.g||0)+(+x.a||0)})).sort((a,b)=>b.pts-a.pts);
  return `<h2>Лучшие игроки</h2><div class="card tbl"><table><thead><tr><th>#</th><th class="l">Игрок</th><th class="l">Клуб</th><th>Поз</th><th>И</th><th>Г</th><th>П</th><th>О</th></tr></thead><tbody>${p.map((x,i)=>`<tr><td>${i+1}</td><td class="l"><b>${esc(x.name)}</b> <span class="date">№${esc(x.num)}</span></td><td class="l">${mark(T(x.team))} ${esc(T(x.team).name)}</td><td>${esc(x.pos)}</td><td>${esc(x.gp)}</td><td>${esc(x.g)}</td><td>${esc(x.a)}</td><td class="pts">${x.pts}</td></tr>`).join('')}</tbody></table></div>`;
 }
};

/* ============ АДМИН-ПАНЕЛЬ ============ */
const teamOpts=()=>D.teams.map(t=>[t.id,t.name]);
const SCHEMA={
 teams:{title:'Команды',fields:[['name','Название','text'],['city','Город','text'],['short','Сокращение (3 буквы)','text'],['color','Цвет','color'],['division','Дивизион','div'],['logo','Логотип','logo']],row:t=>`${mark(t,26)} <b>${esc(t.name)}</b> <span class="date">${esc(t.city)}${DV(t.division)?' · '+esc(CONF[DV(t.division).conf])+' · '+esc(DV(t.division).name):''}</span>`,def:()=>({color:'#e63946',division:'',logo:''})},
 divisions:{title:'Дивизионы',fields:[['name','Название дивизиона','text'],['conf','Конференция','sel',[['west','Запад'],['east','Восток']]]],row:d=>`<b>${esc(d.name)}</b> <span class="badge">${CONF[d.conf]||''}</span> <span class="date">команд: ${D.teams.filter(t=>t.division===d.id).length}</span>`,def:()=>({conf:'west'})},
 matches:{title:'Матчи',fields:[['date','Дата','date'],['time','Время','time'],['home','Хозяева','team'],['away','Гости','team'],['status','Статус','sel',[['scheduled','Анонс'],['final','Завершён']]],['hs','Голы хозяев','number'],['as','Голы гостей','number'],['res','Как закончился','sel',[['reg','Основное время'],['ot','Овертайм'],['so','Буллиты']]]],row:m=>`<span class="date">${fdate(m.date)}</span> ${esc(T(m.home).short)} ${m.status==='final'?esc(m.hs)+':'+esc(m.as):'vs'} ${esc(T(m.away).short)}`,def:()=>({time:'18:00',status:'scheduled',res:'reg',date:new Date().toISOString().slice(0,10)})},
 news:{title:'Новости',fields:[['date','Дата','date'],['title','Заголовок','text'],['text','Текст','area']],row:n=>`<span class="date">${fdate(n.date)}</span> <b>${esc(n.title)}</b>`,def:()=>({date:new Date().toISOString().slice(0,10)})},
 players:{title:'Игроки',fields:[['name','Имя','text'],['team','Клуб','team'],['pos','Позиция','sel',[['Нап','Нападающий'],['Защ','Защитник'],['Врт','Вратарь']]],['num','Номер','number'],['gp','Игры','number'],['g','Голы','number'],['a','Передачи','number']],row:p=>`<b>${esc(p.name)}</b> <span class="date">${esc(T(p.team).name)} · №${esc(p.num)}</span>`,def:()=>({pos:'Нап',gp:0,g:0,a:0})}
};
let adminTab='teams';

function fillFromMatches(){D.table.rows=autoStandings().map(({id,gp,w,ow,sw,l,ol,sl,gd,pts})=>({id,gp,w,ow,sw,l,ol,sl,gd,pts}))}
function moveRow(i,d){const r=D.table.rows,j=i+d;if(j<0||j>=r.length)return;[r[i],r[j]]=[r[j],r[i]];save();render()}
function tableAdmin(){
 const man=D.table.mode==='manual';
 const head=`<div class="card" style="margin-bottom:12px"><div class="row"><button class="${man?'':'on'}" data-mode="auto">Автоматически по матчам</button><button class="${man?'on':''}" data-mode="manual">Вручную</button></div><p class="date" style="margin-bottom:0">${man?'Значения и порядок команд задаёте вы, изменения сохраняются сразу. Порядок общий: в таблицах конференций и дивизионов команды идут в том же порядке.':'Таблица считается по завершённым матчам (3 / 2 / 1 / 0 очков). Чтобы править значения и порядок команд, перейдите в ручной режим.'}</p></div>`;
 if(!man)return head+`<div class="card"><button class="pri" data-fill>Перейти в ручной режим с текущими значениями</button></div>`;
 syncTable();
 const F=['gp','w','ow','sw','l','ol','sl','gd','pts'],L=['И','В','ВО','ВБ','П','ПО','ПБ','Ш','О'];
 const n=D.table.rows.length;
 const rows=D.table.rows.map((r,i)=>`<tr><td>${i+1}</td><td class="l"><span class="team" style="gap:8px">${mark(T(r.id))}<b>${esc(T(r.id).name)}</b></span></td>${F.map(f=>`<td><input class="num" type="number" data-ri="${i}" data-f="${f}" value="${esc(r[f])}"></td>`).join('')}<td class="nowrap"><button class="sm" data-up="${i}" ${i?'':'disabled'}>▲</button> <button class="sm" data-down="${i}" ${i<n-1?'':'disabled'}>▼</button></td></tr>`).join('');
 return head+`<div class="card"><div class="tbl"><table><thead><tr><th>#</th><th class="l">Команда</th>${L.map(x=>`<th>${x}</th>`).join('')}<th>Порядок</th></tr></thead><tbody>${rows}</tbody></table></div><div class="row" style="margin-top:14px"><button data-recalc>Пересчитать И и О по В/ВО/ВБ/П/ПО/ПБ</button><button data-sortpts>Отсортировать по очкам</button><button data-fill>Заполнить из матчей</button></div></div>`;
}
function guessRepo(){const h=location.hostname,p=location.pathname.split('/').filter(Boolean);if(!h.endsWith('.github.io'))return'';return h.split('.')[0]+'/'+((p[0]&&!/\.html?$/.test(p[0]))?p[0]:h)}
function adminView(){
 if(!cfg)return `<h2>Вход в админ-панель</h2><div class="card login">
  <p class="date" style="margin-top:0">Правки будут сохраняться прямо в ваш репозиторий на GitHub, а сайт обновится сам через 1–2 минуты. Для этого нужен токен доступа (создаётся один раз):</p>
  <ol class="steps"><li>На GitHub откройте <b>Settings → Developer settings → Personal access tokens → Fine-grained tokens → Generate new token</b>.</li>
  <li>В «Repository access» выберите <b>Only select repositories</b> и отметьте только репозиторий этого сайта.</li>
  <li>В «Permissions → Repository permissions → Contents» поставьте <b>Read and write</b>.</li>
  <li>Скопируйте токен (начинается с <code>github_pat_</code>) и вставьте ниже. Он хранится только в этом браузере.</li></ol>
  <label>Репозиторий <span class="date">(владелец/название, например ivan/kvhl)</span></label><input id="repo" placeholder="владелец/репозиторий" value="${esc(guessRepo())}">
  <label>Токен</label><input type="password" id="pw" autocomplete="off">
  <p class="err" id="lerr"></p><div class="row"><button class="pri" id="login">Войти</button></div></div>`;
 if(adminErr)return `<h2>Админ-панель</h2><div class="card"><p class="err">${esc(adminErr)}</p><div class="row"><button class="pri" id="retry">Повторить</button><button data-logout>Выйти</button></div><p class="date">Пока данные не загружены с GitHub, редактирование отключено, чтобы случайно не затереть данные на сайте.</p></div>`;
 const tabs=Object.keys(SCHEMA).map(k=>`<button class="${adminTab===k?'on':''}" data-tab="${k}">${SCHEMA[k].title}</button>`).join('')+`<button class="${adminTab==='table'?'on':''}" data-tab="table">Таблица</button><button class="${adminTab==='settings'?'on':''}" data-tab="settings">Настройки</button><button data-logout style="margin-left:auto">Выйти</button>`;
 let body='';
 if(adminTab==='table')body=tableAdmin();
 else if(adminTab==='settings'){
  const s=D.settings;
  body=`<div class="card"><div class="grid g3" style="gap:0 16px">${[['name','Короткое название'],['full','Полное название'],['tagline','Слоган'],['season','Сезон']].map(([k,l])=>`<div><label>${l}</label><input data-set="${k}" value="${esc(s[k])}"></div>`).join('')}</div>
  <div class="row" style="margin-top:16px"><button class="pri" id="saveset">Применить</button><button id="exp">⬇ Резервная копия (JSON)</button><label class="btn" style="margin:0;color:var(--text)">⬆ Импорт<input type="file" id="imp" accept=".json" hidden></label><button class="del" id="reset">Сбросить к демо-данным</button></div>
  <p class="date">Изменения видны посетителям только после нажатия «Опубликовать на сайт» (кнопка внизу экрана). Данные лежат в файле <b>data/data.json</b> вашего репозитория: ${esc(cfg.repo)}.</p></div>`;
 }else{
  const sc=SCHEMA[adminTab],items=D[adminTab];
  body=`<div class="row" style="margin-bottom:10px"><button class="pri" data-add>+ Добавить</button></div><div class="card" style="padding:4px">${items.map(it=>`<div class="match" style="grid-template-columns:1fr auto"><div>${sc.row(it)}</div><div class="row"><button class="sm" data-edit="${it.id}">Изменить</button><button class="sm del" data-del="${it.id}">Удалить</button></div></div>`).join('')||'<div class="empty">Пусто</div>'}</div>`;
 }
 return `<h2>Админ-панель</h2><div class="tabs">${tabs}</div>${body}`;
}
function openForm(kind,item){
 const sc=SCHEMA[kind],isNew=!item,v=item||{...sc.def(),id:uid()};
 const f=sc.fields.map(([k,l,t,o])=>{
  let inp;const val=v[k]??'';
  if(t==='area')inp=`<textarea name="${k}" rows="4">${esc(val)}</textarea>`;
  else if(t==='div')inp=`<select name="${k}"><option value="">— без дивизиона —</option>${['west','east'].flatMap(c=>D.divisions.filter(d=>d.conf===c).map(d=>`<option value="${esc(d.id)}" ${val===d.id?'selected':''}>${CONF[c]} · ${esc(d.name)}</option>`)).join('')}</select>`;
  else if(t==='logo')inp=`<input type="hidden" name="${k}" id="logoval" value="${esc(safeImg(val))}"><div class="row"><div class="logoprev" id="logoprev">${safeImg(val)?`<img src="${esc(logoSrc(val))}" alt="">`:'нет'}</div><label class="btn">Загрузить<input type="file" id="logofile" accept="image/*" hidden></label><button type="button" class="sm del" id="logoclear">Убрать</button></div><div class="date">PNG, JPG или SVG — будет уменьшен до 160 px и сохранён в папку logos/ репозитория при публикации</div>`;
  else if(t==='team'||t==='sel'){const opts=t==='team'?teamOpts():o;inp=`<select name="${k}">${opts.map(([a,b])=>`<option value="${esc(a)}" ${String(val)===String(a)?'selected':''}>${esc(b)}</option>`).join('')}</select>`}
  else inp=`<input name="${k}" type="${t}" value="${esc(val)}">`;
  return `<label>${l}</label>${inp}`}).join('');
 const d=document.getElementById('dform');
 d.innerHTML=`<h3 style="margin-top:0">${isNew?'Добавить':'Изменить'}: ${sc.title.toLowerCase()}</h3>${f}<div class="row" style="margin-top:16px"><button class="pri" value="ok">Сохранить</button><button value="cancel" formnovalidate>Отмена</button></div>`;
 const dlg=document.getElementById('dlg');dlg.showModal();
 const lf=document.getElementById('logofile');
 if(lf){
  const setLogo=u=>{document.getElementById('logoval').value=u;document.getElementById('logoprev').innerHTML=u?`<img src="${u}" alt="">`:'нет'};
  lf.onchange=()=>{const f=lf.files[0];if(!f)return;const fr=new FileReader();fr.onload=()=>{const im=new Image();im.onload=()=>{const w0=im.naturalWidth||160,h0=im.naturalHeight||160,k=Math.min(1,160/Math.max(w0,h0)),w=Math.max(1,Math.round(w0*k)),h=Math.max(1,Math.round(h0*k));const c=document.createElement('canvas');c.width=w;c.height=h;c.getContext('2d').drawImage(im,0,0,w,h);setLogo(c.toDataURL('image/png'))};im.onerror=()=>toast('Не удалось прочитать изображение');im.src=fr.result};fr.readAsDataURL(f)};
  document.getElementById('logoclear').onclick=()=>setLogo('');
 }
 d.onsubmit=e=>{
  if(e.submitter?.value!=='ok')return;
  const fd=new FormData(d);sc.fields.forEach(([k,,t])=>{let x=fd.get(k);if(k==='ot')x=x==='true';else if(t==='number'&&x!=='')x=+x;v[k]=x});
  if(isNew)D[kind].push(v);else Object.assign(D[kind].find(i=>i.id===v.id),v);
  save();render();
 };
}
function bindAdmin(){
 const $=s=>document.querySelector(s);
 $('#login')?.addEventListener('click',async()=>{
  const btn=$('#login'),err=$('#lerr');err.textContent='';
  const repo=$('#repo').value.trim().replace(/^https?:\/\/github\.com\//,'').replace(/\.git$/,'').replace(/\/$/,''),token=$('#pw').value.trim();
  if(!/^[\w.-]+\/[\w.-]+$/.test(repo)||!token){err.textContent='Укажите репозиторий (владелец/название) и токен';return}
  btn.disabled=true;btn.textContent='Проверяю…';cfg={repo,token,branch:'main'};
  try{
   const r=await gh('');if(!r.permissions||!r.permissions.push)throw new Error('У токена нет права записи: в Permissions → Contents выберите Read and write');
   cfg.branch=r.default_branch;localStorage.setItem(CFG_KEY,JSON.stringify(cfg));adminErr='';await pull(true);render();bar();
  }catch(x){err.textContent=x.status===404?'Репозиторий не найден или токен не имеет к нему доступа':x.message;cfg=null;try{localStorage.removeItem(CFG_KEY)}catch(e){}btn.disabled=false;btn.textContent='Войти'}
 });
 $('#pw')?.addEventListener('keydown',e=>{if(e.key==='Enter')$('#login').click()});
 $('#retry')?.addEventListener('click',async()=>{try{adminErr='';await pull(true)}catch(e){adminErr=e.message}render();bar()});
 $('#pw')?.addEventListener('keydown',e=>{if(e.key==='Enter')$('#login').click()});
 document.querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>{adminTab=b.dataset.tab;render()});
 document.querySelectorAll('[data-logout]').forEach(b=>b.onclick=()=>logout());
 $('[data-add]')?.addEventListener('click',()=>openForm(adminTab));
 document.querySelectorAll('[data-edit]').forEach(b=>b.onclick=()=>openForm(adminTab,D[adminTab].find(i=>i.id===b.dataset.edit)));
 document.querySelectorAll('[data-del]').forEach(b=>b.onclick=()=>{if(confirm('Удалить запись?')){D[adminTab]=D[adminTab].filter(i=>i.id!==b.dataset.del);if(adminTab==='divisions')D.teams.forEach(t=>{if(t.division===b.dataset.del)t.division=''});if(adminTab==='teams'){D.matches=D.matches.filter(m=>m.home!==b.dataset.del&&m.away!==b.dataset.del);D.players=D.players.filter(p=>p.team!==b.dataset.del)}save();render()}});
 document.querySelectorAll('[data-mode]').forEach(b=>b.onclick=()=>{D.table.mode=b.dataset.mode;if(D.table.mode==='manual'&&!D.table.rows.length)fillFromMatches();save();render()});
 document.querySelectorAll('[data-fill]').forEach(b=>b.onclick=()=>{if(D.table.mode==='manual'&&!confirm('Заменить значения в таблице расчётом по матчам?'))return;fillFromMatches();D.table.mode='manual';save();render()});
 document.querySelectorAll('[data-ri]').forEach(i=>i.onchange=()=>{D.table.rows[+i.dataset.ri][i.dataset.f]=+i.value||0;save()});
 document.querySelectorAll('[data-up]').forEach(b=>b.onclick=()=>moveRow(+b.dataset.up,-1));
 document.querySelectorAll('[data-down]').forEach(b=>b.onclick=()=>moveRow(+b.dataset.down,1));
 $('[data-recalc]')?.addEventListener('click',()=>{D.table.rows.forEach(r=>{r.gp=r.w+r.ow+r.sw+r.l+r.ol+r.sl;r.pts=3*r.w+2*(r.ow+r.sw)+r.ol+r.sl});save();render()});
 $('[data-sortpts]')?.addEventListener('click',()=>{D.table.rows.sort((a,b)=>b.pts-a.pts||b.gd-a.gd);save();render()});
 $('#saveset')?.addEventListener('click',()=>{document.querySelectorAll('[data-set]').forEach(i=>D.settings[i.dataset.set]=i.value);save();render()});
 $('#exp')?.addEventListener('click',()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(D,null,2)],{type:'application/json'}));a.download='data.json';a.click()});
 $('#imp')?.addEventListener('change',e=>{const r=new FileReader();r.onload=()=>{try{const j=JSON.parse(r.result);if(!j.teams)throw 0;D=norm(j);save();render()}catch{toast('Неверный файл')}};r.readAsText(e.target.files[0])});
 $('#reset')?.addEventListener('click',()=>{if(confirm('Все данные будут заменены демо-данными. Продолжить?')){D=norm(JSON.parse(JSON.stringify(DEFAULT)));save();render()}});
}

/* ============ РОУТЕР ============ */
const NAV=[['','Главная'],['matches','Матчи'],['standings','Таблица'],['teams','Клубы'],['players','Игроки'],['news','Новости']];
function render(){
 const r=ADMIN?'admin':(location.hash.replace(/^#\/?/,'')||'');
 document.getElementById('lname').textContent=D.settings.name;
 document.getElementById('ltag').textContent=D.settings.full;
 document.title=D.settings.name+' — официальный сайт лиги';
 document.getElementById('nav').innerHTML=NAV.map(([h,l])=>`<a href="${ADMIN?'index.html':''}#/${h}" class="${r===h?'on':''}">${l}</a>`).join('')+`<a href="admin.html" class="adm ${ADMIN?'on':''}">Админка</a>`;
 document.getElementById('foot').textContent=`© ${new Date().getFullYear()} ${D.settings.full} «${D.settings.name}» · ${D.settings.season}`;
 document.getElementById('app').innerHTML=r==='admin'?adminView():(views[r||'home']||views.home)();
 if(r==='admin')bindAdmin();
 if(r==='standings')document.querySelectorAll('[data-st]').forEach(b=>b.onclick=()=>{stTab=b.dataset.st;render()});
 document.getElementById('dlg').close?.();
}
window.addEventListener('hashchange',render);
/* первичная загрузка */
(async()=>{
 if(ADMIN){
  if(cfg){try{await pull(true)}catch(e){adminErr=e.message||'Не удалось загрузить данные с GitHub'}}
  render();bar();return;
 }
 try{const r=await fetch(FILE+'?t='+Date.now(),{cache:'no-store'});if(r.ok){const j=await r.json();if(j&&j.teams)D=norm(j)}}catch(e){}
 render();
})();
