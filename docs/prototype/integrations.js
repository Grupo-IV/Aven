
const services=['GitHub','Google Calendar','Correio electrónico']
function integrationRows(){
 return services.map((name,i)=>{
  const linked=data.links[i],desc=['Associar Issues, importar do GitHub Projects e acompanhar Pull Requests.','Publicar eventos e rever alterações de horário.','Enviar lembretes e resumos.'][i]
  const state=`<span class="status ${linked?'s3':'s0'}">${linked?'Ligado':'Desligado'}</span>`
  const actions=btn(linked?'Desligar':'Ligar',`connect(${i})`)
  const manage=!linked?'':i===0?link('Repositório','repo()','Settings2')+link('Importar Issues','importIssues()','Import')+(data.conflict?link('Rever conflito','conflict()','GitCompare'):''):i===1?link('Gerir sincronização',"go('eventos')",'CalendarDays'):link('Preferências',"go('config')",'Settings2')
  return settingRow(name+' '+state,desc+(linked?'<br>'+esc([data.repo,data.calendar,db.email][i]):'')+(manage?`<span class="extraActions">${manage}</span>`:''),actions,i===0?'<img width="23" alt="" src="github.svg">':ic(i===1?'CalendarDays':'Mail',23))
 }).join('')
}
function connect(i){
 let on=data.links[i]
 modal(services[i],note(on?'Ao desligar, os registos locais permanecem disponíveis e a sincronização fica suspensa.':['Autorizar leitura de Issues, PRs e Projects e escrita confirmada nas Issues.','Autorizar leitura e publicação de eventos no calendário seleccionado.','Autorizar apenas o envio de correio.'][i])+gap+`<p>Demonstração · O acesso à conta Aven é independente desta autorização.</p>`+gap+`<div class="wrap">${btn(on?'Cancelar':'Recusar','dlg.close()')}${primary(on?'Desligar':'Autorizar',`toggleLink(${i})`,'Check')}</div>`)
}
function toggleLink(i){
 data.links[i]=!data.links[i]
 log(services[i]+(data.links[i]?' ligado':' desligado'));finish('Ligação actualizada.')
}
function repo(){form('Repositório',field('repo','Organização / repositório',data.repo,'text','pattern="[A-Za-z0-9._\\-]+/[A-Za-z0-9._\\-]+"')+check('read','Apenas leitura',data.readOnly),'Guardar',o=>{data.repo=o.repo;data.readOnly=!!o.read;log('Permissões revistas · '+o.repo,'GitHub');finish('Ligação actualizada.')})}
const samples=['Validar convite expirado','Agrupar eventos por Sprint','Corrigir o fuso da agenda']
function importIssues(){
 if(!data.links[0])return modal('GitHub desligado',`<p>Autoriza o repositório para continuar.</p>${gap}`+primary('Gerir integrações',"go('integracoes')",'Blocks'))
 form('Importar do GitHub Projects',`<p>${esc(data.repo)} · Quadro de demonstração</p>`+select('state','In progress',['Por iniciar','Em progresso'],1)+select('cycle',isFlow()?'Destino':'Iteração actual',isFlow()?['Fila de trabalho','Quadro']:data.closed?['Backlog']:['Backlog',sprintName()],0)+note('A conta de #72 não tem correspondência e ficará sem responsável. Campos personalizados ficam apenas no GitHub.')+samples.map((t,i)=>check('i'+i,`#${70+i} · ${t} · ${i?'Todo':'In progress'}`,true)).join(''),'Confirmar importação',o=>{
 if(+o.cycle&&+o.state&&o.i0&&atLimit()&&!data.tasks.some(x=>x.issues.includes(70)))return alertError(limitWarning()+' Escolhe a fila ou o estado Por iniciar.')
 let added=0,ignored=0
 samples.forEach((t,i)=>{
 if(!o['i'+i])return
 let issue=70+i;if(data.tasks.some(x=>x.issues.includes(issue))){ignored++;return}
 data.issues[issue]??={title:t,state:0,body:''}
 data.tasks.push({id:nextId(data.tasks),t,s:i?0:+o.state,p:1,a:i===2?-1:0,issues:[issue],inSprint:!!+o.cycle,checks:[false,false,false],d:'Sem prazo',due:''});added++
 })
 if(!added&&!ignored)return alertError('Selecciona pelo menos uma Issue.')
 let msg=`${added} importadas · ${ignored} repetidas · ${plural(+!!data.conflict,'conflito')} · 0 erros`
 if(+o.cycle)measure('Importação de Issues');log(msg,'GitHub');save();go(data.active?'backlog':'projecto');toast(msg)
 })
}
function associate(id){
 if(!data.links[0])return importIssues()
 let x=task(id)
 form('Associar Issue',`<p>${esc(data.repo)} · ${esc(x.t)}</p>`+field('num','Número ou ligação da Issue','','text','placeholder="#31"')+`<small>Exemplos disponíveis no repositório de demonstração</small>`+[...new Set([...Object.keys(data.issues), '70','71','72'])].map(n=>link('#'+n+' · '+esc(data.issues[n]?.title||samples[n-70]),`$('entry').elements.num.value='${n}'`)).join(''),'Associar',o=>{
 const raw=o.num.trim().replace(`https://github.com/${data.repo}/issues/`,'').replace(/^#/,'')
 if(!/^\d{1,7}$/.test(raw)||!+raw)return alertError('Indica uma Issue do repositório seleccionado.')
 let n=+raw
 if(x.issues.includes(n))return alertError('Esta Issue já está associada à tarefa.')
 data.issues[n]??={title:samples[n-70]||x.t,state:0,body:x.desc||''};x.issues.push(n);invalidate(x)
 log('Issue #'+n+' associada · '+x.t,'GitHub','Registado',id);save();render();detail(id)
 })
}
function editIssue(i,id){
 let issue=data.issues[i],v=issue.draft||issue
 form('Issue #'+i,`<small>${esc(data.repo)} · ${issue.draft?'Alteração local pendente':'Cópia local'}</small>`+field('title','Título',v.title)+area('body','Descrição',v.body)+select('state','Estado técnico',['Aberta','Fechada'],+v.state)+note('Fechar uma Issue mantém o estado da tarefa no Aven.')+(data.links[0]&&!data.readOnly?'':note('Escrita indisponível. O administrador pode rever a ligação.'))+(i===31&&data.conflict?link('Rever edições concorrentes','conflict()','GitCompare'):''),data.links[0]&&!data.readOnly?'Confirmar no GitHub':'Guardar rascunho',o=>{
 issue.draft=o
 if(!data.links[0]||data.readOnly){save();finish('Rascunho local guardado.');return}
 if(i===31&&data.conflict){save();return conflict()}
 updateIssue(i,o,id)
 })
}
function updateIssue(i,o,id){
 Object.assign(data.issues[i],o,{state:+o.state,draft:null});data.tasks.filter(x=>x.issues.includes(i)).forEach(invalidate)
 log('Issue #'+i+' · '+o.title,'GitHub','Sincronizado',id);finish('Issue sincronizada.');if(id)detail(id)
}
function conflict(){
 const x=data.issues[31],local=x.draft||x
 form('Conflito na Issue #31',note('GitHub · Enviar ligação por e-mail')+field('title','Título no Aven',local.title)+select('v','Versão a conservar',['Manter a do GitHub','Reenviar a do Aven'],0)+(data.readOnly||!data.links[0]?'<p>Sem acesso de escrita. O rascunho fica disponível.</p>':''),'Aplicar versão',o=>{
 if(+o.v&&(!data.links[0]||data.readOnly)){x.draft={...local,title:o.title,draft:null};save();return alertError('Rascunho guardado. Pede acesso de escrita ao administrador.')}
 data.conflict=false;updateIssue(31,+o.v?{...local,title:o.title}:{...x,title:'Enviar ligação por e-mail'},24)
 })
}
function simulatePR(id){
 let x=task(id);if(x.pr||!x.issues.length||!data.links[0])return
 x.pr=100+id;x.proposal='pending';log('PR #'+x.pr+' integrado · '+x.t,'GitHub','Por decidir',id,'GitHub');save();render();detail(id)
}
function evidence(id=24){
 let x=task(id)
 modal('Pull Request #'+x.pr,`<h3>${id===24&&x.pr===42?'Formulário de recuperação de acesso':esc(x.t)}</h3>${gap}<span class="status s2">Integrado em main</span>${gap}<p>${x.pr===42?'Carlos · 28 Dez, 08:52':'Equipa · 28 Dez'} · ${esc(data.repo)}</p>${div}`+x.issues.map(n=>`<p>#${n} · ${esc(data.issues[n].title)} · ${data.issues[n].state?'Fechada':'Aberta'}</p>`).join('')+gap+note('A integração do código é uma evidência de progresso. A equipa ainda tem de confirmar os critérios de qualidade.')+gap+primary('Abrir tarefa '+code(id),`detail(${id})`,'SquareCheckBig')+gap+link('Simular reenvio do GitHub',`repeatDelivery(${id})`,'RotateCcw'))
}
function decide(id,yes){
 let x=task(id);if(!pending(x))return finish('Revê o estado actual da tarefa.')
 x.proposal=yes?'accepted':'declined';if(yes)x.s=2
 let msg=x.t+(yes?' passou para validação.':' continua em progresso.')
 data.history.filter(h=>h.id===id&&h.result==='Por decidir').forEach(h=>h.read=true)
 log(msg+' PR #'+x.pr,'Aven',yes?'Aceite':'Rejeitada',id);data.history[0].read=true;finish(msg)
}

function repeatDelivery(id){
 let x=task(id)
 modal('Entrega já recebida',note('O PR #'+x.pr+' já está registado. A tarefa mantém o estado «'+states[x.s]+'». O reenvio não cria outra sugestão nem duplica o aviso.')+gap+primary('Voltar à tarefa','detail('+id+')'))
}
