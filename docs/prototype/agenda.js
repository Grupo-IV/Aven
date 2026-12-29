
const eventStates=['Previsto','Realizado','Cancelado'],selectedProjects=()=>scope<0?activeProjects():[db.projects[scope]],minutes=t=>+t.slice(0,2)*60 + +t.slice(3),overlap=(a,b)=>a!==b&&a.d===b.d&&a.status===0&&b.status===0&&minutes(a.time)<minutes(b.time)+b.m&&minutes(b.time)<minutes(a.time)+a.m
const personalEvents=()=>activeProjects().flatMap(p=>p.events.filter(e=>!e.hidden&&e.att.includes(0)&&e.status!==2))
function projectFilter(){return activeProjects().length<2?'':`<label class="scope">Projecto <select onchange="filters[page]=scope=+this.value;if(scope>=0){db.index=scope;save()}render()"><option value="-1">Todos os projectos</option>${db.projects.map((p,i)=>p.active?`<option ${scope===i?'selected':''} value="${i}">${esc(p.project)}</option>`:'').join('')}</select></label>`}
function week(){
 let monday=day-((day%7+7)%7)
 return '<div class="week">'+weekday.map((w,i)=>btn('<small>'+w+'</small>'+dateAt(monday+i).slice(-2),`day=${monday+i};render()`,'',day===monday+i?'selected':'')).join('')+'</div>'
}
function calendar(){
 let monday=day-((day%7+7)%7),g=data.links[1],changes=data.calendarChange&&data.events.some(e=>e.id===data.calendarChange&&!e.hidden&&!e.status)
 const dates=shortDate(dateAt(monday))+' – '+shortDate(dateAt(monday+6))+' · '+zones[data.zone],add=primary('Novo evento','editEvent()','Plus')
 return (isFlow()?title('Eventos',projectName(),add):cycleHeader(add))+`<div class="cols"><div class="panel"><p class="calendarRange">${dates}</p><div class="between wrap">${btn('Semana anterior','day-=7;render()')}${link('Hoje','day=0;render()')}${btn('Próxima semana','day+=7;render()')}</div>${week()}${div}<h2>${day?shortDate(dateAt(day)):'Hoje, 28 de Dezembro'}</h2>${eventList()}</div><div class="stack">${panel('Google Calendar',`<p>${projectName()} · ${g?esc(data.calendar):'Desligado'}</p>${gap}`+(g?`<small>Última sincronização · ${data.synced||'Ainda sem publicação'}</small>${gap}<p>${plural(data.events.filter(e=>!e.synced&&!e.hidden).length,'alteração pendente','alterações pendentes')}</p>${gap}`+primary('Publicar agenda','publishAgenda()','CalendarDays')+(changes?div+note('Novo horário proposto no Google Calendar.')+gap+link('Rever alteração','calendarConflict()','GitCompare'):'')+(data.restore?div+link('Repor horário no Google','restoreTime()','History'):''):'<p>A agenda local continua disponível.</p>')+div+link('Gerir integrações',"go('integracoes')",'Blocks'))}${panel('Lembretes',`<p>${db.settings.ahead} min antes · ${focused()?'Concentração activa':'Sem período de concentração'}</p>${gap}${link('Preferências',"go('config')",'Settings2')}`)}</div></div>`
}
function editEvent(id,preset){
 let e=data.events.find(e=>e.id===id)
 if(!e&&!data.active)return projects()
 let att=e?.att||members()
 form(e?'Editar evento':'Novo evento',`<p>${projectName()} · ${zones[data.zone]} · Organização de ${esc(db.user)}</p>`+field('t','Evento',e?.t??preset?.title,'text','list="events" maxlength="64"')+(isFlow()?'<datalist id="events"><option>Revisão do fluxo</option><option>Reabastecimento da fila</option><option>Retrospectiva</option></datalist>':'<datalist id="events"><option>Planeamento do Sprint</option><option>Daily Scrum</option><option>Sprint Review</option><option>Retrospectiva</option></datalist>')+field('date','Dia',dateAt(e?.d??preset?.d??day),'date')+`<div class="two">${field('time','Início',e?.time||preset?.time||'10:00','time')}${field('m','Duração (min)',e?.m||preset?.m||30,'number','min="5" max="480"')}</div>`+field('w','Local',e?.w??'Google Meet').replace('required','')+check('meet','Incluir ligação de demonstração para o Meet',e?e.meet:true)+area('notes','Registo da reunião',e?.notes)+select('status','Estado',eventStates,e?.status||0)+'<h3>Participantes</h3>'+members().map(i=>check('p'+i,names[i],att.includes(i))).join('')+note('A confirmação actualiza a agenda da equipa. A publicação no calendário externo é feita separadamente.'),'Confirmar evento',o=>{
 let next={routine:e?(e.routine||(sprintEvent(e)?'sprint':'manual')):'manual',cycle:e?.cycle??null,id:e?.id||nextId(data.events),t:o.t.trim(),m:+o.m,d:offset(o.date),time:o.time,meet:!!o.meet,notes:o.notes,w:o.w,att:members().filter(i=>o['p'+i]),status:+o.status,synced:false}
 if(!isFlow()&&!data.closed&&next.d>=offset(data.start)&&next.d<=offset(data.end)&&meetingKind(next.t)>=0){next.cycle=data.sprint;next.routine='sprint'}
 if(!next.att.length)return alertError('Selecciona pelo menos um participante.')
 if(e)Object.assign(e,next);else data.events.push(next)
 day=next.d;log(next.t+' · '+eventStates[next.status],'Agenda');data.history[0].event=next.id;finish('Evento guardado.');if(page!=='eventos')go('eventos')
 })
}
function publishAgenda(){
 form('Publicar agenda',select('cal','Calendário',['Agenda da equipa','Calendário pessoal'],data.calendar==='Agenda da equipa'?0:1)+note('As ocorrências existentes serão actualizadas sem criar cópias. Horários em conflito ficam pendentes.')+check('fail','Simular falha de ligação'),'Confirmar publicação',o=>{
 if(o.fail){data.events.forEach(e=>e.synced=false);log('Publicação pendente','Agenda','Falhou');return finish('Falha na ligação. Agenda local preservada.')}
 data.calendar=+o.cal?'Calendário pessoal':'Agenda da equipa';data.events.forEach(e=>e.synced=e.id!==data.calendarChange&&e.id!==data.restore);data.synced='28 Dez · '+clock();log('Publicação · '+data.calendar,'Agenda','Sincronizado');finish('Agenda publicada sem duplicados.')
 })
}
function calendarConflict(){
 let e=data.events.find(e=>e.id===data.calendarChange)
 modal('Rever alteração',`<h3>${esc(e.t)}</h3>${gap}<p>${shortDate(dateAt(e.d))}</p>${gap}`+note(`Aven · ${e.time} &nbsp; / &nbsp; Google · 15:30`)+gap+`<div class="wrap">${primary('Aceitar 15:30','resolveTime(true)')}${btn('Manter horário local','resolveTime(false)')}</div>`)
}
function resolveTime(accept){
 let e=data.events.find(e=>e.id===data.calendarChange)
 if(accept)e.time='15:30';else data.restore=e.id
 e.synced=accept;data.calendarChange=0;log(e.t+' · '+e.time,'Agenda',accept?'Aceite':'Rejeitada');finish(accept?'Agenda actualizada.':'A reposição no Google aguarda confirmação.')
}
function restoreTime(){
 modal('Repor horário?',note('O horário local vai substituir a alteração do Google Calendar na demonstração.')+gap+primary('Confirmar reposição',`data.events.find(e=>e.id===data.restore).synced=true;data.restore=0;log('Horário reposto','Agenda');finish('Horário reposto.')`))
}

