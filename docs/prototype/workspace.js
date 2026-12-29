
const baseNames=names.slice(),key='aven.hifi.11',today='2026-12-28',zones=['Africa/Luanda','Europe/Lisbon','Africa/Maputo','America/Sao_Paulo'],dateAt=n=>new Date(Date.parse(today)+n*86400000).toISOString().slice(0,10),offset=d=>Math.round((Date.parse(d)-Date.parse(today))/86400000),shortDate=d=>d?d.split('-').reverse().join('/'):'Sem prazo',weekday=['Seg','Ter','Qua','Qui','Sex','Sáb','Dom']
const startProject=(first=false)=>({...structuredClone(seed),project:first?'Aven':'',goal:first?'Simplificar o acesso e a gestão de tarefas da equipa.':'',objective:first?'Reduzir o trabalho manual de acompanhamento dos projectos.':'',active:first,closed:!first,sprint:first?3:0,zone:0,roles:first?[0,1]:[0,0],names:first?[...baseNames]:[baseNames[0]],availability:'Dias úteis',weeks:2,invites:[],summary:[],history:[],adaptations:[],links:[first,first,first],repo:'aven/web',calendar:'Agenda da equipa',tasks:first?seed.tasks.map(x=>({...x,due:x.d==='Hoje'?today:x.d==='Amanhã'?dateAt(1):x.d==='Sem prazo'?'':'2026-12-'+x.d.slice(0,2),issues:x.id===24?[31]:[],proposal:x.id===24?'pending':'',proof:x.s===3?'Revisão da equipa · testes aprovados':''})):[],issues:first?{31:{title:'Envio do e-mail de recuperação',body:'Confirmar recepção da ligação.',state:0}}:{},events:first?seed.events.map(([d,time,t,m,w],i)=>({d,time,t,m,w,id:i+1,att:[0,1,2],synced:true,status:0})):[],period:first?'21 – 31 de Dezembro':'',start:'2026-12-21',end:'2026-12-31',plan:'Implementar, rever em pares e validar o fluxo de acesso.',conflict:first,calendarChange:first?2:0,synced:first?'28 Dez · 08:52':'',size:3})
function fresh(){
 const a=startProject(true),b=sampleProjects(a)
 a.history=[{t:'PR #42 integrado · Recuperar acesso',actor:'Carlos',origin:'GitHub',result:'Por decidir',time:'08:52',id:24},{t:'Issue #31 associada a Recuperar acesso',actor:'José',origin:'GitHub',result:'Registado',time:'08:40',id:24}]
 return {projects:[a,b],index:0,settings:{mail:true,focus:false,start:'09:30',end:'11:30',ahead:15,summary:1,ai:true},user:baseNames[0],email:'emanuel@example.test',signed:true,providers:[false,false]}
}
const plural=(n,one,many=one+'s')=>n+' '+(n===1?one:many)
const shortName=n=>[n.split(' ')[0],...n.split(' ').slice(1).slice(-1)].join(' ')
let db=fresh(),scope=-1,tabKey=0,historyFilters={},onlyBlocks=false
try{db=JSON.parse(localStorage.getItem(key))||db}catch{}
const task=id=>data.tasks.find(x=>x.id===id),sprint=()=>data.tasks.filter(x=>x.inSprint),members=()=>data.names.map((x,i)=>x?i:-1).filter(i=>i>=0),pending=(x=task(24))=>!!x&&x.proposal==='pending'&&x.s===1&&!x.block&&x.inSprint&&x.a===0,code=(id,p=data)=>`${p.key||'P'+(db.projects.indexOf(p)+1)}-${id}`,mine=(p=data)=>p.tasks.filter(x=>x.a===0&&x.s!==3&&x.inSprint),activeProjects=()=>db.projects.filter(p=>p.active),projectName=()=>esc(data.project)
const log=(t,origin='Aven',result='Registado',id=null,actor=people[0])=>data.history.unshift({t,actor,origin,result,time:clock(),id,read:actor===people[0]&&origin==='Aven'&&result!=='Bloqueada'}),clock=()=>new Date().toLocaleTimeString('pt-PT',{hour:'2-digit',minute:'2-digit',timeZone:'Africa/Luanda'})
function save(){try{localStorage.setItem(key,JSON.stringify(db));return true}catch{toast('Sem espaço para guardar neste navegador.');return false}}
function bind(){
 db.projects.forEach((p,i)=>{if(!p.key)p.key=i===0&&!db.nextProjectNumber?'AV':'P'+(i+1)})
 db.nextProjectNumber=Math.max(db.nextProjectNumber||0,db.projects.length+1)
 if(!db.projects[db.index]?.active)db.index=db.projects.findIndex(p=>p.active)
 data=db.projects[db.index]||startProject();data.names[0]=db.user
 names=data.names.map(n=>n||'Membro removido');names.push('Sem responsável')
 people=names.map(n=>n==='Sem responsável'?n:n.split(' ')[0])
 initials=names.map(n=>n==='Sem responsável'?'–':n.split(' ').map(s=>s[0]).filter(Boolean).filter((_,i,a)=>!i||i===a.length-1).join('').toUpperCase())
}
function alertError(s){const target=dlg.open?$('modalError'):$('error');target.textContent=s;target.scrollIntoView({block:'nearest'})}
const check=(k,t,b=false)=>`<label class="row"><input type="checkbox" name="${k}" ${b?'checked':''}>${esc(t)}</label>`,area=(k,t,v='',req=false)=>`<label>${t}<textarea name="${k}" rows="3" ${req?'required':''}>${esc(v)}</textarea></label>`,primary=(t,a,i='')=>btn(t,a,i,'btn primary'),link=(t,a,i='')=>btn(t,a,i,'purple'),line=(t,a,i='')=>btn(t,a,i,'linkrow'),note=t=>`<div class="note">${t}</div>`,tabs=(arr,k,fn)=>`<div class="wrap tabs">${arr.map((t,i)=>btn(t,fn(i),'','tab '+(k===i?'on':''))).join('')}</div>`,panel=(h,b)=>`<section class="panel"><h2>${h}</h2>${gap}${b}</section>`
function menu(v){if(!v&&!document.body.classList.contains('open'))return;document.body.classList.toggle('open',v);document.querySelector('.app').inert=v;if(v)$('side').querySelector('button')?.focus();else if(matchMedia('(max-width:970px)').matches)$('top').querySelector('.mobile')?.focus()}
function go(k){menu(false);dlg.close();if(location.hash!=='#'+k)history.pushState(null,'','#'+k);route()}
function route(){if(location.hash==='#dia')day=0;dlg.close();menu(false);filter=who=-1;tabKey=location.hash==='#assistente'?1:0;historyFilters={};onlyBlocks=false;scope=filters[location.hash.slice(1)]??-1;render();scrollTo(0,0);$('main').focus({preventScroll:true});scrollSettings()}
function switchTo(i,k='geral'){if(!db.projects[i].active)return resume(i);db.index=i;bind();save();go(k)}
function openIn(i,call){db.index=i;bind();save();render();call()}
function projects(){
 modal('Os meus projectos',`<input id="switchSearch" autofocus aria-label="Pesquisar projectos" placeholder="Pesquisar projectos" oninput="matchProjects(this.value)"><div id="switchResults"></div>`+div+primary('Criar projecto','newProject()','Plus'));matchProjects('')
}
function resetDemo(){modal('Repor demonstração?',`<p>As alterações feitas neste protótipo serão apagadas apenas neste navegador.</p>${gap}`+btn('Cancelar','dlg.close()')+' '+primary('Repor demonstração',"clearChatUI();db=fresh();filters={};day=0;save();syncTheme();go('dia')",'RotateCcw'))}
function search(){modal('Pesquisar',`<input autofocus id="q" placeholder="Tarefas, eventos, pessoas ou páginas" aria-label="Pesquisar" oninput="results()"><div id="results"></div>`);results()}
const norm=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'')
function results(){
 let q=norm($('q').value),out=Object.entries(pages).filter(([k,[t]])=>(k!=='incremento'||!isFlow())&&norm(t+(k==='quadro'?' Trabalho':'')).includes(q)).map(([k,[t,i]])=>line(t,`go('${k}')`,i)).join('')

 out+=helpResults(q)
 db.projects.forEach((p,i)=>{
  if(!p.active||projectKeys.includes(page)&&p!==data||scope>=0&&i!==scope)return
  const result=(t,act,ico)=>norm(t+' '+p.project).includes(q)?line(esc(t)+`<small class="right">${esc(p.project)}</small>`,`openIn(${i},()=>${act})`,ico):''
  out+=result(p.project,"go('geral')",'FolderKanban')+p.tasks.map(x=>result(code(x.id,p)+' · '+x.t,`detail(${x.id})`,'SquareCheckBig')).join('')+p.events.filter(e=>!e.hidden).map(e=>result(e.t+' · '+shortDate(dateAt(e.d)),`editEvent(${e.id})`,'CalendarDays')).join('')+p.names.filter(Boolean).map(n=>result(n,"go('equipa')",'Users')).join('')
 })
 $('results').innerHTML=out||empty('Sem resultados.')
}

