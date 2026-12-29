let filters={}
pages={perfil:['Perfil e segurança','ShieldCheck'],dia:['O meu dia','Sun'],tarefas:['As minhas tarefas','SquareCheckBig'],assistente:['Assistente','Sparkles'],agenda:['Calendário','CalendarDays'],projectos:['Projectos','FolderKanban'],geral:['Visão geral','LayoutDashboard'],incremento:['Incremento','CircleCheck'],backlog:['Backlogs','Layers'],quadro:['Quadro do Sprint','Columns3'],resumo:['Sprints','ChartLine'],eventos:['Eventos','CalendarCheck'],equipa:['Equipa','Users'],projecto:['Definições','Settings2'],metodo:['Metodologia','Waypoints'],integracoes:['Integrações','Blocks'],config:['Preferências','Settings2'],caixa:['Notificações','Bell']}
const personal=['dia','tarefas','assistente','agenda'],admin=['projecto','metodo','integracoes'],projectKeys=['geral','incremento','backlog','quadro','resumo','eventos','equipa',...admin]
const allChoices=(ps=activeProjects())=>ps.flatMap(p=>p.tasks.filter(x=>pending(x)&&!p.closed).map(x=>({p,x})))
const pi=p=>db.projects.indexOf(p),openFor=(p,fn)=>`openIn(${pi(p)},()=>${fn})`
function nav(ids){
 return ids.map(k=>{
 const label=k==='quadro'?'Trabalho':k==='resumo'&&!isFlow()?'Sprint':pages[k][0]
 let active=k===page||k==='projecto'&&admin.includes(page)||k==='quadro'&&['backlog','incremento'].includes(page)||k==='resumo'&&!isFlow()&&page==='eventos'
 return `<a aria-label="${label}" href="#${k}" onclick="event.preventDefault();go('${k}')" class="nav ${active?'active':''}" ${active?'aria-current="page"':''}>${ic(pages[k][1],19)}<span class="railText">${label}</span></a>`
 }).join('')
}
function render(previewPage){
 closeAccount(); hideTip(); closePick(); bind();updateNavNames();let k=typeof previewPage==='string'?previewPage:location.hash.slice(1)
 page=Object.hasOwn(pages,k)?k:'dia'
 if(isFlow()&&page==='incremento')page='quadro'
 if(!data.active&&projectKeys.includes(page))page='projectos'
 if(!db.projects[scope]?.active)scope=-1
 document.title=pages[page][0]+' · Aven'
 if(!db.signed||location.hash==='#login'){clearChatUI();document.title='Iniciar sessão · Aven';return authView()}
 document.body.classList.remove('signedOut')
 const f=focused(),unread=activeProjects().some(p=>p.history.some(h=>!h.read))
 $('side').innerHTML=`<div class="sidebrand">
 <a href="#dia" aria-label="Aven · Início" class="homeLogo">${brand}</a>
 <button class="railToggle" type="button" onclick="toggleSide()" aria-controls="side"><img alt="" width="33" src="aven.svg">${ic('PanelLeft',20)}</button>
 ${icon('X','menu(false)','Fechar menu','mobile')}</div>
 <div class="railScroll">
 <div class="navGroup first"><span class="railText">Pessoal</span></div><nav aria-label="Pessoal">${nav(personal.filter(k=>k!=='assistente'))}</nav>
 <div class="navGroup"><span class="railText">Projectos</span>${icon('Plus','newProject()','Novo projecto','railText')}</div>
 <nav aria-label="Projectos">${nav(['projectos'])}</nav>
 ${data.active?`<div class="projectPair ${page==='geral'?'active':''}">
 <a class="activeProject" href="#geral" onclick="event.preventDefault();go('geral')" aria-label="${projectName()} · Visão geral" ${page==='geral'?'aria-current="page"':''}>${logoFor(data)}<span class="railText cut">${projectName()}</span></a>
 <button class="switchProject" type="button" data-tip="Mudar de projecto" aria-label="Mudar de projecto" onclick="projects()">${ic('ChevronDown',17)}</button>
 </div>
 <div class="navGroup"><span class="railText">${methodName()}</span></div>
 <nav aria-label="${methodName()}">${nav(isFlow()?['quadro','resumo','eventos','equipa']:['quadro','resumo','equipa'])}</nav>
 <nav class="navSettings" aria-label="Definições do projecto">${nav(['projecto'])}</nav>`:''}</div>
 <div class="bottom"><button class="person" aria-label="Conta de ${esc(db.user)}" aria-haspopup="menu" aria-expanded="false" onclick="account()">${av(0)}<span class="grow cut">${esc(shortName(db.user))}<small>Conta e preferências</small></span>${ic('ChevronsUpDown',16)}</button></div>`
 $('top').innerHTML=icon('Menu','menu(true)','Abrir menu','mobile')+`<div class="crumb cut"><span class="noMobile">${projectKeys.includes(page)?projectName():page==='projectos'?'Espaço de trabalho':'Pessoal'} ${ic('ChevronRight',15)}</span> ${pages[page][0]}</div><div class="grow"></div>`+btn('<span>Pesquisar</span><kbd>'+commandKey+' K</kbd>','search()','Search','search')+btn('<span>'+(f?'Em foco · '+focusLabel():'Modo foco')+'</span>','focusDialog()','Moon','mode '+(f?'selected':''))+icon('Bell',"go('caixa')","Notificações","bell "+(unread&&!f?'has':''))+primary('<span>Criar</span>','quickCreate()','Plus')
 for(let [s,t] of [['search','Pesquisar'],['mode',f?'Gerir foco':'Modo foco'],['primary','Criar']])$('top').querySelector('.'+s).setAttribute('aria-label',t)
 syncSidebar();
 mountChat()
 if(!data.active&&personal.includes(page)){
   $('main').innerHTML=title(pages[page][0],'Ainda não tens projectos activos.')+panel('Começar um projecto',`<div class="wrap">${primary('Novo projecto','newProject()','Plus')}${btn('Todos os projectos',"go('projectos')")}</div>`)
   return
 }
 $('main').innerHTML=({dia:home,tarefas:myTasks,assistente:assistantPage,caixa:inbox,agenda:personalCalendar,projectos:directory,geral:overview,quadro:board,incremento:incrementPage,backlog:backlog,equipa:team,projecto:projectSettings,metodo:projectSettings,integracoes:projectSettings,resumo:summary,eventos:calendar,config:settings,perfil:profilePage})[page]()
 if(page==='assistente')scrollConversation()
}
function quickCreate(){
 if(!data.active)return newProject()
 modal('Criar',`<label>Projecto<select onchange="db.index=+this.value;bind();save();render()">${db.projects.map((p,i)=>p.active?`<option value="${i}" ${p===data?'selected':''}>${esc(p.project)}</option>`:'').join('')}</select></label>`+gap+line('Tarefa','create()','SquareCheckBig')+line('Evento','editEvent()','CalendarCheck')+line('Convite','invite()','Users')+div+line('Novo projecto','newProject()','FolderKanban'))
}
function directory(){
 return title('Todos os projectos','Consulta o teu trabalho em cada equipa.',primary('Novo projecto','newProject()','Plus'))+`<div class="directory">${db.projects.map((p,i)=>{
 let total=p.tasks.filter(x=>x.inSprint),done=total.filter(x=>x.s===3).length,pc=Math.round(100*done/(total.length||1))
 return `<section class="panel stack projectCard"><div class="between"><h2 class="row">${logoButton(p)}<span>${esc(p.project)}</span></h2><div class="row">${githubBadge(p)}<small>${p.active?methodName(p):'Rascunho'}</small></div></div><p>${esc(p.objective)}</p><span class="small">${myRoles(p)}</span>${p.active?(p.closed?'<b>Sem Sprint activo</b>':`<div><div class="between"><b>${isFlow(p)?'Quadro':'Sprint '+p.sprint}</b><span>${done} de ${total.length} · ${pc}%</span></div><div class="progress"><div style="width:${pc}%"></div></div><p>${mine(p).length} em aberto contigo · ${plural(total.filter(x=>x.block).length,'bloqueio')}</p></div>`):note('Configuração por concluir.')}<div class="wrap" style="margin-top:auto">${btn(p.active?'Abrir projecto':'Retomar configuração',p.active?`switchTo(${i})`:`resume(${i})`,p.active?'LayoutDashboard':'Pencil')}${!p.closed?link('Ver quadro',`switchTo(${i},'quadro')`,'Columns3'):''}</div></section>`
 }).join('')||empty('Não há projectos activos. Cria um projecto ou recupera um dos guardados.')}</div>${storedProjects()}`
}
function myList(all=false){
 let items=selectedProjects().flatMap(p=>p.tasks.filter(x=>x.a===0&&(all||x.inSprint&&x.s!==3)).map(x=>({p,x}))).sort((a,b)=>(a.x.due||'z').localeCompare(b.x.due||'z'))
 let visible=items.filter(({x})=>filter<0||x.s===filter)
 return `<section class="panel tasks"><div class="between pad"><h2 class="row">${all?'Tarefas':'As minhas tarefas'} ${count(visible.length)}</h2>${btn(filter<0?'Filtrar':states[filter],'filterDialog()','ListFilter','muted')}</div>${visible.slice(0,all?Infinity:5).map(({x,p})=>`<button class="listrow" onclick="${openFor(p,`detail(${x.id})`)}"><span class="state${x.s}">${ic(symbols[x.s],20)}</span><span class="grow"><strong>${esc(x.t)}</strong><small>${esc(p.project)} · ${code(x.id,p)} ${x.pr?ic('GitPullRequest',14):''} ${x.block?' · Bloqueada':''}</small></span><span class="due">${ic('CalendarDays',15)} ${esc(x.d)}</span>${tag(x.s)}</button>`).join('')||empty('Sem tarefas nesta vista.')}${all?'':btn('Ver todas as tarefas',"go('tarefas')",'','viewlink')}</section>`
}
function myTasks(){return title('As minhas tarefas','O trabalho que está contigo em cada projecto.',primary('Nova tarefa','quickTask()','Plus'))+projectFilter()+(scope>=0?btn('Abrir quadro',`switchTo(${scope},'quadro')`,'Columns3')+gap:'')+myList(true)}
function home(){
 let selection=selectedProjects(),dec=allChoices(selection),n=selection.flatMap(p=>mine(p)).length,m=personalEvents().filter(e=>!timeAt(e).d&&selection.some(p=>p.events.includes(e))&&!e.status).length
 let p=selection.includes(data)?data:selection[0]
 let info=focused()?panel('Em foco até às '+focusLabel(),'<p>As sugestões ficam guardadas no assistente.</p>'+urgentList()+gap+btn('Gerir foco','focusDialog()','Moon')):dec.length?suggestion(dec[0].x,dec[0].p):panel('Tudo em dia',`<p>Não há sugestões por decidir.</p>${gap}${link('Ver decisões',"go('assistente');tabKey=2;render()",'History')}`)
 return `<section class="welcome"><div class="row">${ic('CalendarDays',17)} Segunda-feira, 28 de Dezembro</div><h1>Bom dia, ${esc(people[0])}!</h1><p>Tens <b>${plural(n,'tarefa')}</b> em aberto e <b>${plural(m,'compromisso')}</b> hoje.</p></section>
 <div class="cols home"><div class="stack">${info}${myList()}${responsibilities(selection)}</div><div class="stack"><section class="panel agenda"><div class="between"><h2>Agenda de ${day?shortDate(dateAt(day)).slice(0,5):'hoje'}</h2>${icon('Plus','quickEvent()','Novo evento')}</div>${week()}${eventList()}${btn('Ver calendário',"go('agenda')",'','viewlink')}</section>${sprintBox(p)}</div></div>`
}
function sprintBox(p){
 if(isFlow(p))return flowWidget(p)
 const a=p.tasks.filter(x=>x.inSprint),n=a.filter(x=>x.s===3).length,pc=Math.round(n*100/(a.length||1))
 return `<section class="panel"><div class="between"><h2>${p.closed?'Próximo Sprint':'Sprint '+p.sprint}</h2>${btn(esc(p.project),'projects()','ChevronsUpDown','muted')}</div>${gap}${p.closed?btn('Planear Sprint',openFor(p,'planSprint()')):`<p>${esc(p.goal)}</p>${gap}<div class="between"><small>${n} de ${a.length} concluídas</small><b class="purple">${pc}%</b></div><div class="progress"><div style="width:${pc}%"></div></div><div class="between">${p===data?pile():''}${link('Ver quadro',`switchTo(${pi(p)},'quadro')`,'Columns3')}</div>`}</section>`
}
function suggestion(x,p=data,inside=false){
 let act=fn=>openFor(p,fn),no=x.issues.find(i=>!p.issues[i].state)
 return `<section class="panel signal"><div class="between"><h2 class="row">${ic('Sparkles',21)}Precisa de ti</h2><small class="row"><img width="16" alt="GitHub" src="github.svg">${esc(p.project)} · ${code(x.id,p)}</small></div>
 <h3>Mover a tarefa ${inside?esc(x.t):`<button type="button" class="taskRef" data-tip="${esc(code(x.id,p))} · ${states[x.s]} · ${esc(p.names[x.a])}" aria-description="Abrir detalhes da tarefa ${esc(code(x.id,p))}" onclick="${act(`detail(${x.id})`)}">${esc(x.t)}</button>`} para validação?</h3>
 <p>O ${link('PR #'+x.pr,act(`evidence(${x.id})`))} foi integrado.${no?' A Issue #'+no+' continua aberta.':''} ${no===31?'Falta testar o envio.':'A equipa ainda precisa de rever os critérios.'}</p>
 <details><summary>Ver evidências</summary><p><b>Facto</b> · ${esc(p.repo)} · PR #${x.pr} integrado em main.</p><p><b>Inferência</b> · A implementação parece pronta para revisão.</p><p><b>Decisão</b> · Como responsável, podes confirmar a passagem para «Em validação».</p>${gap}${link('Encaminhar',act(`forward(${x.id})`),'Users')}</details>
 <div class="wrap">${primary('Passar para validação',act(`decide(${x.id},true)`),'Check')}${btn('Manter em progresso',act(`decide(${x.id},false)`))}${inside?'':icon('Ellipsis',act(`detail(${x.id})`),'Ver tarefa','right')}</div></section>`
}
function forward(id){
 let x=task(id),others=members().filter(i=>i)
 if(!others.length)return modal('Encaminhar',note('Não há outros membros.'))
 form('Encaminhar sugestão',select('a','Pedir parecer a',others.map(i=>names[i]),0)+note('A tarefa mantém o estado actual. A decisão continua contigo.'),'Encaminhar',o=>{log('Parecer pedido a '+names[others[o.a]]+' · '+x.t,'Aven','Encaminhada',id);finish('Pedido registado. A decisão fica pendente.')})
}
function decisions(){return allChoices(selectedProjects()).map(({x,p})=>suggestion(x,p)).join('')||empty('Não há decisões pendentes.')}
const focused=()=>db.until>Date.now(),localTime=ms=>new Date(ms).toLocaleTimeString('pt-PT',{timeZone:zones[db.zone||0],hour:'2-digit',minute:'2-digit'}),focusLabel=()=>localTime(db.until)
function focusDialog(){
 if(focused())return modal('Em foco até às '+focusLabel(),note('Os avisos ficam guardados. Ainda podes abrir o assistente.')+gap+btn('Prolongar 25 min','db.until+=1500000;finish()','Plus')+' '+primary('Terminar foco','endFocus()'))
 const now=minutes(localTime(Date.now())),next=personalEvents().filter(e=>!e.status).map(e=>1440*timeAt(e).d+minutes(timeAt(e).time)-now).filter(m=>m>0).sort((a,b)=>a-b)[0]
 modal('Modo foco','<p>Adia os avisos em todos os projectos. No fim, recebes um resumo das decisões pendentes.</p>'+gap+[25,50,120].map(n=>line(n+' minutos',`startFocus(${n})`,'Timer')).join('')+(next?line('Até ao próximo compromisso · '+(now+next>=1440?shortDate(dateAt(Math.floor((now+next)/1440))).slice(0,5)+' · ':'')+localTime(Date.now()+next*60000),`startFocus(${next})`,'CalendarDays'):'<small>Sem próximo compromisso.</small>')+div+`<form onsubmit="event.preventDefault();startFocus((minutes(this.elements.stop.value)-${now}+1440)%1440||1440)">${field('stop','Terminar às',localTime(Date.now()+3600000),'time')}<button class="btn primary">Activar foco</button></form>`)
}
function startFocus(n){db.until=Date.now()+n*60000;finish('Em foco até às '+focusLabel())}
function endFocus(auto=false){
 if(!db.until)return
 db.until=0;let n=allChoices().length
 if(n)log('Fim do foco · '+plural(n,'decisão pendente','decisões pendentes'),'Assistente','Resumo',null,'Aven')
 if(!auto)dlg.close();save();render();toast(n?plural(n,'decisão pendente','decisões pendentes'):'Foco terminado.')
}
function tick(){
 if(walk)return
 if(!db.signed||location.hash==='#login')return
 if(db.until&&db.until<=Date.now())endFocus(true)
 let s=db.settings,t=localTime(Date.now()),slot=new Date().toLocaleDateString('pt-PT',{timeZone:zones[db.zone||0]})
 if(!dlg.open&&s.focus&&s.start<=t&&t<s.end&&db.schedule!==slot){db.schedule=slot;if(!focused())startFocus(minutes(s.end)-minutes(t));else save()}
}
setInterval(tick,2000)
function urgentList(){
 if(!db.settings.urgent)return ''
 return activeProjects().flatMap(p=>mine(p).filter(x=>x.due===today).map(x=>line('Prazo de hoje · '+esc(x.t),openFor(p,`detail(${x.id})`),'Clock'))).join('')
}
function responsibilities(list){
 return panel('Responsabilidades',list.map(p=>isFlow(p)?flowDuties(p):`<div><b>${esc(p.project)}</b>${p.roles[0]===0?line('Product Owner · Ordenar e refinar o backlog',`switchTo(${pi(p)},'backlog')`,'Layers'):''}${p.roles[1]===0?line('Scrum Master · Acompanhar os impedimentos',`switchTo(${pi(p)})`,'Flag'):''}${line('Developer · '+(p.closed?'Planear o Sprint':'Rever entregas e actualizar o plano'),`switchTo(${pi(p)},'resumo')`,'ListChecks')}</div>`).join(div))
}
function quickTask(){
 if(scope>=0)return openIn(scope,()=>create())
 modal('Escolher projecto',activeProjects().map(p=>line(esc(p.project),openFor(p,'create()'),'Layers')).join(''))
}
