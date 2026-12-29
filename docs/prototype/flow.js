// Each project has its own profile. Existing saved projects start with Scrum.
const methods=['Scrum','Kanban','Scrumban']
const methodName=(p=data)=>methods.includes(p.method)?p.method:'Scrum'
const isFlow=(p=data)=>methodName(p)==='Kanban'
const hasLimit=(p=data)=>methodName(p)!=='Scrum'
const workInProgress=p=>p.tasks.filter(x=>x.inSprint&&(x.s===1||x.s===2)).length
const wipMax=(p=data)=>p.wip||3
const atLimit=(p=data)=>hasLimit(p)&&workInProgress(p)>=wipMax(p)
const limitWarning=()=>`Limite de trabalho em curso atingido (${workInProgress(data)}/${wipMax()}). Conclui uma tarefa antes de iniciar outra.`
const myRoles=p=>[p.roles[0]===0?(isFlow(p)?'Prioridades':'Product Owner'):'',p.roles[1]===0?(isFlow(p)?'Facilitação':'Scrum Master'):'',isFlow(p)?'Membro':'Developer'].filter(Boolean).join(' · ')
const cadenceNames=['Semanal','Quinzenal','Quando necessário']
function updateNavNames(){
 pages.projectos[0]='Todos os projectos'
 pages.quadro[0]='Quadro'
 pages.backlog[0]=isFlow()?'Fila de trabalho':'Product Backlog'
 pages.resumo[0]=isFlow()?'Fluxo':'Sprint'
}
function matchProjects(value){
 const q=norm(value)
 $('switchResults').innerHTML=db.projects.map((p,i)=>norm(p.project+' '+methodName(p)).includes(q)?btn(`${logoFor(p)}<span class="cut">${esc(p.project)}</span><span class="right chip">${p.active?methodName(p):'Rascunho'}</span>${i===db.index?ic('Check',17):''}`,`switchTo(${i})`,'','linkrow '+(i===db.index?'current':'')):'').join('')||empty('Nenhum projecto encontrado.')
}
function scrollSettings(){
 if(page==='metodo'||page==='integracoes')$(page+'Area')?.scrollIntoView({block:'start'})
}
const descriptions=[
 'Sprints com objectivo, papéis definidos e revisão do Incremento.',
 'Fluxo contínuo, com uma fila ordenada e limite de trabalho em curso.',
 'Planeamento por Sprints com controlo do trabalho em curso.'
]
const methodIcons=['RotateCcw','Columns3','Waypoints']
const weeksOptions=['1 semana','2 semanas','3 semanas','4 semanas']
const activeProfile=(p=data)=>({method:methodName(p),weeks:p.weeks||2,days:p.reason?1:0,wip:wipMax(p),cadence:p.cadence??0})
function profileText(c){
 const parts=[]
 if(c.method!=='Kanban')parts.push('Sprints de '+plural(c.weeks,'semana'),'Daily Scrum · '+frequencies[c.days])
 if(c.method!=='Scrum')parts.push('Limite de '+plural(c.wip,'tarefa')+' em curso')
 if(c.method==='Kanban')parts.push('Revisão do fluxo · '+cadenceNames[c.cadence])
 return parts.join(' · ')
}
function settingRow(title,copy,actions='',lead=''){
 return `<div class="settingRow">${lead}<div class="settingText"><h3>${title}</h3>${copy?'<p>'+copy+'</p>':''}</div>${actions?'<div class="settingActions">'+actions+'</div>':''}</div>`
}
function projectSettings(){
 const p=data,m=methodName(),last=p.methodLog?.[0],c=activeProfile()
 const timeline=(p.methodLog||[]).map(h=>`<article><b>${h.before.method===h.after.method?h.after.method+' · Adaptação':h.before.method+' · Mudança para '+h.after.method}</b><p>${esc(h.reason)}</p><small>${esc(profileText(h.after))}</small><small>${esc(h.author)} · ${shortDate(h.date)} · Revisão em ${shortDate(h.review)}</small><small>${esc(h.impact)}</small>${h.before.method!==m?link('Rever regresso a '+h.before.method,`methodDialog('${h.before.method}')`,'RotateCcw'):''}</article>`).join('')
 const dailyHistory=p.adaptations.map(a=>`<article><b>Daily Scrum · ${esc(a.value)}</b><p>${esc(a.reason)} · ${esc(a.impact)}</p><small>${esc(a.by)} · ${esc(a.date)} · Revisão em ${shortDate(a.review)}</small></article>`).join('')
 const peopleInfo=`${isFlow()?'Prioridades':'Product Owner'} · ${esc(p.names[p.roles[0]])}<br>${isFlow()?'Facilitação':'Scrum Master'} · ${esc(p.names[p.roles[1]])}`
 return title('Definições do projecto',projectName()+' · '+m)+`<div class="settingsStream">
 <section><h2>Geral</h2>
 ${settingRow(projectName(),esc(p.objective),btn('Editar projecto','newProject(true)','Pencil'),logoButton(p))}
 ${settingRow('Equipa e disponibilidade',plural(members().length,'membro')+' · '+'Previsão de '+plural(Math.max(members().length,p.size||0),'pessoa')+' · '+esc(p.availability)+' · '+esc(zones[p.zone]),btn('Editar contexto','openProjectContext()'))}
 </section>
 <section id="metodoArea"><h2>Metodologia</h2>
 ${settingRow(m,descriptions[methods.indexOf(m)],primary('Mudar metodologia','methodDialog()','ArrowLeftRight'),`<span class="methodSymbol">${ic(methodIcons[methods.indexOf(m)],22)}</span>`)}
 ${settingRow('Práticas da equipa',esc(profileText(c)),btn('Adaptar práticas','methodDialog(methodName(),true)','Settings2'))}
 ${settingRow('Responsabilidades',peopleInfo,btn('Gerir papéis','roles()'))}
 ${last?`<p class="revisionLine">${ic('CalendarCheck',16)} Rever em ${shortDate(last.review)} · ${esc(last.reason)}</p>`:''}
 <details class="audit"><summary>Histórico de alterações (${(p.methodLog||[]).length+p.adaptations.length})</summary>${timeline+dailyHistory||'<p>Esta equipa ainda não adaptou a metodologia.</p>'}</details>
 <details class="audit"><summary>Acompanhamento das práticas</summary><div class="practiceList">${compliance()}</div><div class="wrap">${link('Ver eventos',"go('eventos')",'CalendarDays')}${link('Ver equipa',"go('equipa')",'Users')}</div></details>
 </section>
 <section id="integracoesArea"><h2>Integrações</h2>${integrationRows()}<p class="settingsHint">As ligações e as publicações são simuladas neste navegador.</p></section>${dangerSection()}</div>`
}
function openProjectContext(){
 form('Contexto do projecto',field('size','Dimensão prevista da equipa',Math.max(members().length,data.size||0),'number',`min="${members().length}" max="99"`)+field('availability','Disponibilidade da equipa',data.availability,'text','maxlength="100"')+select('zone','Fuso horário',zones,data.zone)+note('O fuso define a hora dos eventos do projecto. A disponibilidade serve de referência para o planeamento.'),'Guardar contexto',o=>{
  if(!Number.isInteger(+o.size)||+o.size<members().length||+o.size>99||!o.availability.trim()||!zones[+o.zone])return alertError('Confirma a dimensão da equipa, a disponibilidade e o fuso horário.')
  const previous=structuredClone(data)
  data.size=+o.size;data.availability=o.availability.trim();data.zone=+o.zone;log('Contexto actualizado')
  if(!save()){db.projects[db.index]=previous;bind();return alertError('Não foi possível guardar o contexto neste navegador.')}
  dlg.close();render();toast('Contexto actualizado.')
 })
}
function methodOptions(selected,only=false){
 return `<fieldset class="methodChoices"><legend>${only?'Metodologia actual':'Metodologia do projecto'}</legend>${methods.map((m,i)=>only&&selected!==m?'':`<label><input type="radio" name="method" value="${m}" ${selected===m?'checked':''} onchange="chooseProfile(this.value)">${ic(methodIcons[i],21)}<span><b>${m}</b>${m===methodName()?'<small>Actual</small>':''}<span>${descriptions[i]}</span></span></label>`).join('')}</fieldset>`
}
function wipFields(c){
 return field('wip','Limite de trabalho em curso (WIP)',c.wip,'number','min="1" max="99" step="1"')+`<small class="fieldHelp">Total de tarefas em progresso e em validação, incluindo as bloqueadas.</small>`
}
function practices(c){
 const isKanban=c.method==='Kanban'
 let html=isKanban?'':`<div class="two">${select('weeks','Próximos Sprints',weeksOptions,c.weeks-1)}${select('days','Daily Scrum',frequencies,c.days)}</div>`
 if(c.method!=='Scrum')html+=wipFields(c)
 if(isKanban)html+=select('cadence','Revisão do fluxo',cadenceNames,c.cadence)
 if(isFlow()&&!isKanban&&!data.pausedCycle&&sprint().length){
   html+=field('goal','Objectivo do novo Sprint',c.goal||data.objective,'text','maxlength="180"')+note('O Sprint começa a 28/12/2026, data da demonstração, com as tarefas actuais do quadro.')
 }
 return html
}
let methodEdit
function previousProfile(name){
 const last=(data.methodLog||[]).find(h=>h.before.method===name)
 return {...activeProfile(),...last?.before,method:name}
}
function chooseProfile(name){
 if(!methodEdit)return
 const {current,values}=methodEdit
 if(current)values[current]=readProfile(current)
 const next=values[name]||(methodName()===name?activeProfile():previousProfile(name))
 methodEdit.current=name
 $('profileFields').innerHTML=practices(next)
 $('modalError').textContent=''
}
function readProfile(name){
 let f=$('entry').elements
 return {...activeProfile(),method:name,...(f.weeks?{weeks:+f.weeks.value+1,days:+f.days.value}:{}),...(f.wip?{wip:+f.wip.value}:{}),...(f.cadence?{cadence:+f.cadence.value}:{}),...(f.goal?{goal:f.goal.value.trim()}:{})}
}
function methodDialog(name=methodName(),only=false,back=false){
 if(!back)methodEdit={p:data,current:name,values:{},only,signature:JSON.stringify(data)}
 const c=methodEdit.values[name]||(methodName()===name?activeProfile():previousProfile(name))
 const helper=only?'Ajusta a forma de trabalhar da equipa.':'Escolhe uma abordagem para este projecto. Podes rever o impacto antes de confirmar.'
 form(only?'Adaptar práticas':'Mudar metodologia',`<p>${projectName()} · ${helper}</p>${methodOptions(name,only)}<div class="fields" id="profileFields">${practices(c)}</div>`,'Rever impacto',()=>{
  const next=readProfile(methodEdit.current)
  if(next.method===methodName()&&profileText(next)===profileText(activeProfile()))return alertError('Escolhe outra metodologia ou ajusta uma prática para continuar.')
  methodEdit.values[next.method]=next
  reviewMethod(next)
 })
 dlg.classList.add('methodDialog')
}
const sprintEvent=e=>e.routine==='sprint'||e.routine==null&&e.cycle!=null&&/^(Daily Scrum|Sprint Review|Planeamento do Sprint|Sprint Planning|Retrospectiva|Sprint Retrospective)$/i.test(e.t)
const pendingMeeting=e=>!e.hidden&&e.status===0&&e.d>=0
function methodImpact(c){
 const now=activeProfile(),flow=c.method==='Kanban',w=workInProgress(data),impact=[]
 const onBoard=sprint().length,all=data.tasks.length
 impact.push(`Tarefas preservadas · ${all} no total, ${onBoard} no quadro. Mantêm-se estados, responsáveis, prazos e ligações ao GitHub.`)
 if(flow&&!isFlow()){
   let n=data.events.filter(e=>sprintEvent(e)&&pendingMeeting(e)).length
   impact.push(data.closed?'O quadro fica disponível sem planeamento de Sprint.':`O ${sprintName()} fica em pausa. O objectivo, as datas e o histórico ficam guardados para o regresso.`)
   impact.push(`Eventos de Sprint a suspender na agenda local · ${n}. Os restantes compromissos mantêm-se. As responsabilidades passam a prioridades e facilitação.`)
 }else if(!flow&&isFlow()){
   const n=data.events.filter(e=>e.pausedByFlow).length
   impact.push(data.pausedCycle?`Retoma do Sprint ${data.sprint} até ${shortDate(data.end)}. O quadro mantém o trabalho actual, incluindo alterações feitas em Kanban. Eventos a retomar · ${n}.`:onBoard?`Início de um Sprint de ${plural(c.weeks,'semana')} com as tarefas do quadro e os eventos do ciclo.`:'O trabalho aguarda planeamento no backlog.')
   impact.push(`Product Owner · ${data.names[data.roles[0]]}. Scrum Master · ${data.names[data.roles[1]]}.`)
 }else if(!flow&&!data.closed)impact.push(`O ${sprintName()} continua até ${shortDate(data.end)}. A duração escolhida aplica-se aos próximos Sprints.`)
 if(!flow&&now.days!==c.days)impact.push(c.days?'O Daily passa para segunda, quarta e sexta-feira. Os impedimentos podem demorar mais a ser detectados.':'O Daily volta a ocorrer em cada dia útil.')
 if(flow)impact.push(c.cadence===2?'A equipa agenda as revisões quando precisar.':'Revisão de fluxo '+cadenceNames[c.cadence].toLowerCase()+' às 10h00. A agenda local prevê as próximas quatro semanas.')
 if(c.method!=='Scrum')impact.push(`Trabalho em curso · ${w} de ${c.wip}. `+(w>=c.wip?'O trabalho actual pode avançar. Novos inícios ficam suspensos até haver capacidade.':'Novos inícios respeitam o limite da equipa.'))
 else if(hasLimit())impact.push('O limite de trabalho em curso deixa de restringir novos inícios.')
 return impact
}
function reviewMethod(next){
 const changing=next.method!==methodName(),impact=methodImpact(next)
 const preview=`<div class="migrationPreview"><div class="compare"><div><small>Agora</small><h3>${methodName()}</h3></div>${ic('ArrowLeftRight',20)}<div><small>Proposta</small><h3>${next.method}</h3></div></div><p>${esc(profileText(next))}</p></div><ul class="outcomes">${impact.map(t=>`<li>${esc(t)}</li>`).join('')}</ul><small>A alteração só afecta ${projectName()}. Os calendários externos permanecem intactos.</small>`
 form('Rever impacto',preview+field('why','Motivo da alteração',methodEdit.reason||'','text','placeholder="Ex. Ajustar o trabalho aos horários das aulas" maxlength="220"')+field('review','Data de revisão',methodEdit.review||dateAt(14),'date',`min="${dateAt(1)}"`)+link('Voltar à proposta','returnProposal()'),changing?'Confirmar mudança':'Guardar adaptação',o=>applyMethod(next,o,impact))
 dlg.classList.add('methodDialog')
}
function returnProposal(){
 methodEdit.reason=$('entry').elements.why.value;methodEdit.review=$('entry').elements.review.value
 methodDialog(methodEdit.current,methodEdit.only,true)
}
function scheduleFlow(p){
 const due=p.cadence===2?[]:p.cadence===1?[7,21]:[7,14,21,28]
 for(let e of p.events)if(e.routine==='flow'&&e.d>=0&&!e.status)e.hidden=!due.includes(e.d)
 for(let d of due){
  if(p.events.some(e=>e.d===d&&(e.routine==='flow'||!e.hidden&&e.t==='Revisão do fluxo')))continue
  p.events.push({id:nextId(p.events),t:'Revisão do fluxo',m:30,d,time:'10:00',w:'Google Meet',meet:true,att:members(),routine:'flow',synced:false,status:0})
 }
}
function applyMethod(c,o,impact){
 if(!methodEdit||data!==methodEdit.p||methodEdit.signature!==JSON.stringify(data))return alertError('Este projecto mudou. Cancela e revê novamente o impacto.')
 if(!data.active||!data.roles.every(i=>data.names[i]))return alertError('Confirma primeiro os responsáveis na equipa.')
 if(o.review<=today||!o.why.trim())return alertError('Indica o motivo e uma data de revisão posterior a hoje.')
 const idx=db.index,old=data,before=activeProfile(),fromFlow=isFlow(),intoFlow=c.method==='Kanban'
 if(c.method!=='Scrum'&&(!Number.isInteger(c.wip)||c.wip<1||c.wip>99))return alertError('Escolhe um limite entre 1 e 99 tarefas.')
 // Apply to a copy. If the browser cannot persist it, keep the entire project unchanged.
 db.projects[idx]=structuredClone(old);bind()
 try{
  data.method=c.method;data.weeks=c.weeks;data.wip=c.wip;data.cadence=c.cadence
  if(intoFlow){
   if(!fromFlow){
    data.pausedCycle=!data.closed
    data.closed=false
    for(const e of data.events)if(sprintEvent(e)&&pendingMeeting(e)){e.pausedByFlow=true;e.hidden=true}
   }
   scheduleFlow(data)
  }else{
   let freshCycle=false
   if(fromFlow){
    for(const e of data.events){
     if(e.pausedByFlow){delete e.pausedByFlow;e.hidden=false}
     if(e.routine==='flow'&&pendingMeeting(e))e.hidden=true
    }
    if(!data.pausedCycle){
     data.closed=!sprint().length
     if(!data.closed){
      freshCycle=true
      Object.assign(data,{sprint:data.sprint+1,goal:c.goal||data.objective,plan:'Dar continuidade ao trabalho do quadro.',start:today,end:dateAt(c.weeks*7-1),changes:[],useItems:false})
      data.period=shortDate(today)+' – '+shortDate(data.end)
      data.baseline=workload();data.series=[data.baseline];measure()
     }
    }
    data.pausedCycle=false
   }
   if(freshCycle){data.reason=c.days?o.why.trim():'';calendarForSprint()}
   else if(c.days!==before.days)applyDaily(c.days,o.why.trim(),o.review,true)
  }
  const after=activeProfile()
  ;(data.methodLog??=[]).unshift({before,after,impact:impact.slice(1).join(' '),reason:o.why.trim(),review:o.review,author:db.user,date:today})
  log((before.method!==after.method?before.method+' → '+after.method:'Práticas de '+after.method+' revistas')+' · '+o.why.trim(),'Aven','Aprovada')
  localStorage.setItem(key,JSON.stringify(db))
 }catch(error){
  db.projects[idx]=old;bind();return alertError('Não foi possível guardar. O projecto mantém a configuração anterior.')
 }
 methodEdit=null;dlg.close();go('metodo');toast('Configuração de '+c.method+' guardada.')
}
function flowCount(p){
 const list=p.tasks.filter(x=>x.inSprint)
 return `${plural(workInProgress(p),'tarefa')} em curso de um limite de ${wipMax(p)}. ${list.filter(x=>x.s===3).length} concluídas e ${list.filter(x=>x.block).length} bloqueadas.`
}
function flowDuties(p){
 return `<div><b>${esc(p.project)}</b>${p.roles[0]===0?line('Prioridades · Ordenar a fila',`switchTo(${pi(p)},'backlog')`,'Layers'):''}${p.roles[1]===0?line('Facilitação · Rever impedimentos',`switchTo(${pi(p)},'resumo')`,'Flag'):''}${line('Membro · Acompanhar o quadro',`switchTo(${pi(p)},'quadro')`,'Columns3')}</div>`
}
function flowWidget(p){
 return panel('Fluxo de trabalho',`<b>${esc(p.project)}</b><p>${flowCount(p)}</p>${gap}${link('Ver quadro',`switchTo(${pi(p)},'quadro')`,'Columns3')}`)
}
function kanbanCompliance(){
 return [['Prioridades e facilitação','Atribuídas'],['Revisão do fluxo',cadenceNames[data.cadence??0]],['Trabalho em curso',workInProgress(data)+' de '+wipMax()],['Capacidade',atLimit()?'Limite atingido':'Disponível']].map(([k,v])=>`<div class="between wrap"><span>${k}</span><small>${v}</small></div>`).join(gap)
}
function wipBar(){
 const n=workInProgress(data),max=wipMax(),full=n>=max
 return `<section class="wipStrip ${full?'full':''}"><div class="row">${ic(full?'CircleAlert':'Columns3',19)}<b>Trabalho em curso</b><span>${n} / ${max}</span></div><div class="wipScale"><i style="width:${Math.min(100,n/max*100)}%"></i></div><small>${full?'Conclui trabalho antes de iniciar outra tarefa.':'Em progresso e em validação'}</small>${link('Adaptar limite','methodDialog(methodName(),true)')}</section>`
}
function flowPage(overview=false){
 const visible=sprint(),blocked=visible.filter(x=>x.block),max=Math.max(1,...states.map((s,i)=>visible.filter(x=>x.s===i).length))
 const bars=states.map((s,i)=>{
 const n=visible.filter(x=>x.s===i).length
 return `<div class="flowBar">${tag(i)}<span><i style="width:${n/max*100}%;background:${['#9aa2b5','#d49432','#7968e6','#27886a'][i]}"></i></span><b>${n}</b></div>`
 }).join('')
 const paused=data.pausedCycle?panel('Sprint em pausa',`<b>Sprint ${data.sprint} · ${esc(data.period)}</b><p>${esc(data.goal)}</p>${gap}${link('Rever metodologia',"go('metodo')",'Settings2')}`):''
 const left=panel('Distribuição do trabalho',bars+div+link(`Fila de trabalho · ${openTasks().length}`,"go('backlog')",'Layers'))+panel('Impedimentos',blocked.map(x=>line(esc(x.t)+' · '+esc(x.block),`detail(${x.id})`,'Flag')).join('')||empty('Sem impedimentos no quadro.'))
 const practice=panel('Práticas de Kanban',kanbanCompliance()+div+link('Rever práticas',"go('metodo')",'Settings2'))
 const activity=panel('Actividade recente',data.history.slice(0,5).map(h=>`<p>${esc(h.actor)} · ${esc(h.t)}</p>`).join(div)||empty('Sem actividade.'))
 return title(overview?`<span class="row">${logoFor(data)}${projectName()}</span>`:'Fluxo de trabalho',overview?'Kanban · '+esc(data.objective):projectName()+' · Kanban',primary('Abrir quadro',"go('quadro')",'Columns3'))+wipBar()+`<div class="cols"><div class="stack">${left}${overview?activity:panel('Por validar',visible.filter(x=>x.s===2).map(row).join('')||empty('Não há tarefas a aguardar validação.'))}</div><div class="stack">${overview?panel('Próximos eventos',upcoming()):''}${practice}${paused}${archives()}</div></div>`
}