function timeAt(e){
 let p=db.projects.find(p=>p.events.includes(e))
 let utc=[1,0,2,-3],m=minutes(e.time)+60*(utc[db.zone||0]-utc[p?.zone||0])
 return {d:e.d+Math.floor(m/1440),time:new Date(((m+1440)%1440)*60000).toISOString().slice(11,16)}
}
function eventList(){
 let personal=page!=='eventos',list=(personal?selectedProjects():[data]).flatMap(p=>p.events.filter(e=>!e.hidden&&(personal?timeAt(e).d===day&&e.att.includes(0)&&e.status!==2:e.d===day)).map(e=>({p,e,time:personal?timeAt(e).time:e.time}))).sort((a,b)=>a.time.localeCompare(b.time))
 return list.map(({p,e,time})=>{
 let clash=personal&&personalEvents().some(a=>a!==e&&overlap({...a,...timeAt(a)},{...e,...timeAt(e)}))
 return btn(`<span>${time}</span><span class="grow"><b>${esc(e.t)}</b><small>${e.m} min · ${personal?esc(p.project):eventStates[e.status]}${!personal?' · '+(!p.links[1]?'Local':e.synced?'Sincronizado':'Por sincronizar'):''}</small>${clash?'<small class="warn">Conflito de horário</small>':''}</span>${ic(e.meet?'Video':'ChevronRight',18)}`,openFor(p,`eventDetail(${e.id})`),'','event')
 }).join('')||empty('Sem compromissos para este dia.')
}
function personalCalendar(){
 let monday=day-((day%7+7)%7)
 return title('Calendário',shortDate(dateAt(monday))+' – '+shortDate(dateAt(monday+6))+' · '+zones[db.zone||0],primary('Novo evento','quickEvent()','Plus'))+projectFilter()+`<div class="cols"><section class="panel agenda"><div class="between">${icon('ChevronLeft','day-=7;render()','Semana anterior')}${link('Hoje','day=0;render()')}${icon('ChevronRight','day+=7;render()','Semana seguinte')}</div>${week()}<h2>${shortDate(dateAt(day))}</h2>${eventList()}</section>${panel('Prazos do dia',selectedProjects().flatMap(p=>mine(p).filter(x=>x.due===dateAt(day)).map(x=>line(esc(x.t)+' · '+esc(p.project),openFor(p,`detail(${x.id})`),'Clock'))).join('')||empty('Sem prazos neste dia.'))}</div>`
}
function quickEvent(){modal('Escolher projecto',activeProjects().map(p=>line(esc(p.project),openFor(p,'editEvent()'),'CalendarDays')).join(''))}
function participants(e){return '<div class="pile">'+e.att.filter(i=>data.names[i]).map(av).join('')+'</div>'}
function eventDetail(id){
 let e=data.events.find(e=>e.id===id);if(!e||e.hidden)return finish('A ocorrência já não está disponível.')
 const items=e.routine==='flow'?['Rever a fila','Verificar o limite de trabalho em curso','Resolver impedimentos']:/daily/i.test(e.t)?['Rever o progresso do Sprint','Identificar impedimentos','Preparar o plano do dia']:/retro/i.test(e.t)?['Rever adaptações','Escolher uma melhoria','Atribuir um responsável']:/planea|planning/i.test(e.t)?['Rever o objectivo','Confirmar a capacidade','Seleccionar itens']:/review|revis/i.test(e.t)?['Rever o Incremento','Preparar a demonstração','Recolher comentários']:['Rever a agenda','Preparar materiais','Identificar decisões']
 e.prep??=[]
 let n=e.prep.filter(Boolean).length
 modal(e.t,`<p>${projectName()} · ${shortDate(dateAt(e.d))} · ${e.time} · ${zones[data.zone]}</p>${(db.zone||0)!==data.zone?'<small>Hora pessoal · '+timeAt(e).time+' · '+shortDate(dateAt(timeAt(e).d))+'</small>':''}${gap}<div class="between">${participants(e)}<small>${e.m} min · ${eventStates[e.status]}</small></div>${div}<div class="between"><h3>Preparação</h3><small id="amount">${n} de 3</small></div><progress id="eprogress" max="3" value="${n}"></progress><div class="fields">${items.map((s,i)=>`<label class="row"><input type="checkbox" ${e.status===2?'disabled':''} ${e.prep[i]?'checked':''} onchange="prepare(${id},${i},this.checked)">${s}</label>`).join('')}</div>${div}<p>${esc(e.notes||'Sem notas da reunião.')}</p>${gap}<div class="wrap">${e.status===2?note('Reunião cancelada.'):e.meet&&!e.status?primary('Entrar na reunião',`meeting(${id})`,'Video'):note(esc(e.w&&e.w!=='Google Meet'?e.w:'Ligação por definir'))}${btn('Editar evento',`editEvent(${id})`,'Pencil')}</div>`,true)
}
function prepare(id,i,v){
 let e=data.events.find(e=>e.id===id);e.prep[i]=v;save()
 $('eprogress').value=e.prep.filter(Boolean).length;$('amount').textContent=$('eprogress').value+' de 3'
}
function meeting(id){
 let e=data.events.find(e=>e.id===id)
 if(e.status||!e.meet)return
 modal('Google Meet · Demonstração',`<h3>${esc(e.t)}</h3>${gap}<p>Sala simulada. A câmara e o microfone estão desligados.</p>${gap}${participants(e)}${gap}${primary('Sair da reunião',`eventDetail(${id})`)}`)
}
function calendarForSprint(){
 applyDaily(+!!data.reason,data.reason,data.end,true)
 const first=offset(data.start),last=offset(data.end)
 for(let [d,time,t,m] of [[first,'08:00','Planeamento do Sprint',60],[last,'14:00','Sprint Review',60],[last,'15:15','Retrospectiva',45]]){
 data.events.push({id:nextId(data.events),d,time,t,m,w:'Google Meet',meet:true,routine:'sprint',cycle:data.sprint,att:members(),synced:false,status:0})
 }
}
function upcoming(){
 return data.events.filter(e=>!e.status&&!e.hidden&&e.d>=0).sort((a,b)=>a.d-b.d||a.time.localeCompare(b.time)).slice(0,3).map(e=>line(esc(e.t)+' · '+shortDate(dateAt(e.d)).slice(0,5)+' · '+e.time,`eventDetail(${e.id})`,'CalendarDays')).join('')||empty('Sem eventos previstos.')
}
