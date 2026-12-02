/* ============ ДАННЫЕ ============ */
const KEY='kvhl_data_v1';
const uid=()=>Math.random().toString(36).slice(2,9);
const DEFAULT={
 settings:{name:'КВХЛ',full:'Хоккейная лига',tagline:'Хоккей — это наша страсть',season:'Сезон 2026/27',password:'admin'},
 teams:[
  {id:'t1',name:'Барс',city:'Бишкек',short:'БАР',color:'#e63946'},
  {id:'t2',name:'Снежные барсы',city:'Каракол',short:'СНБ',color:'#4cc9f0'},
  {id:'t3',name:'Тулпар',city:'Ош',short:'ТУЛ',color:'#2ecc71'},
  {id:'t4',name:'Алатау',city:'Токмок',short:'АЛА',color:'#f4a261'},
  {id:'t5',name:'Иссык-Куль',city:'Чолпон-Ата',short:'ИКУ',color:'#4361ee'},
  {id:'t6',name:'Ала-Тоо',city:'Нарын',short:'АЛТ',color:'#9b5de5'}],
 matches:[
  {id:'m1',date:'2026-11-20',time:'18:00',home:'t1',away:'t2',hs:4,as:2,ot:false,status:'final'},
  {id:'m2',date:'2026-11-22',time:'17:00',home:'t3',away:'t4',hs:3,as:2,ot:true,status:'final'},
  {id:'m3',date:'2026-11-25',time:'19:00',home:'t5',away:'t6',hs:1,as:5,ot:false,status:'final'},
  {id:'m4',date:'2026-11-28',time:'18:30',home:'t2',away:'t3',hs:2,as:3,ot:false,status:'final'},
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
function load(){try{const s=JSON.parse(localStorage.getItem(KEY));if(s&&s.teams)return s}catch(e){}return JSON.parse(JSON.stringify(DEFAULT))}
function save(){localStorage.setItem(KEY,JSON.stringify(D));toast()}
function toast(t='Сохранено'){const e=document.getElementById('toast');e.textContent=t;e.classList.add('show');setTimeout(()=>e.classList.remove('show'),1400)}
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const T=id=>D.teams.find(t=>t.id===id)||{name:'—',short:'—',color:'#555',city:''};
const fdate=d=>{if(!d)return'';const x=new Date(d+'T00:00');return isNaN(x)?d:x.toLocaleDateString('ru-RU',{day:'numeric',month:'long'})};

/* ============ ТУРНИРНАЯ ТАБЛИЦА ============ */
function standings(){
 const r={};D.teams.forEach(t=>r[t.id]={id:t.id,gp:0,w:0,ow:0,ol:0,l:0,gf:0,ga:0,pts:0});
 D.matches.filter(m=>m.status==='final'&&r[m.home]&&r[m.away]).forEach(m=>{
  const h=+m.hs||0,a=+m.as||0,H=r[m.home],A=r[m.away];
  H.gp++;A.gp++;H.gf+=h;H.ga+=a;A.gf+=a;A.ga+=h;
  if(h===a)return;
  const [W,L]=h>a?[H,A]:[A,H];
  if(m.ot){W.ow++;W.pts+=2;L.ol++;L.pts+=1}else{W.w++;W.pts+=3;L.l++}
 });
 return Object.values(r).sort((a,b)=>b.pts-a.pts||(b.gf-b.ga)-(a.gf-a.ga)||b.gf-a.gf);
}

/* ============ ВИДЫ ============ */
const dot=c=>`<span class="dot" style="background:${esc(c)}"></span>`;
function matchRow(m){
 const h=T(m.home),a=T(m.away),fin=m.status==='final';
 return `<div class="match"><div class="date">${fdate(m.date)}<br>${esc(m.time)}</div>
 <div class="t">${dot(h.color)}${esc(h.name)}</div>
 <div class="score">${fin?`${esc(m.hs)} : ${esc(m.as)}`:'— : —'}</div>
 <div class="t r">${esc(a.name)}${dot(a.color)}</div>
 <div class="st"><span class="badge ${fin?'fin':''}">${fin?(m.ot?'Финал, ОТ/Б':'Завершён'):'Анонс'}</span></div></div>`;
}
function table(full){
 const rows=standings().map((r,i)=>{const t=T(r.id);
  return `<tr><td>${i+1}</td><td class="l"><span class="team" style="gap:8px">${dot(t.color)}<b>${esc(t.name)}</b></span></td><td>${r.gp}</td>${full?`<td>${r.w}</td><td>${r.ow}</td><td>${r.ol}</td><td>${r.l}</td>`:''}<td>${r.gf}–${r.ga}</td><td class="pts">${r.pts}</td></tr>`}).join('');
 return `<div class="tbl"><table><thead><tr><th>#</th><th class="l">Команда</th><th>И</th>${full?'<th>В</th><th>ВО</th><th>ПО</th><th>П</th>':''}<th>Ш</th><th>О</th></tr></thead><tbody>${rows}</tbody></table></div>`;
}
function newsCard(n){return `<div class="card news"><span class="date">${fdate(n.date)}</span><h3>${esc(n.title)}</h3><p>${esc(n.text)}</p></div>`}
const sorted=(arr,k,desc)=>[...arr].sort((a,b)=>desc?String(b[k]).localeCompare(String(a[k])):String(a[k]).localeCompare(String(b[k])));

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
 standings(){return `<h2>Турнирная таблица</h2><div class="card">${table(true)}<p class="date">И — игры, В — победы, ВО — победы в ОТ, ПО — поражения в ОТ, П — поражения, Ш — шайбы, О — очки (3/2/1/0)</p></div>`},
 teams(){return `<h2>Клубы</h2><div class="grid g3">${D.teams.map(t=>`<div class="card team"><div class="emb" style="background:${esc(t.color)}">${esc(t.short)}</div><div><b style="font-size:18px">${esc(t.name)}</b><div class="date">${esc(t.city)}</div></div></div>`).join('')}</div>`},
 news(){return `<h2>Новости</h2><div class="grid g3">${sorted(D.news,'date',1).map(newsCard).join('')||'<div class="empty">Нет новостей</div>'}</div>`},
 players(){
  const p=[...D.players].map(x=>({...x,pts:(+x.g||0)+(+x.a||0)})).sort((a,b)=>b.pts-a.pts);
  return `<h2>Лучшие игроки</h2><div class="card tbl"><table><thead><tr><th>#</th><th class="l">Игрок</th><th class="l">Клуб</th><th>Поз</th><th>И</th><th>Г</th><th>П</th><th>О</th></tr></thead><tbody>${p.map((x,i)=>`<tr><td>${i+1}</td><td class="l"><b>${esc(x.name)}</b> <span class="date">№${esc(x.num)}</span></td><td class="l">${dot(T(x.team).color)} ${esc(T(x.team).name)}</td><td>${esc(x.pos)}</td><td>${esc(x.gp)}</td><td>${esc(x.g)}</td><td>${esc(x.a)}</td><td class="pts">${x.pts}</td></tr>`).join('')}</tbody></table></div>`;
 }
};

/* ============ АДМИН-ПАНЕЛЬ ============ */
const teamOpts=()=>D.teams.map(t=>[t.id,t.name]);
const SCHEMA={
 teams:{title:'Команды',fields:[['name','Название','text'],['city','Город','text'],['short','Сокращение (3 буквы)','text'],['color','Цвет','color']],row:t=>`${dot(t.color)} <b>${esc(t.name)}</b> <span class="date">${esc(t.city)}</span>`,def:()=>({color:'#e63946'})},
 matches:{title:'Матчи',fields:[['date','Дата','date'],['time','Время','time'],['home','Хозяева','team'],['away','Гости','team'],['status','Статус','sel',[['scheduled','Анонс'],['final','Завершён']]],['hs','Голы хозяев','number'],['as','Голы гостей','number'],['ot','Овертайм / буллиты','sel',[[false,'Нет'],[true,'Да']]]],row:m=>`<span class="date">${fdate(m.date)}</span> ${esc(T(m.home).short)} ${m.status==='final'?esc(m.hs)+':'+esc(m.as):'vs'} ${esc(T(m.away).short)}`,def:()=>({time:'18:00',status:'scheduled',ot:false,date:new Date().toISOString().slice(0,10)})},
 news:{title:'Новости',fields:[['date','Дата','date'],['title','Заголовок','text'],['text','Текст','area']],row:n=>`<span class="date">${fdate(n.date)}</span> <b>${esc(n.title)}</b>`,def:()=>({date:new Date().toISOString().slice(0,10)})},
 players:{title:'Игроки',fields:[['name','Имя','text'],['team','Клуб','team'],['pos','Позиция','sel',[['Нап','Нападающий'],['Защ','Защитник'],['Врт','Вратарь']]],['num','Номер','number'],['gp','Игры','number'],['g','Голы','number'],['a','Передачи','number']],row:p=>`<b>${esc(p.name)}</b> <span class="date">${esc(T(p.team).name)} · №${esc(p.num)}</span>`,def:()=>({pos:'Нап',gp:0,g:0,a:0})}
};
let adminTab='teams',authed=sessionStorage.getItem('kvhl_auth')==='1';

function adminView(){
 if(!authed)return `<h2>Вход в админ-панель</h2><div class="card" style="max-width:360px"><label>Пароль</label><input type="password" id="pw" autofocus><div class="row" style="margin-top:12px"><button class="pri" id="login">Войти</button></div><p class="date">Пароль по умолчанию: admin (смените в «Настройках»)</p></div>`;
 const tabs=Object.keys(SCHEMA).map(k=>`<button class="${adminTab===k?'on':''}" data-tab="${k}">${SCHEMA[k].title}</button>`).join('')+`<button class="${adminTab==='settings'?'on':''}" data-tab="settings">Настройки</button><button data-logout style="margin-left:auto">Выйти</button>`;
 let body='';
 if(adminTab==='settings'){
  const s=D.settings;
  body=`<div class="card"><div class="grid g3" style="gap:0 16px">${[['name','Короткое название'],['full','Полное название'],['tagline','Слоган'],['season','Сезон'],['password','Пароль админки']].map(([k,l])=>`<div><label>${l}</label><input data-set="${k}" value="${esc(s[k])}"></div>`).join('')}</div>
  <div class="row" style="margin-top:16px"><button class="pri" id="saveset">Сохранить</button><button id="exp">⬇ Экспорт данных (JSON)</button><label class="btn" style="margin:0;color:var(--text)">⬆ Импорт<input type="file" id="imp" accept=".json" hidden></label><button class="del" id="reset">Сбросить к демо-данным</button></div>
  <p class="date">Данные хранятся в браузере. Чтобы увидели все посетители, нажмите «Экспорт», положите файл <b>data.json</b> в репозиторий — сайт загрузит его при первом открытии.</p></div>`;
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
  else if(t==='team'||t==='sel'){const opts=t==='team'?teamOpts():o;inp=`<select name="${k}">${opts.map(([a,b])=>`<option value="${esc(a)}" ${String(val)===String(a)?'selected':''}>${esc(b)}</option>`).join('')}</select>`}
  else inp=`<input name="${k}" type="${t}" value="${esc(val)}">`;
  return `<label>${l}</label>${inp}`}).join('');
 const d=document.getElementById('dform');
 d.innerHTML=`<h3 style="margin-top:0">${isNew?'Добавить':'Изменить'}: ${sc.title.toLowerCase()}</h3>${f}<div class="row" style="margin-top:16px"><button class="pri" value="ok">Сохранить</button><button value="cancel" formnovalidate>Отмена</button></div>`;
 const dlg=document.getElementById('dlg');dlg.showModal();
 d.onsubmit=e=>{
  if(e.submitter?.value!=='ok')return;
  const fd=new FormData(d);sc.fields.forEach(([k,,t])=>{let x=fd.get(k);if(k==='ot')x=x==='true';else if(t==='number'&&x!=='')x=+x;v[k]=x});
  if(isNew)D[kind].push(v);else Object.assign(D[kind].find(i=>i.id===v.id),v);
  save();render();
 };
}
function bindAdmin(){
 const $=s=>document.querySelector(s);
 $('#login')?.addEventListener('click',()=>{if($('#pw').value===D.settings.password){authed=true;sessionStorage.setItem('kvhl_auth','1');render()}else toast('Неверный пароль')});
 $('#pw')?.addEventListener('keydown',e=>{if(e.key==='Enter')$('#login').click()});
 document.querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>{adminTab=b.dataset.tab;render()});
 $('[data-logout]')?.addEventListener('click',()=>{authed=false;sessionStorage.removeItem('kvhl_auth');render()});
 $('[data-add]')?.addEventListener('click',()=>openForm(adminTab));
 document.querySelectorAll('[data-edit]').forEach(b=>b.onclick=()=>openForm(adminTab,D[adminTab].find(i=>i.id===b.dataset.edit)));
 document.querySelectorAll('[data-del]').forEach(b=>b.onclick=()=>{if(confirm('Удалить запись?')){D[adminTab]=D[adminTab].filter(i=>i.id!==b.dataset.del);if(adminTab==='teams'){D.matches=D.matches.filter(m=>m.home!==b.dataset.del&&m.away!==b.dataset.del);D.players=D.players.filter(p=>p.team!==b.dataset.del)}save();render()}});
 $('#saveset')?.addEventListener('click',()=>{document.querySelectorAll('[data-set]').forEach(i=>D.settings[i.dataset.set]=i.value);save();render()});
 $('#exp')?.addEventListener('click',()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(D,null,2)],{type:'application/json'}));a.download='data.json';a.click()});
 $('#imp')?.addEventListener('change',e=>{const r=new FileReader();r.onload=()=>{try{const j=JSON.parse(r.result);if(!j.teams)throw 0;D=j;save();render()}catch{toast('Неверный файл')}};r.readAsText(e.target.files[0])});
 $('#reset')?.addEventListener('click',()=>{if(confirm('Все данные будут заменены демо-данными. Продолжить?')){D=JSON.parse(JSON.stringify(DEFAULT));save();render()}});
}

/* ============ РОУТЕР ============ */
const ADMIN=document.body.dataset.page==='admin';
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
 document.getElementById('dlg').close?.();
}
window.addEventListener('hashchange',render);
/* первичная загрузка data.json из репозитория (если в браузере ещё нет своих данных) */
(async()=>{
 if(!localStorage.getItem(KEY)){try{const r=await fetch('data.json',{cache:'no-store'});if(r.ok){const j=await r.json();if(j.teams)D=j}}catch(e){}}
 render();
})();