function sampleProjects(a){
 a.goal="Simplificar a recuperação de acesso e sincronizar a agenda."
 a.tasks=a.tasks.filter(x=>[24,28,32,35,21,33,15,16,38,39].includes(x.id))
 a.tasks.forEach((x,i)=>{x.points=[5,5,3,3,8,7,3,3,5,2][i];x.ready=i<8})
 a.tasks[2].a=1;a.tasks[1].due=dateAt(1);a.tasks[1].d='Amanhã';a.tasks[3].t='Preparar a retrospectiva do Sprint'
 a.tasks[5].block='Falta confirmar os canais de envio.'
 a.events[0].time='10:00';a.events[1].time='14:00';a.events[1].m=30
 a.events.forEach(e=>{e.cycle=3;if(e.w==='Google Meet')e.meet=true})
 a.baseline=[7,32];a.series=[[7,32],[5,26],[6,31],null,[6,31],[6,31]]
 a.changes=['Dia 2 · Adicionada uma tarefa de 5 pontos.']
 const b=startProject()
 Object.assign(b,{project:'Biblioteca',key:'BIB',goal:'Agilizar a consulta de livros.',objective:'Simplificar os empréstimos na biblioteca do instituto.',active:true,closed:false,configured:true,roles:[1,2],sprint:2,period:'21 Dez – 1 Jan',names:[...a.names],links:[false,true,true],plan:'Testar a pesquisa com utilizadores.',end:'2027-01-01',baseline:[3,10],series:[[3,10],[3,10],[3,10],[3,10],[2,7],[2,7]],events:[{...a.events[1],id:1,cycle:2,t:'Refinar o backlog',time:'16:30',m:45,w:'Sala 3',meet:false,att:[0,1]},{...a.events[2],id:2,cycle:2,time:'09:00'}],tasks:['Validar a pesquisa de livros','Ligar o catálogo à API','Organizar as categorias'].map((t,i)=>({...structuredClone(a.tasks[[3,1,6][i]]),id:12+i,a:i,t,points:[2,5,3][i],due:dateAt(i?2:0),d:i?'30 Dez':'Hoje',desc:'Confirmar os resultados no catálogo de teste.'}))})
 return b
}
