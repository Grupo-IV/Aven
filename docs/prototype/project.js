
const frequencies=['Todos os dias úteis','Segunda, quarta e sexta-feira']
function newProject(edit=false){
 if(!edit)return resume()
 const p=edit?data:startProject()
 form(edit?'Editar projecto':'Criar projecto',field('project','Nome do projecto',p.project,'text','autofocus maxlength="48"')+(edit&&p.roles[0]!==0?note(isFlow()?'O responsável pelas prioridades gere o objectivo.':'O Product Owner gere o objectivo do produto.'):area('objective','Objectivo do produto',p.objective,true))+select('zone','Fuso horário',zones,p.zone),edit?'Guardar':'Guardar rascunho',o=>{
 if(db.projects.some(a=>a!==p&&norm(a.project)===norm(o.project.trim())))return alertError('Já existe um projecto com este nome.')
 Object.assign(p,{project:o.project.trim(),objective:o.objective?.trim()||p.objective,zone:+o.zone})
 if(!edit){db.projects.push(p);db.index=db.projects.length-1}
 bind();log(edit?'Dados do projecto actualizados':'Rascunho criado');save();go('projecto');
 })
}
function team(){
 return title('Equipa',projectName()+' · '+plural(members().length,'membro'),primary('Convidar','invite()','Plus'))+`<div class="cols"><div class="stack"><section class="panel"><div class="between"><h2>Responsabilidades</h2>${link('Editar papéis','roles()','Pencil')}</div>${div}${members().map(i=>`<div class="between wrap"><div class="row">${av(i)}<b>${esc(names[i])}</b></div>${i?icon('Ellipsis',`removePerson(${i})`,'Gerir membro'):'<small>Administrador</small>'}</div><div class="wrap badges">${(isFlow()?['Prioridades','Facilitação']:['Product Owner','Scrum Master']).map((r,k)=>data.roles[k]===i?'<span class="status s2">'+r+'</span>':'').join('')}<span class="chip">${isFlow()?'Membro':'Developer'}</span></div><p>${data.roles[0]===i?(isFlow()?'Ordena a fila de trabalho. ':'Ordena o Product Backlog. '):''}${data.roles[1]===i?'Facilita os eventos e ajuda a resolver impedimentos. ':''}${isFlow()?'Acompanha o fluxo e valida as entregas.':'Planeia e valida o trabalho do Sprint.'}</p>`).join(div)}</section></div>${panel('Convites e pedidos',data.invites.map((v,i)=>`<b>${esc(v.name)}</b><p>${esc(v.email)} · ${v.state}${v.code?' · '+v.code:''}</p>${v.state==='Pendente'?`<div class="wrap badges">${link(v.code?'Aprovar pedido':'Simular aceitação',`acceptInvite(${i})`,'Check')}${btn('Revogar',`revoke(${i})`)}</div>`:''}`).join(div)||'<p>Não há convites pendentes. Usa um convite pessoal ou um código de adesão.</p>')}</div>`
}
function invite(){
 form('Convidar para '+data.project,select('type','Método',['Ligação individual','Código de adesão'],0)+field('name','Nome do convidado')+field('email','E-mail de demonstração','colega@example.test','email')+note('A ligação só pode ser aceite pelo destinatário. O código gera um pedido que requer aprovação. Nenhum e-mail será enviado.'),'Criar convite',o=>{
 if(data.invites.some(x=>x.email===o.email&&['Pendente','Aceite'].includes(x.state))||o.email===db.email||data.names.includes(o.name.trim()))return alertError('Já existe um convite ou uma participação.')
 let code=+o.type?'AV-'+Math.floor(100000+Math.random()*900000):''
 data.invites.push({name:o.name.trim(),email:o.email,code,state:'Pendente'});log('Convite criado · '+o.name);finish(code?'Pedido simulado · '+code:'Convite criado.')
 })
}
function acceptInvite(i){let v=data.invites[i];if(v.state!=='Pendente')return;v.state='Aceite';v.member=data.names.push(v.name)-1;data.size=Math.max(data.size,members().length);log('Adesão de '+v.name);finish('Membro adicionado.')}
function revoke(i){data.invites[i].state='Revogado';log('Convite revogado');finish('Convite revogado.')}
function removePerson(i){
 let affected=data.roles.includes(i)
 modal('Gerir membro',`<p>${esc(names[i])} perderá o acesso a este projecto. O histórico mantém-se e as tarefas que lhe pertencem ficam sem responsável.</p>${gap}`+(affected?note('Transfere primeiro as responsabilidades deste membro.')+gap+primary('Editar papéis','roles()'):btn('Remover do projecto',`removeNow(${i})`,'Trash2','btn danger')))
}
function removeNow(i){
 log('Acesso removido · '+names[i]);data.names[i]=null
 data.tasks.filter(x=>x.a===i).forEach(x=>{x.a=-1;invalidate(x)})
 data.events.forEach(e=>e.att=e.att.filter(a=>a!==i));data.invites.filter(v=>v.member===i).forEach(v=>v.state='Removido');finish('Acesso removido.')
}
function chooseMember(k,t,a,optional=false){
 let ids=members();if(optional)ids.push(-1)
 return `<label>${t}<select name="${k}">${ids.map(i=>`<option value="${i}" ${i===a?'selected':''}>${i<0?'Sem responsável':esc(names[i])}</option>`).join('')}</select></label>`
}
function roles(){form('Papéis no projecto',chooseMember('po',isFlow()?'Prioridades':'Product Owner',data.roles[0])+chooseMember('sm',isFlow()?'Facilitação':'Scrum Master',data.roles[1])+note(isFlow()?'A equipa pode distribuir a gestão da fila e a facilitação do fluxo.':'Todos participam como Developers. As responsabilidades podem acumular-se.'),'Guardar',o=>{data.roles=[+o.po,+o.sm];log('Papéis revistos · '+names[o.po]+' e '+names[o.sm]);finish('Papéis actualizados.')})}
function applyDaily(k,reason,review=data.end,planning=false){
 data.days=frequencies[k];data.reason=k?reason:''
 if(!planning)data.adaptations.unshift({value:data.days,reason,review,impact:k?'Menos duas reuniões semanais':'Retoma da frequência diária',by:db.user,date:'28/12/2026'})
 if(!data.closed){
 for(let d=Math.max(0,offset(data.start));d<=offset(data.end);d++){
 if(d%7>4)continue
 let e=data.events.find(e=>sprintEvent(e)&&e.t==='Daily Scrum'&&e.d===d&&e.status!==2)
 if(k&&[1,3].includes(d%7)){if(e&&!e.status){e.hidden=true;e.synced=false}}
 else if(e&&e.hidden){e.hidden=false;e.synced=false}
 else if(!e)data.events.push({d,time:'09:00',t:'Daily Scrum',m:15,w:'Google Meet',meet:true,routine:'sprint',cycle:data.sprint,id:nextId(data.events),att:members(),synced:false,status:0})
 }}
 if(!planning)log('Daily Scrum · '+data.days+' · '+reason)
}

