
const nextId=arr=>Math.max(0,...arr.map(x=>x.id))+1,openTasks=()=>data.tasks.filter(x=>!x.inSprint&&x.s!==3),sprintName=()=>isFlow()?'Quadro':`Sprint ${String(data.sprint).padStart(2,'0')}`
function create(force,id){
 const x=task(id)
 form(x?'Editar tarefa':'Nova tarefa',`<small>${projectName()} · ${data.closed?'Backlog':sprintName()}</small>`+field('t','Título',x?.t,'text','autofocus maxlength="100" placeholder="O que precisa de ser feito?"')+`<div class="two">${chooseMember('a','Responsável',x?.a??0,true)}${select('p','Prioridade',priorities,x?.p??1)}</div>`+(x?'':select('target','Destino',isFlow()?['Fila de trabalho','Quadro']:data.closed?['Backlog']:['Backlog','Sprint actual'],data.closed?0:(force??(page==='backlog'?0:1))))+field('d','Prazo',x?x.due:data.closed||isFlow()?'':data.end,'date').replace('required','')+(data.roles[0]===0?area('desc','Critérios de aceitação',x?.desc):area('suggested','Descrição proposta',x?.suggested))+field('points','Estimativa em pontos',x?.points||'','number','min="1" max="999"').replace('required','')+(data.roles[0]===0?check('ready',isFlow()?'Preparado para iniciar':'Preparado para o Sprint',x?.ready):'')+(x?field('reason','Motivo da alteração','','text','placeholder="Ex. Redistribuição de trabalho"'):''),x?'Guardar alterações':'Criar tarefa',o=>{
 let t=x||{id:nextId(data.tasks),s:0,inSprint:!!+o.target,issues:[],checks:[false,false,false]}
 if(x){invalidate(x);if(x.s===2)x.checks.fill(false)}
 Object.assign(t,{t:o.t.trim(),a:+o.a,p:+o.p,due:o.d,d:o.d===today?'Hoje':o.d===dateAt(1)?'Amanhã':shortDate(o.d),desc:o.desc??t.desc,suggested:o.suggested})
 if(!x)data.tasks.push(t)
 let old=t.points;t.points=+o.points||null;if(data.roles[0]===0)t.ready=!!o.ready
 if(t.inSprint&&(!x||old!==t.points))measure((x?'Estimativa revista':'Inclusão')+' · '+t.t+' · '+(t.points||'Sem estimativa'))
 log((x?'Edição · ':'Nova tarefa · ')+t.t+' · '+(names[t.a]||'Sem responsável')+(o.reason?' · '+o.reason:''),'Aven','Registado',t.id)
 who=filter=-1;onlyBlocks=false;finish(x?'Tarefa actualizada.':'Tarefa criada.')
 if(x)detail(x.id);else if(!t.inSprint)go('backlog');else if(page!=='dia'||t.a)go('quadro')
 })
}
function backlog(){
 const unplanned=openTasks()
 return workHeader(btn('Importar Issues','importIssues()','Import'))+`<section class="panel tasks"><div class="between pad"><h2>${isFlow()?'Na fila':'Por planear'} ${count(unplanned.length)}</h2>${'<div class="wrap">'+(data.closed&&unplanned.length?btn('Planear Sprint','planSprint()','CalendarCheck'):'')+primary('Nova tarefa','create(0)','Plus')+'</div>'}</div>${unplanned.map((x,i)=>`<div class="order">${row(x)}${data.roles[0]===0?icon('ChevronsUp',`rank(${x.id})`,'Alterar ordem de '+code(x.id)):''}</div>`).join('')||empty(isFlow()?'A fila está vazia.':'Sem tarefas por planear.')}</section>`+(data.closed?'':gap+`<section class="panel tasks"><div class="between pad"><h2>${sprintName()}</h2>${link('Ver quadro',"go('quadro')",'Columns3')}</div>${sprint().map(row).join('')}</section>`)
}
function rank(id){
 let arr=openTasks(),x=task(id)
 form(isFlow()?'Ordenar fila de trabalho':'Ordenar Product Backlog',`<p>${esc(x.t)}</p>`+field('pos','Posição',arr.indexOf(x)+1,'number',`min="1" max="${arr.length}"`),'Guardar posição',o=>{arr.splice(arr.indexOf(x),1);arr.splice(+o.pos-1,0,x);data.tasks=[...arr,...data.tasks.filter(y=>!arr.includes(y))];log('Nova posição '+o.pos+' · '+x.t);finish('Ordem actualizada.')})
}
function planSprint(){
 if(isFlow())return go('quadro')
 if(!data.closed)return toast('Já existe um Sprint activo.')
 if(!openTasks().length)return modal('Backlog vazio','<p>Cria pelo menos uma tarefa para iniciar o Sprint.</p>'+gap+primary('Nova tarefa','create(0)','Plus'))
 let start=data.sprint?Math.max(0,offset(data.end)+1):0
 form('Planear Sprint',field('goal','Objectivo do Sprint')+area('plan','Plano de trabalho','',true)+`<div class="two">${field('start','Início',dateAt(start),'date')}${field('end','Fim',dateAt(start+data.weeks*7-1),'date')}</div><h3>Seleccionar tarefas</h3>`+openTasks().map(x=>check('item'+x.id,x.t)).join(''),'Iniciar Sprint',o=>{
 const selected=openTasks().filter(x=>o['item'+x.id])
 if(o.end<=o.start||offset(o.end)-offset(o.start)>=31||!selected.length||!data.closed)return alertError('Escolhe tarefas e um intervalo de 2 a 31 dias, com o fim após o início.')
 if(hasLimit()&&selected.filter(x=>[1,2].includes(x.s)).length>wipMax())return alertError('As tarefas seleccionadas excedem o limite de trabalho em curso. Revê a selecção ou adapta o limite.')
 selected.forEach(x=>x.inSprint=true)
 Object.assign(data,{goal:o.goal,plan:o.plan,closed:false,start:o.start,end:o.end,sprint:data.sprint+1,period:shortDate(o.start)+' – '+shortDate(o.end)})
 data.baseline=workload();data.useItems=false;data.changes=[];data.series=[data.baseline];measure();calendarForSprint();log(sprintName()+' iniciado');save();go('quadro')
 })
}
function archives(){return data.summary.length?panel('Sprints anteriores',data.summary.map((x,i)=>line(esc(x.title)+' · '+x.done+' de '+x.total+' concluídas',`past(${i})`,'History')).join('')):''}
function past(i){let s=data.summary[i];modal(s.title,`<p>${esc(s.goal)}</p>${gap}`+note(esc(s.text))+div+`<h3>Retrospectiva</h3><p>${esc(s.retro||'Sem notas')}</p>${div}`+s.items.map(x=>`<p>${esc(x.t)} · ${states[x.s]} ${x.block?'· Bloqueada':''}</p>`).join(gap),true)}
function counts(){
 if(isFlow())return flowCount(data)
 const list=sprint(),done=list.filter(x=>x.s===3).length,left=list.length-done,blocked=list.filter(x=>x.block).length
 return `${done} de ${plural(list.length,'tarefa concluída','tarefas concluídas')}. ${plural(left,'pendente')} · ${plural(blocked,'bloqueada')}. ${data.reason?'Daily adaptado · '+data.days+'.':'Daily com frequência de referência.'}`
}
function summary(){
 if(isFlow())return flowPage()
 if(data.closed)return cycleHeader(primary('Planear Sprint','planSprint()','Plus'))+(archives()||empty('O primeiro resumo ficará aqui.'))
 const done=sprint().filter(validated)
 return cycleHeader(btn('Ver quadro',"go('quadro')",'Columns3'))+`<div class="cols"><div class="stack">${panel('Revisão · '+sprintName(),`<h3>${esc(data.goal)}</h3>${gap}${progress()}<p>${counts()}</p>${gap}<div class="wrap">${primary('Rever resumo','editSummary()','Pencil')}${btn('Encerrar Sprint','endDialog()','Check')}${data.roles[0]===0?btn('Cancelar Sprint','endDialog(true)','','btn ghost'):''}</div>`+div+compliance()+(data.shared?div+note(esc(data.shared)):''))}${panel('Trabalho pendente',sprint().filter(x=>x.s!==3).map(row).join('')||empty('Todos os itens foram concluídos.'))}</div><div class="stack">${cycleMeetings()}${panel('Incremento',`<p>${plural(done.length,'tarefa validada','tarefas validadas')}</p>`+gap+link('Consultar evidências',"go('incremento')",'CircleCheck'))}${archives()}</div></div>`
}
function editSummary(){
 form('Rever resumo',compliance()+note('Fonte · '+sprintName()+' e perfil '+methodName()+'. '+(db.settings.ai?'Revê o texto antes da partilha.':'IA desligada. Contagem local.'))+area('text','Resumo',data.draft||counts(),true)+area('retro','Melhoria para a retrospectiva',data.retro)+check('share','Partilhar com a equipa neste projecto'),'Guardar',o=>{
 data.draft=o.text;data.retro=o.retro;if(o.share){data.shared=o.text;log('Resumo partilhado · '+sprintName())}finish(o.share?'Resumo partilhado no projecto.':'Rascunho guardado.')
 })
}
function endDialog(cancel=false){
 form(cancel?'Cancelar Sprint':'Encerrar Sprint',note(counts())+`<p>Os itens pendentes regressam ao backlog com o estado, os bloqueios e as evidências actuais. As sugestões pendentes expiram.</p>`+area('retro',cancel?'Porque perdeu relevância o objectivo?':'Melhoria para a retrospectiva',cancel?'':data.retro,cancel),cancel?'Confirmar cancelamento':'Confirmar encerramento',o=>{
 if(data.closed)return
 data.summary.unshift({title:sprintName()+(cancel?' · Cancelado':' · Encerrado'),items:structuredClone(sprint()),done:sprint().filter(x=>x.s===3).length,total:sprint().length,goal:data.goal,text:counts()+' '+data.reason+(data.draft?'\n'+data.draft:''),retro:o.retro})
 sprint().forEach(x=>{x.inSprint=false;if(x.proposal==='pending'){x.proposal='expired';data.history.filter(h=>h.id===x.id&&h.result==='Por decidir').forEach(h=>h.read=true)}})
 data.events.filter(e=>sprintEvent(e)&&e.cycle===data.sprint&&!e.status&&e.d>=0).forEach(e=>{e.status=2;e.synced=false});data.closed=true;data.shared=data.retro=data.draft='';log(data.summary[0].title);finish('Sprint arquivado. Pendências no backlog.')
 })
}
function detail(id){
 const x=task(id);if(!x)return toast('Tarefa indisponível.')
 let active=x.inSprint&&!data.closed,prop=pending(x),decision=({accepted:'Passagem para validação aceite.',declined:'Decisão de manter em progresso.',invalid:'Sugestão invalidada por uma alteração.',expired:'Sugestão expirada.'})[x.proposal]
 modal(code(id),`<div class="detail"><small>${projectName()} · ${x.inSprint?sprintName():x.s===3?'Arquivo':isFlow()?'Fila de trabalho':'Backlog'}</small><div class="between"><h1>${esc(x.t)}</h1>${x.s===3?'':icon('Pencil',`create(null,${id})`,'Editar tarefa')}</div>${gap}<div class="wrap">${tag(x.s)}<span class="chip">Prioridade ${priorities[x.p]}</span><span class="chip">${esc(x.d)}</span></div>${gap}<div class="row">${av(x.a)}${esc(names[x.a]||'Sem responsável')}</div>${div}<div class="between"><span>${x.ready?'Preparado':'Por refinar'} · ${x.points?x.points+' pts':'Sem estimativa'}</span>${x.s===3?'':link('Refinar',`create(null,${id})`,'Pencil')}</div>${gap}<h3>Critérios de aceitação</h3><p>${esc(x.desc||x.suggested||'Rever a alteração com a equipa e confirmar os resultados.')}</p>${gap}`+
 (x.block?`<p class="note danger">Impedimento · ${esc(x.block)}</p>${gap}`:'')+(prop?suggestion(x,data,true):decision?note(decision):'')+
 (active&&x.s===2?`<h3 class="section">Definição de concluído · v1</h3><div class="fields">${['Critérios verificados','Revisão por outro membro','Código integrado e testes aprovados'].map((v,i)=>`<label class="row"><input type="checkbox" ${x.checks[i]?'checked':''} onchange="task(${id}).checks[${i}]=this.checked;save();$('done').disabled=!task(${id}).checks.every(Boolean)||!!task(${id}).block">${v}</label>`).join('')}</div>`:'')+
 (x.proof?note('Evidência · '+esc(x.proof)):'')+gap+`<div class="wrap">`+
 (!x.inSprint&&x.s!==3&&!data.closed?primary(isFlow()?'Adicionar ao quadro':'Adicionar ao Sprint',`includeTask(${id})`,'Plus'):'')+
 (active?(!prop&&!x.block&&(x.s>=2||x.a===0)?(x.s===2?`<button id="done" class="btn primary" onclick="transition(${id},3)" ${x.checks.every(Boolean)?'':'disabled'}>Concluir tarefa</button>`:primary(['Iniciar tarefa','Passar para validação','','Reabrir tarefa'][x.s],`transition(${id},${x.s===3?1:x.s+1})`)):'')+(x.s===2?btn('Devolver',`transition(${id},1)`):'')+(x.s!==3&&(x.a===0||data.roles[1]===0)?btn(x.block?'Resolver impedimento':'Registar impedimento',`block(${id})`,'Flag'):''):'')+
 `</div>${div}<div class="between wrap"><h3>GitHub</h3>${link('Associar Issue',`associate(${id})`,'Plus')}</div>`+
 (x.pr?line(`PR #${x.pr} · Integrado`,`evidence(${id})`,'GitMerge'):'')+x.issues.map(i=>line('#'+i+' · '+esc(data.issues[i].title)+` <small class="right">${data.issues[i].state?'Fechada':'Aberta'}</small>`,`editIssue(${i},${id})`,'GitBranch')).join('')+
 (x.issues.length&&!x.pr&&active&&x.s===1&&data.links[0]?link('Simular integração de PR',`simulatePR(${id})`,'GitPullRequest'):'')+div+`<h3>Histórico</h3>`+(data.history.filter(h=>h.id===id).map(h=>`<p>${esc(h.actor)} · ${esc(h.t)}</p>`).join('')||'<p>Sem alterações registadas.</p>')+'</div>',true)
}
function includeTask(id){let x=task(id);if(atLimit()&&[1,2].includes(x.s))return modal('Limite atingido',note(limitWarning()));if(x.inSprint||data.closed)return;let target=isFlow()?'quadro':'Sprint';x.inSprint=true;measure('Inclusão · '+x.t);log('Adicionada ao '+target+' · '+x.t,'Aven','Registado',id);finish('Adicionada ao '+target+'.')}
function invalidate(x){if(x.proposal==='pending'){data.history.filter(h=>h.id===x.id&&h.result==='Por decidir').forEach(h=>h.read=true);x.proposal='invalid';log('Sugestão invalidada · '+x.t,'Aven','Invalidada',x.id)}}
function block(id){
 let x=task(id)
 if(x.block){x.block='';log('Impedimento resolvido · '+x.t,'Aven','Resolvido',id);return finish('Impedimento resolvido.')}
 form('Registar impedimento',field('r','O que impede o trabalho?'),'Guardar',o=>{x.block=o.r;invalidate(x);log(x.t+' · '+x.block,'Aven','Bloqueada',id);finish('Impedimento registado.')})
}

